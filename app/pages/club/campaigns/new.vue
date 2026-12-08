<script setup lang="ts">
import { CAMPAIGN_BODY_MAX, CAMPAIGN_SUBJECT_MAX } from '~/composables/useCampaignForm'

const { at, num } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { form, errors, confirmed, sending, testing, busy, confirmOpen, loadAudience, sendTest, askSend, send } = useCampaignForm()

useHead({ title: () => at('club.campaigns.form.title') })
onMounted(() => {
  if (isAdmin.value) void loadAudience()
})

const noRecipients = computed(() => confirmed.value === 0)
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-5">
    <NuxtLink to="/club/campaigns" class="inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-stone-50">
      <svg viewBox="0 0 24 24" class="size-4 rtl:rotate-180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {{ at('club.campaigns.form.back') }}
    </NuxtLink>

    <h1 class="text-2xl font-bold text-stone-50">{{ at('club.campaigns.form.title') }}</h1>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <form v-else class="space-y-5" novalidate @submit.prevent="askSend">
      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <UiTextField v-model="form.subject" :label="at('club.campaigns.form.subject')" autocomplete="off" :error="errors.subject" />
        <UiTextarea
          v-model="form.body"
          :label="at('club.campaigns.form.body')"
          :rows="12"
          :hint="at('club.campaigns.form.bodyHint') + ' ' + at('club.campaigns.form.counter', { count: num(form.body.length), max: num(CAMPAIGN_BODY_MAX) })"
          :error="errors.body"
        />
        <p class="text-xs text-stone-400">{{ at('club.campaigns.form.subjectLimit', { max: num(CAMPAIGN_SUBJECT_MAX) }) }}</p>
      </UiCard>

      <UiCard surface="panel" radius="1.25rem" class="space-y-3 p-5 sm:p-6">
        <p v-if="confirmed === null" class="text-sm text-stone-400">{{ at('common.loading') }}</p>
        <p v-else-if="noRecipients" class="text-sm text-amber-500">{{ at('club.campaigns.form.noRecipients') }}</p>
        <p v-else class="text-sm text-stone-200">{{ at('club.campaigns.form.recipients', { count: num(confirmed) }) }}</p>
        <p class="text-xs text-stone-400">{{ at('club.campaigns.form.unsubscribeNote') }}</p>

        <div class="flex flex-wrap items-center gap-3 pt-1">
          <UiButton type="submit" variant="primary" :disabled="busy || confirmed === null || noRecipients">
            {{ sending ? at('club.campaigns.form.sending') : at('club.campaigns.form.send') }}
          </UiButton>
          <UiButton :disabled="busy" @click="sendTest">{{ testing ? at('club.campaigns.form.testing') : at('club.campaigns.form.test') }}</UiButton>
        </div>
      </UiCard>
    </form>

    <UiConfirmDialog
      v-model:open="confirmOpen"
      :title="at('club.campaigns.form.confirmTitle')"
      :message="at('club.campaigns.form.confirmMessage', { subject: form.subject.trim(), count: num(confirmed ?? 0) })"
      :cancel-label="at('common.cancel')"
      :confirm-label="at('club.campaigns.form.send')"
      @confirm="send"
    />
  </div>
</template>
