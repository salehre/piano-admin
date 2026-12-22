<script setup lang="ts">
import { MESSAGE_TEMPLATES, isLongField, isLtrField, useMessagesForm, type MessageTemplate } from '~/composables/useMessagesForm'

const { at } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { info, loading, error, busy, testing, form, dirty, changed, load, save, resetTemplate, sendTest } = useMessagesForm()

useHead({ title: () => at('messages.title') })
onMounted(() => {
  if (isAdmin.value) void load()
})

const templates = Object.keys(MESSAGE_TEMPLATES) as MessageTemplate[]
/** متن‌های یک قالب (برای v-model) */
const texts = (template: MessageTemplate) => form[template] as Record<string, string>
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('messages.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('messages.intro') }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <div v-else-if="loading" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div class="h-64 animate-pulse rounded-[20px] bg-stone-950/40" />
      <div class="h-32 animate-pulse rounded-[20px] bg-stone-950/40" />
      <div class="h-64 animate-pulse rounded-[20px] bg-stone-950/40" />
    </div>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <form v-else-if="info" class="space-y-5" novalidate @submit.prevent="save">
      <UiAlert>{{ at('messages.smsNote') }}</UiAlert>

      <UiCard v-for="template in templates" :key="template" surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 class="text-lg font-semibold text-stone-50">{{ at(`messages.templates.${template}.title`) }}</h2>
            <p class="mt-1 text-sm text-stone-400">{{ at(`messages.templates.${template}.hint`) }}</p>
          </div>
          <UiButton size="sm" :disabled="!changed(template)" @click="resetTemplate(template)">{{ at('messages.reset') }}</UiButton>
        </div>

        <template v-for="field in MESSAGE_TEMPLATES[template]" :key="field">
          <UiTextarea
            v-if="isLongField(field)"
            :model-value="texts(template)[field] ?? ''"
            :label="at(`messages.fields.${template}.${field}`)"
            :dir="isLtrField(field) ? 'ltr' : 'rtl'"
            :rows="2"
            @update:model-value="texts(template)[field] = $event"
          />
          <UiTextField v-else :model-value="texts(template)[field] ?? ''" :label="at(`messages.fields.${template}.${field}`)" :ltr="isLtrField(field)" autocomplete="off" @update:model-value="texts(template)[field] = $event" />
        </template>

        <div v-if="template === 'clubConfirm'" class="flex flex-wrap items-center gap-3 border-t border-stone-700/40 pt-4">
          <UiButton size="sm" :disabled="testing || busy" @click="sendTest">{{ testing ? at('messages.sending') : at('messages.sendTest') }}</UiButton>
          <p class="text-xs text-stone-400">{{ at('messages.sendTestHint') }}</p>
        </div>
      </UiCard>

      <div class="flex flex-wrap items-center gap-3">
        <UiButton type="submit" variant="primary" :disabled="busy || !dirty">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
      </div>
    </form>
  </div>
</template>
