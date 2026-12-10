<script setup lang="ts">
import type { StatPair } from '~/repositories/analytics'

// کارت یک عدد آمار + تغییر نسبت به بازه‌ی قبل. invert: افزایش بد باشه (مثل نرخ خروج)
const props = defineProps<{ label: string; display: string; stat: StatPair; invert?: boolean }>()

const { num } = useAdminT()

const change = computed(() => {
  const { value, prev } = props.stat
  if (prev === null || prev === 0) return null
  return ((value - prev) / prev) * 100
})
const good = computed(() => (change.value === null ? null : props.invert ? change.value <= 0 : change.value >= 0))
const percent = computed(() => (change.value === null ? '' : num(Math.round(Math.abs(change.value)))))
</script>

<template>
  <UiCard surface="panel" radius="1.25rem" class="p-4 sm:p-5">
    <p class="text-sm text-stone-300">{{ label }}</p>
    <p class="mt-2 text-2xl font-bold tabular-nums text-stone-50">{{ display }}</p>
    <p class="mt-1.5 flex h-5 items-center gap-1 text-xs tabular-nums" :class="good === null ? 'text-stone-500' : good ? 'text-emerald-500' : 'text-amber-500'">
      <template v-if="change !== null">
        <svg viewBox="0 0 24 24" class="size-3.5" :class="change < 0 && 'rotate-180'" fill="currentColor" aria-hidden="true"><path d="M12 6 20 18H4z" /></svg>
        <span>{{ percent }}٪</span>
      </template>
      <span v-else>—</span>
    </p>
  </UiCard>
</template>
