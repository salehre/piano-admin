<script setup lang="ts">
import { COUPON_PERIODS, COUPON_TYPES } from '~/repositories/coupons'

// فرم ساخت/ویرایش کد تخفیف. id = null یعنی کد جدید.
const props = defineProps<{ id: string | null }>()

const { at, num, date } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { item, limits, loading, error, notFound, busy, form, errors, load, save, remove, generateCode } = useCouponForm(props.id)

useHead({ title: () => (props.id === null ? at('coupons.form.newTitle') : item.value?.code || at('coupons.form.editTitle')) })
onMounted(() => {
  if (isAdmin.value) void load()
})

const isNew = computed(() => props.id === null)
const deleteOpen = ref(false)

const typeOptions = computed(() => COUPON_TYPES.map((v) => ({ value: v, label: at(`coupons.types.${v}`) })))
const periodOptions = computed(() => COUPON_PERIODS.map((v) => ({ value: v, label: at(`coupons.periods.${v}`) })))
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-5">
    <NuxtLink to="/coupons" class="inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-stone-50">
      <svg viewBox="0 0 24 24" class="size-4 rtl:rotate-180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {{ at('coupons.form.back') }}
    </NuxtLink>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <div v-else-if="loading" class="h-80 animate-pulse rounded-[20px] bg-stone-950/40" :aria-label="at('common.loading')" aria-busy="true" />

    <UiAlert v-else-if="notFound" variant="warning">{{ at('admin.errors.coupons.notFound') }}</UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <template v-else>
      <h1 class="text-2xl font-bold text-stone-50">{{ isNew ? at('coupons.form.newTitle') : at('coupons.form.editTitle') }}</h1>

      <p v-if="item" class="text-sm text-stone-400">
        {{ at('coupons.form.usage', { used: num(item.usedCount), saved: num(item.savedTotal) }) }}
      </p>

      <form class="space-y-5" novalidate @submit.prevent="save">
        <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('coupons.form.codeSection') }}</h2>
          <div class="flex flex-wrap items-start gap-3">
            <div class="min-w-48 flex-1">
              <UiTextField v-model="form.code" :label="at('coupons.form.code')" ltr autocomplete="off" :error="errors.code" />
              <p class="mt-1 text-xs text-stone-400">{{ at('coupons.form.codeHint', { min: num(limits.code.min), max: num(limits.code.max) }) }}</p>
            </div>
            <UiButton class="mt-6" size="sm" @click="generateCode">{{ at('coupons.form.generate') }}</UiButton>
          </div>
          <UiTextField v-model="form.note" :label="at('coupons.form.note')" :error="errors.note" autocomplete="off" />
          <p class="-mt-2 text-xs text-stone-400">{{ at('coupons.form.noteHint') }}</p>
        </UiCard>

        <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('coupons.form.discountSection') }}</h2>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <p class="mb-1.5 text-sm font-medium">{{ at('coupons.form.type') }}</p>
              <UiDropdown v-model="form.type" :options="typeOptions" :label="at('coupons.form.type')" />
            </div>
            <div>
              <UiTextField
                v-model="form.value"
                :label="form.type === 'percent' ? at('coupons.form.valuePercent') : at('coupons.form.valueFixed')"
                inputmode="numeric"
                ltr
                autocomplete="off"
                :error="errors.value"
              />
              <p class="mt-1 text-xs text-stone-400">
                {{
                  form.type === 'percent'
                    ? at('coupons.form.valuePercentHint', { min: num(limits.percent.min), max: num(limits.percent.max) })
                    : at('coupons.form.valueFixedHint', { min: num(limits.fixed.min) })
                }}
              </p>
            </div>
          </div>
          <div class="max-w-xs">
            <p class="mb-1.5 text-sm font-medium">{{ at('coupons.form.period') }}</p>
            <UiDropdown v-model="form.period" :options="periodOptions" :label="at('coupons.form.period')" />
            <p class="mt-1 text-xs text-stone-400">{{ at('coupons.form.periodHint') }}</p>
          </div>
          <p class="text-xs text-stone-400">{{ at('coupons.form.minimumNote', { min: num(limits.fixed.min) }) }}</p>
        </UiCard>

        <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('coupons.form.limitsSection') }}</h2>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <UiTextField v-model="form.maxUses" :label="at('coupons.form.maxUses')" inputmode="numeric" ltr autocomplete="off" :error="errors.maxUses" />
              <p class="mt-1 text-xs text-stone-400">{{ at('coupons.form.maxUsesHint') }}</p>
            </div>
            <div>
              <UiTextField v-model="form.perUser" :label="at('coupons.form.perUser')" inputmode="numeric" ltr autocomplete="off" :error="errors.perUser" />
              <p class="mt-1 text-xs text-stone-400">{{ at('coupons.form.perUserHint') }}</p>
            </div>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <UiDatePicker v-model="form.startsOn" :label="at('coupons.form.startsOn')" />
              <button v-if="form.startsOn" type="button" class="mt-1 text-xs text-stone-400 underline hover:text-stone-200" @click="form.startsOn = ''">{{ at('coupons.form.clearDate') }}</button>
              <p v-else class="mt-1 text-xs text-stone-400">{{ at('coupons.form.startsOnHint') }}</p>
            </div>
            <div>
              <UiDatePicker v-model="form.expiresOn" :label="at('coupons.form.expiresOn')" />
              <button v-if="form.expiresOn" type="button" class="mt-1 text-xs text-stone-400 underline hover:text-stone-200" @click="form.expiresOn = ''">{{ at('coupons.form.clearDate') }}</button>
              <p v-else class="mt-1 text-xs text-stone-400">{{ at('coupons.form.expiresOnHint') }}</p>
            </div>
          </div>
          <p v-if="errors.dates" class="text-sm text-red-400" role="alert">{{ errors.dates }}</p>
          <UiCheckbox v-model="form.isActive" :label="at('coupons.form.isActive')" />
        </UiCard>

        <div class="flex flex-wrap items-center justify-between gap-3">
          <UiButton type="submit" variant="primary" :disabled="busy">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
          <UiButton v-if="!isNew" variant="danger" :disabled="busy" @click="deleteOpen = true">{{ at('common.delete') }}</UiButton>
        </div>
      </form>

      <UiConfirmDialog
        v-model:open="deleteOpen"
        :title="at('coupons.form.deleteTitle')"
        :message="at('coupons.form.deleteMessage', { code: item?.code ?? '' })"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('common.delete')"
        @confirm="remove"
      />
    </template>
  </div>
</template>
