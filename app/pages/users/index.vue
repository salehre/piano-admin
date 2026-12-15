<script setup lang="ts">
import type { UserStatus } from '~/utils/adminAccess'

const { at, num, rowId, dateTime } = useAdminT()
const { openRow } = useRowLink()
const { filters, items, meta, loading, error, load, toggleSort, ariaSort, sortMark } = useUserList()

useHead({ title: () => at('users.title') })
onMounted(load)

const statusOptions = computed<{ value: '' | UserStatus; label: string }[]>(() => [
  { value: '', label: at('users.filters.allStatuses') },
  { value: 'user', label: at('status.user') },
  { value: 'support', label: at('status.support') },
  { value: 'admin', label: at('status.admin') },
])
const planOptions = computed<{ value: '' | 'premium' | 'free'; label: string }[]>(() => [
  { value: '', label: at('users.filters.allPlans') },
  { value: 'premium', label: at('users.plan.premium') },
  { value: 'free', label: at('users.plan.free') },
])
const hasFilters = computed(() => !!(filters.q || filters.status || filters.plan || filters.blocked))
// تیک «فقط مسدودشده‌ها» به مقدار '1' فیلتر وصله
const onlyBlocked = computed({ get: () => filters.blocked === '1', set: (on: boolean) => (filters.blocked = on ? '1' : '') })

function clearFilters() {
  filters.q = ''
  filters.status = ''
  filters.plan = ''
  filters.blocked = ''
}

const initial = (name: string, phone: string) => (name.trim() || phone).charAt(0)
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-stone-50">{{ at('users.title') }}</h1>
        <p v-if="meta" class="mt-1 text-sm text-stone-400">{{ at('users.total', { count: num(meta.total) }) }}</p>
      </div>
    </div>

    <!-- جستجو و فیلتر -->
    <UiCard surface="panel" radius="1.25rem" class="p-4 sm:p-5">
      <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-end">
        <UiTextField v-model="filters.q" type="search" :label="at('users.searchLabel')" :placeholder="at('users.searchPlaceholder')" />
        <div>
          <p class="mb-1.5 text-sm font-medium">{{ at('users.filters.status') }}</p>
          <UiDropdown v-model="filters.status" :options="statusOptions" :label="at('users.filters.status')" />
        </div>
        <div>
          <p class="mb-1.5 text-sm font-medium">{{ at('users.filters.plan') }}</p>
          <UiDropdown v-model="filters.plan" :options="planOptions" :label="at('users.filters.plan')" />
        </div>
        <UiButton v-if="hasFilters" @click="clearFilters">{{ at('users.filters.clear') }}</UiButton>
      </div>
      <UiCheckbox v-model="onlyBlocked" class="mt-4" :label="at('users.filters.onlyBlocked')" />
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
              <th scope="col" class="px-4 py-3 text-start font-medium" :aria-sort="ariaSort('name')">
                <button type="button" class="inline-flex items-center gap-1 hover:text-stone-100" @click="toggleSort('name')">
                  {{ at('users.columns.user') }}<span aria-hidden="true">{{ sortMark('name') }}</span>
                </button>
              </th>
              <th scope="col" class="px-4 py-3 text-start font-medium" :aria-sort="ariaSort('phone')">
                <button type="button" class="inline-flex items-center gap-1 hover:text-stone-100" @click="toggleSort('phone')">
                  {{ at('users.columns.phone') }}<span aria-hidden="true">{{ sortMark('phone') }}</span>
                </button>
              </th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('users.columns.status') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('users.columns.plan') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium" :aria-sort="ariaSort('createdAt')">
                <button type="button" class="inline-flex items-center gap-1 hover:text-stone-100" @click="toggleSort('createdAt')">
                  {{ at('users.columns.joined') }}<span aria-hidden="true">{{ sortMark('createdAt') }}</span>
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading && !items.length">
              <tr v-for="i in 8" :key="i" class="border-b border-stone-700/20">
                <td v-for="c in 6" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
              </tr>
            </template>
            <tr v-for="u in items" :key="u.id" class="cursor-pointer border-b border-stone-700/20 transition-colors last:border-0 hover:bg-stone-800/30" @click="openRow($event, `/users/${u.id}`)">
              <td class="px-4 py-3 text-xs tabular-nums text-stone-400">{{ rowId(u.id) }}</td>
              <td class="px-4 py-3">
                <NuxtLink :to="`/users/${u.id}`" class="flex items-center gap-3">
                  <UsersAvatar :user-id="u.id" :name="initial(u.displayName, u.phone)" :has-avatar="u.hasAvatar" :version="u.avatarVersion" size-class="size-9" text-class="text-sm" />
                  <span class="min-w-0">
                    <span class="block truncate font-medium text-stone-100">{{ u.displayName || '—' }}</span>
                    <span v-if="u.email" class="block truncate text-xs text-stone-400" dir="ltr">{{ u.email }}</span>
                  </span>
                </NuxtLink>
              </td>
              <td class="px-4 py-3 text-stone-200"><span dir="ltr">{{ u.phone }}</span></td>
              <td class="px-4 py-3">
                <UsersStatusBadge :status="u.status" />
                <UiBadge v-if="u.blocked" tone="danger" class="ms-1.5">{{ at('users.blockedBadge') }}</UiBadge>
              </td>
              <td class="px-4 py-3"><UsersPlanBadge :subscription="u.subscription" /></td>
              <td class="px-4 py-3 text-xs text-stone-300">{{ dateTime(u.createdAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at('users.empty') }}</p>

      <div v-if="meta && meta.lastPage > 1" class="flex justify-center border-t border-stone-700/30 p-4">
        <UiPagination v-model:page="filters.page" :last-page="meta.lastPage" :disabled="loading" />
      </div>
    </UiCard>
  </div>
</template>