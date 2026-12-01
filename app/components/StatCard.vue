<script setup lang="ts">
// کارت آمار ساده‌ی داشبورد
defineProps<{
  label: string
  value: string
  hint?: string
  /** محتوای <svg>؛ فقط رشته‌ی ثابت */
  icon: string
}>()
</script>

<template>
  <div class="rounded-2xl border border-stone-800 bg-stone-900/60 p-5">
    <div class="flex items-center justify-between gap-3">
      <p class="text-sm text-stone-400">{{ label }}</p>
      <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-stone-800/80 text-primary-400">
        <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="icon" />
      </span>
    </div>
    <p class="mt-3 text-3xl font-bold tabular-nums text-stone-50">{{ value }}</p>
    <p v-if="hint" class="mt-1 text-xs text-stone-500">{{ hint }}</p>
  </div>
</template>
