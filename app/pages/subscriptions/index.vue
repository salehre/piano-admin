<script setup lang="ts">
import { useSubscriptionsRepository } from '~/repositories/subscriptions'
import { EXPIRING_DAYS } from '~/utils/subscriptionState'

const { at, num, rowId, dateTime } = useAdminT()
const { openRow } = useRowLink()
const { isAdmin } = useAdminPermissions()
const NuxtLink = resolveComponent('NuxtLink')
const repo = useSubscriptionsRepository()
const { filters, page, result, items, meta, loading, error, load, hasFilters, clearFilters } = usePagedList(
  { q: '', state: '', source: '', sort: 'updated-desc' },
  (query) => repo.list(query),
)

useHead({ title: () => at('subscriptions.title') })
onMounted(load)

// «الان» برای شمارش روزهای باقی‌مانده؛ با هر بار لود به‌روز می‌شه
const now = ref(Date.now())
watch(result, () => (now.value = Date.now()))

const summary = computed(() => result.value?.summary ?? null)

const stateOptions = computed(() => [
  { value: '', label: at('subscriptions.filters.allStates') },
  { value: 'active', label: at('subscriptions.state.active') },
  { value: 'expiring', label: at('subscriptions.state.expiring') },
  { value: 'expired', label: at('subscriptions.state.expired') },
])
const sourceOptions = computed(() => [
  { value: '', label: at('subscriptions.filters.allSources') },
  { value: 'trial', label: at('subscriptions.source.trial') },
  { value: 'purchase', label: at('subscriptions.source.purchase') },
])
const sortOptions = computed(() => [
  { value: 'updated-desc', label: at('subscriptions.sort.updatedDesc') },
  { value: 'expires-asc', label: at('subscriptions.sort.expiresAsc') },
  { value: 'expires-desc', label: at('subscriptions.sort.expiresDesc') },
])

const ICONS = {
  total: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6.5 15h4"/>',
  active: '<path d="M12 3 4 6v6c0 4.5 3.2 7.8 8 9 4.8-1.2 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  trial: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  purchase: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  expiring: '<path d="M12 3 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>',
} as const
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-stone-50">{{ at('subscriptions.title') }}</h1>
        <p v-if="meta" class="mt-1 text-sm text-stone-400">{{ at('subscriptions.total', { count: num(meta.total) }) }}</p>
      </div>
      <UiButton v-if="isAdmin" :as="NuxtLink" to="/subscriptions/settings">{{ at('subscriptions.settingsLink') }}</UiButton>
    </div>

    <div v-if="summary" class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <DashboardStatCard :label="at('subscriptions.summary.total')" :value="num(summary.total)" :icon="ICONS.total" />
      <DashboardStatCard :label="at('subscriptions.summary.active')" :value="num(summary.active)" :icon="ICONS.active" />
      <DashboardStatCard :label="at('subscriptions.summary.activeTrial')" :value="num(summary.activeTrial)" :icon="ICONS.trial" />
      <DashboardStatCard :label="at('subscriptions.summary.activePurchase')" :value="num(summary.activePurchase)" :icon="ICONS.purchase" />
      <DashboardStatCard
        :label="at('subscriptions.summary.expiring')"
        :value="num(summary.expiring)"
        :hint="at('subscriptions.summary.expiringHint', { days: num(EXPIRING_DAYS) })"
        :icon="ICONS.expiring"
      />
    </div>

    <UiCard surface="panel" radius="1.25rem" class="p-4 sm:p-5">
      <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto] sm:items-end">
        <UiTextField v-model="filters.q" type="search" :label="at('subscriptions.searchLabel')" :placeholder="at('subscriptions.searchPlaceholder')" />
        <div>
          <p class="mb-1.5 text-sm font-medium">{{ at('subscriptions.filters.state') }}</p>
          <UiDropdown v-model="filters.state" :options="stateOptions" :label="at('subscriptions.filters.state')" />
        </div>
        <div>
          <p class="mb-1.5 text-sm font-medium">{{ at('subscriptions.filters.source') }}</p>
          <UiDropdown v-model="filters.source" :options="sourceOptions" :label="at('subscriptions.filters.source')" />
        </div>
        <div>
          <p class="mb-1.5 text-sm font-medium">{{ at('subscriptions.filters.sort') }}</p>
          <UiDropdown v-model="filters.sort" :options="sortOptions" :label="at('subscriptions.filters.sort')" />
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
        <table class="w-full min-w-176 text-sm" :class="loading && items.length > 0 ? 'opacity-60' : ''" :aria-busy="loading">
          <thead class="border-b border-stone-700/40 text-xs text-stone-400">
            <tr>
              <th scope="col" class="w-16 px-4 py-3 text-start font-medium">{{ at('common.id') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('subscriptions.columns.user') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('subscriptions.columns.source') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('subscriptions.columns.state') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('subscriptions.columns.expires') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('subscriptions.columns.updated') }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading && !items.length">
              <tr v-for="i in 8" :key="i" class="border-b border-stone-700/20">
                <td v-for="c in 6" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
              </tr>
            </template>
            <tr v-for="s in items" :key="s.id" class="cursor-pointer border-b border-stone-700/20 transition-colors last:border-0 hover:bg-stone-800/30" @click="openRow($event, `/users/${s.userId}`)">
              <td class="px-4 py-3 text-xs tabular-nums text-stone-400">{{ rowId(s.id) }}</td>
              <td class="px-4 py-3">
                <NuxtLink :to="`/users/${s.userId}`" class="block truncate font-medium text-stone-100">{{ s.displayName || s.phone }}</NuxtLink>
                <span v-if="s.displayName" class="text-xs text-stone-400" dir="ltr">{{ s.phone }}</span>
              </td>
              <td class="px-4 py-3">
                <UiBadge :tone="s.source === 'trial' ? 'info' : 'neutral'">{{ at(`subscriptions.source.${s.source}`) }}</UiBadge>
              </td>
              <td class="px-4 py-3"><SubscriptionsStateBadge :active="s.active" :expires-at="s.expiresAt" :now="now" /></td>
              <td class="px-4 py-3 text-xs text-stone-300">{{ dateTime(s.expiresAt) }}</td>
              <td class="px-4 py-3 text-xs text-stone-300">{{ dateTime(s.updatedAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at('subscriptions.empty') }}</p>

      <div v-if="meta && meta.lastPage > 1" class="flex justify-center border-t border-stone-700/30 p-4">
        <UiPagination v-model:page="page" :last-page="meta.lastPage" :disabled="loading" />
      </div>
    </UiCard>
  </div>
</template>
