<script setup lang="ts">
// دکمه‌ی حالت تعمیر توی هدر (فقط ادمین). هم روشن کردن و هم خاموش کردن تأیید می‌خواد تا با یک کلیک اشتباهی سایت باز یا بسته نشه.
const { at } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { enabled, busy, refresh, setEnabled } = useMaintenanceStatus()

watch(isAdmin, (value) => value && void refresh(), { immediate: true })

const confirmOpen = ref(false)
// مقداری که قراره اعمال بشه؛ موقع باز کردن پنجره ثابت می‌شه
const target = ref(false)

function ask() {
  target.value = !enabled.value
  confirmOpen.value = true
}

const label = computed(() => at(enabled.value ? 'maintenance.headerOn' : 'maintenance.headerOff'))
</script>

<template>
  <template v-if="isAdmin && enabled !== null">
    <UiButton :variant="enabled ? 'danger' : 'outline'" :disabled="busy" :aria-label="label" :title="label" :aria-pressed="enabled" @click="ask">
      <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3.5 17.3a1.8 1.8 0 0 0 2.6 2.6l5.8-5.8a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
      </svg>
      <span class="max-md:hidden">{{ label }}</span>
      <span v-if="enabled" class="size-2 shrink-0 animate-pulse rounded-full bg-red-500 motion-reduce:animate-none" aria-hidden="true" />
    </UiButton>

    <UiConfirmDialog
      v-model:open="confirmOpen"
      :title="at(target ? 'maintenance.confirmTitle' : 'maintenance.disableTitle')"
      :message="at(target ? 'maintenance.confirmMessage' : 'maintenance.disableMessage')"
      :cancel-label="at('common.cancel')"
      :confirm-label="at(target ? 'maintenance.confirmButton' : 'maintenance.disableButton')"
      @confirm="setEnabled(target)"
    />
  </template>
</template>
