<script setup lang="ts">
import type { PaymentRow, PaymentStatus, PaymentSummary } from '~/repositories/gateways'
import { useGatewaysRepository } from '~/repositories/gateways'

const { at, num, rowId, dateTime, errorText } = useAdminT()
const { openRow } = useRowLink()
const { isAdmin } = useAdminPermissions()
const auth = useAdminAuth()
const notify = useNotify()
const repo = useGatewaysRepository()

const list = usePagedList({ q: '', status: '' }, (query) => repo.listPayments(query))
const { filters, page, result, items, meta, loading, error, load, hasFilters, clearFilters } = list

useHead({ title: () => at('orders.title') })
// پشتیبان این صفحه رو نمی‌بینه (سرور هم ردش می‌کنه)؛ درخواستی هم نمی‌زنیم
onMounted(() => {
  if (isAdmin.value) void load()
})

const statusOptions = computed(() => [
  { value: '', label: at('orders.filters.all') },
  { value: 'pending', label: at('orders.status.pending') },
  { value: 'paid', label: at('orders.status.paid') },
  { value: 'failed', label: at('orders.status.failed') },
])
const STATUS_TONES: Record<PaymentStatus, 'success' | 'warning' | 'neutral'> = { paid: 'success', pending: 'neutral', failed: 'warning' }

const toman = (value: number) => `${num(value)} ${at('orders.toman')}`
const summary = computed(() => result.value?.summary ?? null)
const who = (p: PaymentRow) => p.displayName || p.phone

// ---------- تأیید / رد دستی ----------
const busyId = ref<number | null>(null)
const confirmTarget = ref<PaymentRow | null>(null)
const rejectTarget = ref<PaymentRow | null>(null)
const confirmOpen = computed({ get: () => confirmTarget.value !== null, set: (v) => { if (!v) confirmTarget.value = null } })
const rejectOpen = computed({ get: () => rejectTarget.value !== null, set: (v) => { if (!v) rejectTarget.value = null } })

function applyReviewed(updated: PaymentRow, newSummary: PaymentSummary) {
  const current = result.value
  if (!current) return
  result.value = {
    ...current,
    data: current.data.map((row) => (row.id === updated.id ? updated : row)),
    summary: newSummary,
  }
}

async function review(target: PaymentRow | null, action: 'confirm' | 'reject') {
  if (!target || busyId.value !== null) return
  busyId.value = target.id
  const res = action === 'confirm' ? await repo.confirmPayment(target.id) : await repo.rejectPayment(target.id)
  busyId.value = null
  if (res.ok && res.data) {
    applyReviewed(res.data.payment, res.data.summary)
    notify.success(at(action === 'confirm' ? 'orders.confirmed' : 'orders.rejected', { name: who(target) }))
  } else if (!auth.onUnauthorized(res.status)) {
    notify.error(errorText(res))
    void load() // ممکنه وضعیت سفارش بین‌راه عوض شده باشه
  }
}
const confirm = () => review(confirmTarget.value, 'confirm')
const reject = () => review(rejectTarget.value, 'reject')
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('orders.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('orders.intro') }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <template v-else>
      <div v-if="summary" class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard :label="at('orders.summary.pending')" :value="num(summary.pending)" icon='<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' />
        <DashboardStatCard :label="at('orders.summary.paidCount')" :value="num(summary.paidCount)" icon='<path d="m5 12 4 4 10-10"/>' />
        <DashboardStatCard :label="at('orders.summary.paidTotal')" :value="toman(summary.paidTotal)" icon='<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19"/>' />
        <DashboardStatCard :label="at('orders.summary.failed')" :value="num(summary.failed)" icon='<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>' />
      </div>

      <UiAlert v-if="summary && summary.pending > 0" variant="warning">{{ at('orders.pendingHint') }}</UiAlert>

      <UiCard surface="panel" radius="1.25rem" class="p-4 sm:p-5">
        <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
          <UiTextField v-model="filters.q" type="search" :label="at('orders.searchLabel')" :placeholder="at('orders.searchPlaceholder')" />
          <div>
            <p class="mb-1.5 text-sm font-medium">{{ at('orders.filters.status') }}</p>
            <UiDropdown v-model="filters.status" :options="statusOptions" :label="at('orders.filters.status')" />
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
          <table class="w-full min-w-208 text-sm" :class="loading && items.length > 0 ? 'opacity-60' : ''" :aria-busy="loading">
            <thead class="border-b border-stone-700/40 text-xs text-stone-400">
              <tr>
                <th scope="col" class="w-16 px-4 py-3 text-start font-medium">{{ at('common.id') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('orders.columns.user') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('orders.columns.plan') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('orders.columns.amount') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('orders.columns.status') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('orders.columns.ref') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('orders.columns.date') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('orders.columns.actions') }}</th>
              </tr>
            </thead>
            <tbody>
              <template v-if="loading && !items.length">
                <tr v-for="i in 6" :key="i" class="border-b border-stone-700/20">
                  <td v-for="c in 8" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
                </tr>
              </template>
              <tr v-for="p in items" :key="p.id" class="cursor-pointer border-b border-stone-700/20 transition-colors last:border-0 hover:bg-stone-800/30" @click="openRow($event, `/users/${p.userId}`)">
                <td class="px-4 py-3 text-xs tabular-nums text-stone-400">{{ rowId(p.id) }}</td>
                <td class="px-4 py-3">
                  <NuxtLink :to="`/users/${p.userId}`" class="block truncate font-medium text-stone-100">{{ who(p) }}</NuxtLink>
                  <span v-if="p.displayName" class="text-xs text-stone-400" dir="ltr">{{ p.phone }}</span>
                </td>
                <td class="px-4 py-3 text-xs text-stone-300">
                  {{ at(`orders.periods.${p.period}`) }}
                  <span class="block text-stone-400">{{ at(`gateways.payment.providers.${p.provider}`) }}</span>
                </td>
                <td class="px-4 py-3 tabular-nums text-stone-200">
                  {{ toman(p.amount) }}
                  <span v-if="p.couponCode" class="block text-xs text-stone-400">
                    {{ at('orders.coupon', { code: p.couponCode, original: toman(p.originalAmount ?? p.amount) }) }}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <UiBadge :tone="STATUS_TONES[p.status]">{{ at(`orders.status.${p.status}`) }}</UiBadge>
                  <p v-if="p.reviewedBy" class="mt-1 max-w-48 truncate text-xs text-stone-400" :title="p.reviewedBy">{{ at('orders.reviewedBy', { name: p.reviewedBy }) }}</p>
                  <p v-else-if="p.error" class="mt-1 max-w-48 truncate text-xs text-stone-500" :title="p.error" dir="ltr">{{ p.error }}</p>
                </td>
                <td class="px-4 py-3 text-xs text-stone-300" dir="ltr">{{ p.refId || '—' }}</td>
                <td class="px-4 py-3 text-xs text-stone-300">{{ dateTime(p.paidAt ?? p.createdAt) }}</td>
                <td class="px-4 py-3">
                  <div v-if="p.status !== 'paid'" class="flex flex-wrap gap-2">
                    <UiButton size="sm" variant="primary" :disabled="busyId !== null" @click="confirmTarget = p">{{ at('orders.confirm') }}</UiButton>
                    <UiButton v-if="p.status === 'pending'" size="sm" variant="danger" :disabled="busyId !== null" @click="rejectTarget = p">{{ at('orders.reject') }}</UiButton>
                  </div>
                  <span v-else class="text-xs text-stone-500">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at('orders.empty') }}</p>

        <div v-if="meta && meta.lastPage > 1" class="flex justify-center border-t border-stone-700/30 p-4">
          <UiPagination v-model:page="page" :last-page="meta.lastPage" :disabled="loading" />
        </div>
      </UiCard>

      <UiConfirmDialog
        v-model:open="confirmOpen"
        :title="at('orders.confirmTitle')"
        :message="confirmTarget ? at('orders.confirmMessage', { name: who(confirmTarget), plan: at(`orders.periods.${confirmTarget.period}`), amount: toman(confirmTarget.amount) }) : ''"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('orders.confirm')"
        @confirm="confirm"
      />
      <UiConfirmDialog
        v-model:open="rejectOpen"
        :title="at('orders.rejectTitle')"
        :message="rejectTarget ? at('orders.rejectMessage', { name: who(rejectTarget) }) : ''"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('orders.reject')"
        @confirm="reject"
      />
    </template>
  </div>
</template>
