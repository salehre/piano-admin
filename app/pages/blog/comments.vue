<script setup lang="ts">
import type { BlogCommentRow, BlogCommentStatus } from '~/repositories/blogComments'
import { useBlogCommentsRepository } from '~/repositories/blogComments'

const { at, num, rowId, dateTime } = useAdminT()
const { isAdmin } = useAdminPermissions()
const repo = useBlogCommentsRepository()
// صف تأیید اول نشون داده می‌شه
const { filters, page, result, items, meta, loading, error, load } = usePagedList({ q: '', status: 'pending' }, (query) => repo.list(query))
const { busyId, setStatus, remove } = useBlogCommentsModeration(load)

useHead({ title: () => at('blogComments.title') })
// پشتیبان این صفحه رو نمی‌بینه (سرور هم ردش می‌کنه)؛ درخواستی هم نمی‌زنیم
onMounted(() => {
  if (isAdmin.value) void load()
})

const TABS = ['pending', 'approved', 'rejected', 'all'] as const
const counts = computed(() => result.value?.counts ?? null)
const tabCount = (tab: (typeof TABS)[number]) => (counts.value ? (tab === 'all' ? counts.value.pending + counts.value.approved + counts.value.rejected : counts.value[tab]) : null)

const STATUS_TONES: Record<BlogCommentStatus, 'warning' | 'success' | 'neutral'> = { pending: 'warning', approved: 'success', rejected: 'neutral' }

const deleteTarget = ref<BlogCommentRow | null>(null)
const deleteOpen = computed({
  get: () => deleteTarget.value !== null,
  set: (open: boolean) => {
    if (!open) deleteTarget.value = null
  },
})
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('blogComments.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('blogComments.hint') }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <template v-else>
      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-4 sm:p-5">
        <div class="flex flex-wrap gap-2" role="tablist" :aria-label="at('blogComments.title')">
          <button
            v-for="tab in TABS"
            :key="tab"
            type="button"
            role="tab"
            :aria-selected="filters.status === tab"
            class="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition-colors"
            :class="filters.status === tab ? 'border-key-active/60 bg-key-active/10 text-stone-50' : 'border-stone-700/60 text-stone-300 hover:bg-stone-800/60'"
            @click="filters.status = tab"
          >
            {{ at(`blogComments.tabs.${tab}`) }}
            <span v-if="tabCount(tab) !== null" class="rounded-full bg-stone-800/80 px-2 py-0.5 text-xs tabular-nums">{{ num(tabCount(tab)!) }}</span>
          </button>
        </div>
        <UiTextField v-model="filters.q" type="search" :label="at('blogComments.searchLabel')" :placeholder="at('blogComments.searchPlaceholder')" />
      </UiCard>

      <UiAlert v-if="error">
        <p>{{ error }}</p>
        <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
      </UiAlert>

      <div v-else class="space-y-3" :class="loading && items.length > 0 ? 'opacity-60' : undefined" :aria-busy="loading">
        <template v-if="loading && !items.length">
          <div v-for="i in 3" :key="i" class="h-28 animate-pulse rounded-[20px] bg-stone-950/40" />
        </template>

        <UiCard v-for="c in items" :key="c.id" surface="panel" radius="1.25rem" class="space-y-3 p-4 sm:p-5">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="min-w-0 text-sm">
              <p class="font-medium text-stone-100">
                {{ c.user?.displayName || at('blogComments.noName') }}
                <span v-if="c.user" class="ms-2 text-xs font-normal text-stone-400"><bdi dir="ltr">{{ c.user.phone }}</bdi></span>
              </p>
              <p class="mt-0.5 text-xs text-stone-400">
                {{ rowId(c.id) }} · {{ c.createdAt ? dateTime(c.createdAt) : '—' }}
                <template v-if="c.post"> · <NuxtLink :to="`/blog/${c.post.id}`" class="underline hover:text-stone-200">{{ c.post.title || c.post.slug }}</NuxtLink></template>
              </p>
            </div>
            <UiBadge :tone="STATUS_TONES[c.status]">{{ at(`blogComments.status.${c.status}`) }}</UiBadge>
          </div>

          <p class="whitespace-pre-line break-words text-sm leading-7 text-stone-200">{{ c.body }}</p>

          <div class="flex flex-wrap gap-2">
            <UiButton v-if="c.status !== 'approved'" size="sm" variant="primary" :disabled="busyId !== null" @click="setStatus(c, 'approved')">{{ at('blogComments.actions.approve') }}</UiButton>
            <UiButton v-if="c.status !== 'rejected'" size="sm" :disabled="busyId !== null" @click="setStatus(c, 'rejected')">{{ at('blogComments.actions.reject') }}</UiButton>
            <UiButton size="sm" variant="danger" :disabled="busyId !== null" @click="deleteTarget = c">{{ at('common.delete') }}</UiButton>
          </div>
        </UiCard>

        <p v-if="!loading && !items.length" class="rounded-[20px] border border-dashed border-stone-700/60 px-4 py-10 text-center text-sm text-stone-400">{{ at('blogComments.empty') }}</p>

        <div v-if="meta && meta.lastPage > 1" class="flex justify-center p-2">
          <UiPagination v-model:page="page" :last-page="meta.lastPage" :disabled="loading" />
        </div>
      </div>
    </template>

    <UiConfirmDialog
      v-model:open="deleteOpen"
      :title="at('blogComments.deleteTitle')"
      :message="at('blogComments.deleteMessage')"
      :cancel-label="at('common.cancel')"
      :confirm-label="at('common.delete')"
      @confirm="deleteTarget && remove(deleteTarget)"
    />
  </div>
</template>
