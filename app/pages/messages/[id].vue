<script setup lang="ts">
const route = useRoute()
const { at, dateTime } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { message, loading, error, notFound, busy, actionError, replyHref, load, toggleRead, remove } = useMessageDetail(String(route.params.id))

useHead({ title: () => message.value?.subject || at('messages.title') })
onMounted(load)

const deleteOpen = ref(false)
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <NuxtLink to="/messages" class="inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-stone-50">
      <svg viewBox="0 0 24 24" class="size-4 rtl:rotate-180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {{ at('messages.detail.back') }}
    </NuxtLink>

    <div v-if="loading" class="h-72 animate-pulse rounded-[20px] bg-stone-950/40" :aria-label="at('common.loading')" aria-busy="true" />

    <UiAlert v-else-if="notFound" variant="warning">{{ at('admin.errors.messageNotFound') }}</UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <template v-else-if="message">
      <UiAlert v-if="actionError">{{ actionError }}</UiAlert>

      <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <h1 class="min-w-0 wrap-break-word text-xl font-bold text-stone-50">{{ message.subject }}</h1>
          <UiBadge :tone="message.read ? 'neutral' : 'info'">{{ message.read ? at('messages.detail.read') : at('messages.unread') }}</UiBadge>
        </div>

        <dl class="mt-4 grid gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt class="text-xs text-stone-400">{{ at('messages.detail.from') }}</dt>
            <dd class="mt-0.5 wrap-break-word text-stone-100">{{ message.name }}</dd>
          </div>
          <div>
            <dt class="text-xs text-stone-400">{{ at('messages.detail.email') }}</dt>
            <dd class="mt-0.5 break-all text-stone-100" dir="ltr">{{ message.email }}</dd>
          </div>
          <div>
            <dt class="text-xs text-stone-400">{{ at('messages.detail.date') }}</dt>
            <dd class="mt-0.5 text-stone-100">{{ dateTime(message.createdAt) }}</dd>
          </div>
        </dl>

        <!-- متن پیام به‌صورت متن ساده نمایش داده می‌شه (HTML اجرا نمی‌شه) -->
        <div class="mt-5 whitespace-pre-wrap wrap-break-word rounded-2xl bg-stone-900/50 p-4 text-sm leading-7 text-stone-100">{{ message.message }}</div>

        <div class="mt-5 flex flex-wrap gap-3">
          <UiButton as="a" :href="replyHref" variant="primary">{{ at('messages.detail.reply') }}</UiButton>
          <UiButton :disabled="busy" @click="toggleRead">{{ message.read ? at('messages.detail.markUnread') : at('messages.detail.markRead') }}</UiButton>
          <UiButton v-if="isAdmin" variant="danger" :disabled="busy" @click="deleteOpen = true">{{ at('common.delete') }}</UiButton>
        </div>
      </UiCard>

      <UiConfirmDialog
        v-model:open="deleteOpen"
        :title="at('messages.detail.confirmTitle')"
        :message="at('messages.detail.confirmMessage')"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('common.delete')"
        @confirm="remove"
      />
    </template>
  </div>
</template>