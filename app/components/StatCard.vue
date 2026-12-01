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
  <div class="flex min-h-40 flex-col items-start rounded-3xl bg-stone-900/60 p-5 shadow-lg shadow-black/10 transition duration-200 hover:-translate-y-1 hover:shadow-xl">
    <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-stone-800/80 text-primary-400">
      <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="icon" />
    </span>
    <p class="mt-4 text-2xl font-bold tabular-nums text-stone-50">{{ value }}</p>
    <p class="mt-1 text-sm text-stone-400">{{ label }}</p>
    <p v-if="hint" class="mt-1 text-xs text-stone-500">{{ hint }}</p>
  </div>
</template>
