<script setup lang="ts">
import type { PaymentProvider } from '~/repositories/gateways'

const { at, num } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { info, loading, error, busy, form, errors, dirty, load, save, resetPrices } = usePaymentGatewayForm()

useHead({ title: () => at('gateways.payment.title') })
// پشتیبان این صفحه رو نمی‌بینه (سرور هم ردش می‌کنه)؛ درخواستی هم نمی‌زنیم
onMounted(() => {
  if (!isAdmin.value) return
  void load()
})

const PROVIDERS: PaymentProvider[] = ['zarinpal', 'idpay']
const providerOptions = computed(() => PROVIDERS.map((value) => ({ value, label: at(`gateways.payment.providers.${value}`) })))
const callbackUrl = computed(() => info.value?.callbackUrls[form.provider] ?? '')
const keyState = computed(() => (form.provider === 'zarinpal' ? info.value?.settings.zarinpal : info.value?.settings.idpay))
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('gateways.payment.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('gateways.payment.intro') }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <div v-else-if="loading" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div class="h-64 animate-pulse rounded-[20px] bg-stone-950/40" />
      <div class="h-48 animate-pulse rounded-[20px] bg-stone-950/40" />
    </div>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <template v-else-if="info">
      <form class="space-y-5" novalidate @submit.prevent="save">
        <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 class="text-lg font-semibold text-stone-50">{{ at('gateways.payment.connection') }}</h2>
            <UiBadge :tone="info.settings.enabled ? 'success' : 'neutral'">{{ info.settings.enabled ? at('gateways.active') : at('gateways.inactive') }}</UiBadge>
          </div>

          <UiCheckbox v-model="form.enabled" :label="at('gateways.payment.enabled')" :description="at('gateways.payment.enabledHint')" />
          <p v-if="errors.enabled" class="text-xs text-red-400">{{ errors.enabled }}</p>

          <div>
            <p class="mb-1.5 text-sm font-medium">{{ at('gateways.payment.provider') }}</p>
            <UiDropdown v-model="form.provider" :options="providerOptions" :label="at('gateways.payment.provider')" />
          </div>

          <UiTextField
            v-if="form.provider === 'zarinpal'"
            v-model="form.merchantId"
            :label="at('gateways.payment.merchantId')"
            ltr
            autocomplete="off"
            :placeholder="keyState?.configured ? keyState.hint : 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx'"
            :error="errors.merchantId"
          />
          <UiTextField
            v-else
            v-model="form.apiKey"
            :label="at('gateways.payment.apiKey')"
            ltr
            autocomplete="off"
            :placeholder="keyState?.configured ? keyState.hint : ''"
            :error="errors.apiKey"
          />
          <p class="text-xs text-stone-400">{{ keyState?.configured ? at('gateways.keyKeepHint') : at('gateways.keyMissing') }}</p>

          <UiCheckbox v-model="form.sandbox" :label="at('gateways.payment.sandbox')" :description="at('gateways.payment.sandboxHint')" />

          <div>
            <p class="mb-1.5 text-sm font-medium">{{ at('gateways.payment.callbackUrl') }}</p>
            <p class="rounded-md border border-stone-700 bg-stone-900 px-3 py-2 text-xs break-all select-all" dir="ltr">{{ callbackUrl }}</p>
            <p class="mt-1 text-xs text-stone-400">{{ at('gateways.payment.callbackHint') }}</p>
          </div>
        </UiCard>

        <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('gateways.payment.pricesTitle') }}</h2>
          <div class="grid gap-4 sm:grid-cols-2">
            <UiTextField v-model="form.priceMonthly" :label="at('gateways.payment.priceMonthly')" inputmode="numeric" ltr autocomplete="off" :error="errors.priceMonthly" />
            <UiTextField v-model="form.priceYearly" :label="at('gateways.payment.priceYearly')" inputmode="numeric" ltr autocomplete="off" :error="errors.priceYearly" />
          </div>
          <p class="text-xs text-stone-400">
            {{ at('gateways.payment.pricesHint', { min: num(info.limits.price.min), max: num(info.limits.price.max) }) }}
            {{ at('gateways.payment.pricesDefault', { monthly: num(info.defaults.priceMonthly), yearly: num(info.defaults.priceYearly) }) }}
          </p>
        </UiCard>

        <div class="flex flex-wrap items-center gap-3">
          <UiButton type="submit" variant="primary" :disabled="busy || !dirty">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
          <UiButton :disabled="busy" @click="resetPrices">{{ at('gateways.payment.resetPrices') }}</UiButton>
        </div>
      </form>
    </template>
  </div>
</template>
