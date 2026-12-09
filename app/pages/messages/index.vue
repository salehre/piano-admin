<script setup lang="ts">
import { useNotify } from '~/composables/useNotify'
import { useContactMessagesRepository } from '~/repositories/contactMessages'

const { at, num, rowId, dateTime, errorText } = useAdminT()
const { openRow } = useRowLink()
const auth = useAdminAuth()
const notify = useNotify()
const repo = useContactMessagesRepository()
const { filters, page, result, items, meta, loading, error, load, hasFilters, clearFilters } = usePagedList({ q: '', status: '' }, (query) => repo.list(query))

useHead({ title: () => at('messages.title') })
onMounted(load)

const unread = computed(() => result.value?.summary.unread ?? 0)

const statusOptions = computed(() => [
  { value: '', label: at('messages.filters.all') },
  { value: 'unread', label: at('messages.filters.unread') },
  { value: 'read', label: at('messages.filters.read') },
])

const busy = ref(false)

async function markAllRead() {
  if (busy.value) return
  busy.value = true
  const res = await repo.markAllRead()
  busy.value = false
  if (res.ok) {
    notify.success(at('messages.allMarked'))
    await load()
  } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-stone-50">{{ at('messages.title') }}</h1>
        <p v-if="meta" class="mt-1 text-sm text-stone-400">
          {{ at('messages.total', { count: num(meta.total) }) }}
          <span v-if="unread"> · {{ at('messages.unreadCount', { count: num(unread) }) }}</span>
        </p>
      </div>
      <UiButton v-if="unread" :disabled="busy" @click="markAllRead">{{ at('messages.markAllRead') }}</UiButton>
    </div>

    <UiCard surface="panel" radius="1.25rem" class="p-4 sm:p-5">
      <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
        <UiTextField v-model="filters.q" type="search" :label="at('messages.searchLabel')" :placeholder="at('messages.searchPlaceholder')" />
        <div>
          <p class="mb-1.5 text-sm font-medium">{{ at('messages.filters.status') }}</p>
          <UiDropdown v-model="filters.status" :options="statusOptions" :label="at('messages.filters.status')" />
        </div>
        <UiButton v-if="hasFilters" @click="clearFilters">{{ at('common.clearFilters') }}</UiButton>
      </div>
    </UiCard>

    <UiAlert v-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <UiCard v-else surface="panel" radius="1.25rem" class="overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full min-w-176 text-sm" :class="{ 'opacity-60': loading && items.length > 0 }" :aria-busy="loading">
          <thead class="border-b border-stone-700/40 text-xs text-stone-400">
            <tr>
              <th scope="col" class="w-16 px-4 py-3 text-start font-medium">{{ at('common.id') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('messages.columns.sender') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('messages.columns.subject') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('messages.columns.date') }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading && !items.length">
              <tr v-for="i in 8" :key="i" class="border-b border-stone-700/20">
                <td v-for="c in 4" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
              </tr>
            </template>
            <tr v-for="m in items" :key="m.id" class="cursor-pointer border-b border-stone-700/20 transition-colors last:border-0 hover:bg-stone-800/30" @click="openRow($event, `/messages/${m.id}`)">
              <td class="px-4 py-3 align-top text-xs tabular-nums text-stone-400">{{ rowId(m.id) }}</td>
              <td class="px-4 py-3 align-top">
                <div class="flex items-start gap-2">
                  <span class="mt-1.5 size-2 shrink-0 rounded-full" :class="m.read ? 'bg-transparent' : 'bg-key-active'" aria-hidden="true" />
                  <span v-if="!m.read" class="sr-only">{{ at('messages.unread') }}</span>
                  <div class="min-w-0">
                    <p class="truncate text-stone-100" :class="m.read ? 'font-normal' : 'font-semibold'">{{ m.name }}</p>
                    <p class="truncate text-xs text-stone-400" dir="ltr">{{ m.email }}</p>
                  </div>
                </div>
              </td>
              <td class="max-w-md px-4 py-3 align-top">
                <NuxtLink :to="`/messages/${m.id}`" class="block">
                  <span class="block truncate text-stone-100" :class="m.read ? 'font-normal' : 'font-semibold'">{{ m.subject }}</span>
                  <span class="mt-0.5 block truncate text-xs text-stone-400">{{ m.excerpt }}</span>
                </NuxtLink>
              </td>
              <td class="px-4 py-3 align-top text-xs text-stone-300">{{ dateTime(m.createdAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at('messages.empty') }}</p>

      <div v-if="meta && meta.lastPage > 1" class="flex justify-center border-t border-stone-700/30 p-4">
        <UiPagination v-model:page="page" :last-page="meta.lastPage" :disabled="loading" />
      </div>
    </UiCard>
  </div>
</template>