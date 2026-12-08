<script setup lang="ts">
import type { SmsProvider } from '~/repositories/gateways'

const { at, num } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { info, loading, error, busy, checking, testing, credit, form, errors, dirty, load, save, checkCredit, sendTest } = useSmsGatewayForm()

useHead({ title: () => at('gateways.sms.title') })
// پشتیبان این صفحه رو نمی‌بینه (سرور هم ردش می‌کنه)؛ درخواستی هم نمی‌زنیم
onMounted(() => {
  if (isAdmin.value) void load()
})

const PROVIDERS: SmsProvider[] = ['smsir', 'log']
const providerOptions = computed(() => PROVIDERS.map((value) => ({ value, label: at(`gateways.sms.providers.${value}`) })))
const isSmsIr = computed(() => form.provider === 'smsir')
const readyForTools = computed(() => !!info.value && info.value.settings.provider === 'smsir' && info.value.settings.apiKey.configured)
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('gateways.sms.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('gateways.sms.intro') }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <div v-else-if="loading" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div class="h-72 animate-pulse rounded-[20px] bg-stone-950/40" />
      <div class="h-48 animate-pulse rounded-[20px] bg-stone-950/40" />
    </div>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <template v-else-if="info">
      <UiAlert v-if="!info.savedFromPanel" variant="warning">{{ at('gateways.sms.fromEnv', { driver: info.envDriver || 'log' }) }}</UiAlert>

      <form class="space-y-5" novalidate @submit.prevent="save">
        <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 class="text-lg font-semibold text-stone-50">{{ at('gateways.sms.connection') }}</h2>
            <UiBadge v-if="info.savedFromPanel" :tone="info.settings.provider === 'smsir' ? 'success' : 'warning'">{{ at(`gateways.sms.providers.${info.settings.provider}`) }}</UiBadge>
          </div>

          <div>
            <p class="mb-1.5 text-sm font-medium">{{ at('gateways.sms.provider') }}</p>
            <UiDropdown v-model="form.provider" :options="providerOptions" :label="at('gateways.sms.provider')" />
            <p v-if="!isSmsIr" class="mt-1.5 text-xs text-amber-500">{{ at('gateways.sms.logWarning') }}</p>
          </div>

          <template v-if="isSmsIr">
            <UiTextField
              v-model="form.apiKey"
              :label="at('gateways.sms.apiKey')"
              ltr
              autocomplete="off"
              :placeholder="info.settings.apiKey.configured ? info.settings.apiKey.hint : ''"
              :error="errors.apiKey"
            />
            <p class="-mt-2 text-xs text-stone-400">{{ info.settings.apiKey.configured ? at('gateways.keyKeepHint') : at('gateways.keyMissing') }}</p>

            <div class="grid gap-4 sm:grid-cols-2">
              <UiTextField v-model="form.templateId" :label="at('gateways.sms.templateId')" inputmode="numeric" ltr autocomplete="off" :error="errors.templateId" />
              <UiTextField v-model="form.parameterName" :label="at('gateways.sms.parameterName')" ltr autocomplete="off" :error="errors.parameterName" />
            </div>
            <p class="text-xs text-stone-400">{{ at('gateways.sms.templateHint', { name: info.defaults.parameterName }) }}</p>
          </template>
        </UiCard>

        <div class="flex flex-wrap items-center gap-3">
          <UiButton type="submit" variant="primary" :disabled="busy || !dirty">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
        </div>
      </form>

      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <h2 class="text-lg font-semibold text-stone-50">{{ at('gateways.sms.tools') }}</h2>
        <p class="text-xs text-stone-400">{{ dirty ? at('gateways.sms.saveFirst') : at('gateways.sms.toolsHint') }}</p>

        <div class="flex flex-wrap items-center gap-3">
          <UiButton :disabled="checking || !readyForTools" @click="checkCredit">{{ checking ? at('gateways.sms.checking') : at('gateways.sms.checkCredit') }}</UiButton>
          <span v-if="credit !== null" class="text-sm text-stone-200">{{ at('gateways.sms.credit', { credit: num(credit) }) }}</span>
        </div>

        <div class="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <UiTextField v-model="form.testPhone" :label="at('gateways.sms.testPhone')" type="tel" inputmode="tel" ltr autocomplete="off" placeholder="09123456789" :error="errors.testPhone" />
          <UiButton class="sm:mt-6" :disabled="testing" @click="sendTest">{{ testing ? at('gateways.sms.testing') : at('gateways.sms.sendTest') }}</UiButton>
        </div>
      </UiCard>
    </template>
  </div>
</template>
