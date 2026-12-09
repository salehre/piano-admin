<script setup lang="ts">
import { useNotify } from '~/composables/useNotify'
import type { ClubMemberRow } from '~/repositories/clubMembers'
import { useClubMembersRepository } from '~/repositories/clubMembers'

const { at, num, rowId, dateTime, errorText } = useAdminT()
const auth = useAdminAuth()
const notify = useNotify()
const { isAdmin } = useAdminPermissions()
const NuxtLink = resolveComponent('NuxtLink')
const repo = useClubMembersRepository()
const download = useDownload()
const { filters, page, result, items, meta, loading, error, load, hasFilters, clearFilters } = usePagedList({ q: '', status: '' }, (query) => repo.list(query))

useHead({ title: () => at('club.title') })
onMounted(load)

const summary = computed(() => result.value?.summary ?? null)

const statusOptions = computed(() => [
  { value: '', label: at('club.filters.all') },
  { value: 'confirmed', label: at('club.status.confirmed') },
  { value: 'pending', label: at('club.status.pending') },
])

// ---- خروجی CSV (فقط ادمین؛ با همون جستجو و فیلتر فعلی)
const exporting = ref(false)
async function exportCsv() {
  if (exporting.value) return
  exporting.value = true
  const res = await repo.exportCsv({ q: filters.q, status: filters.status })
  exporting.value = false
  if (res.ok) download(res.blob, `club-members-${new Date().toISOString().slice(0, 10)}.csv`)
  else if (!auth.onUnauthorized(res.status)) notify.error(at('club.exportFailed'))
}

// ---- حذف عضو (فقط ادمین)
const target = ref<ClubMemberRow | null>(null)
const deleteOpen = ref(false)
const deleting = ref(false)

function askDelete(member: ClubMemberRow) {
  target.value = member
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!target.value || deleting.value) return
  deleting.value = true
  const res = await repo.remove(target.value.id)
  deleting.value = false
  if (res.ok) {
    notify.success(at('club.deleted'))
    await load()
  } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
}

const ICONS = {
  total: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  confirmed: '<path d="M12 3 4 6v6c0 4.5 3.2 7.8 8 9 4.8-1.2 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  pending: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
} as const
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <h1 class="text-2xl font-bold text-stone-50">{{ at('club.title') }}</h1>
      <div v-if="isAdmin" class="flex flex-wrap gap-2">
        <UiButton :as="NuxtLink" to="/club/campaigns" variant="primary">{{ at('club.campaigns.open') }}</UiButton>
        <UiButton :disabled="exporting" @click="exportCsv">{{ exporting ? at('club.exporting') : at('club.export') }}</UiButton>
      </div>
    </div>

    <div v-if="summary" class="grid grid-cols-1 gap-5 sm:grid-cols-3">
      <DashboardStatCard :label="at('club.summary.total')" :value="num(summary.total)" :icon="ICONS.total" />
      <DashboardStatCard :label="at('club.summary.confirmed')" :value="num(summary.confirmed)" :icon="ICONS.confirmed" />
      <DashboardStatCard :label="at('club.summary.pending')" :value="num(summary.pending)" :icon="ICONS.pending" />
    </div>

    <UiCard surface="panel" radius="1.25rem" class="p-4 sm:p-5">
      <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
        <UiTextField v-model="filters.q" type="search" ltr :label="at('club.searchLabel')" :placeholder="at('club.searchPlaceholder')" />
        <div>
          <p class="mb-1.5 text-sm font-medium">{{ at('club.filters.status') }}</p>
          <UiDropdown v-model="filters.status" :options="statusOptions" :label="at('club.filters.status')" />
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
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('club.columns.email') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('club.columns.status') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('club.columns.joined') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('club.columns.confirmed') }}</th>
              <th v-if="isAdmin" scope="col" class="px-4 py-3"><span class="sr-only">{{ at('club.columns.actions') }}</span></th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading && !items.length">
              <tr v-for="i in 8" :key="i" class="border-b border-stone-700/20">
                <td v-for="c in 5" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
              </tr>
            </template>
            <tr v-for="m in items" :key="m.id" class="border-b border-stone-700/20 transition-colors last:border-0 hover:bg-stone-800/30">
              <td class="px-4 py-3 text-xs tabular-nums text-stone-400">{{ rowId(m.id) }}</td>
              <td class="px-4 py-3 text-stone-100"><span class="break-all" dir="ltr">{{ m.email }}</span></td>
              <td class="px-4 py-3">
                <UiBadge :tone="m.confirmed ? 'success' : 'warning'">{{ m.confirmed ? at('club.status.confirmed') : at('club.status.pending') }}</UiBadge>
              </td>
              <td class="px-4 py-3 text-xs text-stone-300">{{ dateTime(m.createdAt) }}</td>
              <td class="px-4 py-3 text-xs text-stone-300">{{ m.confirmedAt ? dateTime(m.confirmedAt) : '—' }}</td>
              <td v-if="isAdmin" class="px-4 py-3 text-end">
                <UiButton variant="danger" size="sm" @click="askDelete(m)">{{ at('common.delete') }}</UiButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at('club.empty') }}</p>

      <div v-if="meta && meta.lastPage > 1" class="flex justify-center border-t border-stone-700/30 p-4">
        <UiPagination v-model:page="page" :last-page="meta.lastPage" :disabled="loading" />
      </div>
    </UiCard>

    <UiConfirmDialog
      v-model:open="deleteOpen"
      :title="at('club.confirmTitle')"
      :message="at('club.confirmMessage', { email: target?.email ?? '' })"
      :cancel-label="at('common.cancel')"
      :confirm-label="at('common.delete')"
      @confirm="confirmDelete"
    />
  </div>
</template>