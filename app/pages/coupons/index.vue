<script setup lang="ts">
import type { CouponRow, CouponStatus } from '~/repositories/coupons'

const { at, num, rowId, date } = useAdminT()
const { openRow } = useRowLink()
const { isAdmin } = useAdminPermissions()
const NuxtLink = resolveComponent('NuxtLink')
const { items, loading, error, load } = useCouponList()

useHead({ title: () => at('coupons.title') })
// پشتیبان این صفحه رو نمی‌بینه (سرور هم ردش می‌کنه)؛ درخواستی هم نمی‌زنیم
onMounted(() => {
  if (isAdmin.value) void load()
})

const STATUS_TONES: Record<CouponStatus, 'success' | 'warning' | 'neutral'> = { active: 'success', inactive: 'neutral', scheduled: 'warning', expired: 'neutral', exhausted: 'warning' }
const toman = (value: number) => `${num(value)} ${at('orders.toman')}`
const valueText = (c: CouponRow) => (c.type === 'percent' ? at('coupons.percentOff', { value: num(c.value) }) : at('coupons.fixedOff', { value: toman(c.value) }))
const usesText = (c: CouponRow) => (c.maxUses === null ? num(c.usedCount) : `${num(c.usedCount)} / ${num(c.maxUses)}`)
const rangeText = (c: CouponRow) => {
  if (!c.startsOn && !c.expiresOn) return at('coupons.noRange')
  if (c.startsOn && c.expiresOn) return `${date(c.startsOn)} – ${date(c.expiresOn)}`
  return c.expiresOn ? at('coupons.until', { date: date(c.expiresOn) }) : at('coupons.from', { date: date(c.startsOn!) })
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-stone-50">{{ at('coupons.title') }}</h1>
        <p class="mt-1 text-sm text-stone-400">{{ at('coupons.hint') }}</p>
      </div>
      <UiButton v-if="isAdmin" :as="NuxtLink" to="/coupons/new" variant="primary">{{ at('coupons.new') }}</UiButton>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <UiCard v-else surface="panel" radius="1.25rem" class="overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full min-w-208 text-sm" :aria-busy="loading">
          <thead class="border-b border-stone-700/40 text-xs text-stone-400">
            <tr>
              <th scope="col" class="w-16 px-4 py-3 text-start font-medium">{{ at('common.id') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('coupons.columns.code') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('coupons.columns.discount') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('coupons.columns.validity') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('coupons.columns.uses') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('coupons.columns.saved') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('coupons.columns.status') }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading && !items.length">
              <tr v-for="i in 5" :key="i" class="border-b border-stone-700/20">
                <td v-for="c in 7" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
              </tr>
            </template>
            <tr v-for="c in items" :key="c.id" class="cursor-pointer border-b border-stone-700/20 transition-colors last:border-0 hover:bg-stone-800/30" @click="openRow($event, `/coupons/${c.id}`)">
              <td class="px-4 py-3 text-xs tabular-nums text-stone-400">{{ rowId(c.id) }}</td>
              <td class="px-4 py-3">
                <NuxtLink :to="`/coupons/${c.id}`" class="block font-mono font-medium text-stone-100" dir="ltr">{{ c.code }}</NuxtLink>
                <span v-if="c.note" class="block max-w-56 truncate text-xs text-stone-400" :title="c.note">{{ c.note }}</span>
              </td>
              <td class="px-4 py-3 text-stone-200">
                {{ valueText(c) }}
                <span class="block text-xs text-stone-400">{{ at(`coupons.periods.${c.period}`) }}</span>
              </td>
              <td class="px-4 py-3 text-xs text-stone-300">{{ rangeText(c) }}</td>
              <td class="px-4 py-3 tabular-nums text-stone-200">{{ usesText(c) }}</td>
              <td class="px-4 py-3 tabular-nums text-stone-300">{{ c.savedTotal ? toman(c.savedTotal) : '—' }}</td>
              <td class="px-4 py-3">
                <UiBadge :tone="STATUS_TONES[c.status]">{{ at(`coupons.status.${c.status}`) }}</UiBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at('coupons.empty') }}</p>
    </UiCard>
  </div>
</template>
