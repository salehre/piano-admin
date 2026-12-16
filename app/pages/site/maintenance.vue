<script setup lang="ts">
import { BLOG_LOCALES } from '~/repositories/blog'

const { at } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { info, loading, error, busy, textError, form, live, turningOn, load, save } = useMaintenanceForm()

useHead({ title: () => at('maintenance.title') })
onMounted(() => {
  if (isAdmin.value) void load()
})

const confirmOpen = ref(false)
// روشن کردن (بستن سایت) تأیید می‌خواد؛ خاموش کردن و ویرایش پیام نه
const onSubmit = () => (turningOn.value ? (confirmOpen.value = true) : save())
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('maintenance.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('maintenance.intro') }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <div v-else-if="loading" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div class="h-32 animate-pulse rounded-[20px] bg-stone-950/40" />
      <div class="h-64 animate-pulse rounded-[20px] bg-stone-950/40" />
    </div>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <form v-else-if="info" class="space-y-5" novalidate @submit.prevent="onSubmit">
      <UiAlert :variant="live ? 'warning' : undefined">{{ live ? at('maintenance.statusOn') : at('maintenance.statusOff') }}</UiAlert>

      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <UiCheckbox v-model="form.enabled" :label="at('maintenance.enabled')" :description="at('maintenance.enabledHint')" />
        <p class="text-xs text-stone-400">{{ at('maintenance.note') }}</p>
      </UiCard>

      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <div>
          <h2 class="text-lg font-semibold text-stone-50">{{ at('maintenance.textsTitle') }}</h2>
          <p class="mt-1 text-sm text-stone-400">{{ at('maintenance.textsHint') }}</p>
        </div>
        <UiTextarea v-for="l in BLOG_LOCALES" :key="l.code" v-model="form.texts[l.code]" :label="at('maintenance.textIn', { language: l.name })" :dir="l.dir" :rows="2" />
        <p v-if="textError" class="text-sm text-red-400" role="alert">{{ textError }}</p>
      </UiCard>

      <div>
        <UiButton type="submit" :variant="turningOn ? 'danger' : 'primary'" :disabled="busy">{{ busy ? at('common.saving') : turningOn ? at('maintenance.confirmButton') : at('common.save') }}</UiButton>
      </div>
    </form>

    <UiConfirmDialog
      v-model:open="confirmOpen"
      :title="at('maintenance.confirmTitle')"
      :message="at('maintenance.confirmMessage')"
      :cancel-label="at('common.cancel')"
      :confirm-label="at('maintenance.confirmButton')"
      @confirm="save"
    />
  </div>
</template>
