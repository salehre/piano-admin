<script setup lang="ts">
import type { TopItem } from '~/repositories/analytics'

// فهرست برترین‌ها با نوار نسبی. nameOf اسم نمایشی رو از اسم خام Umami می‌سازه (مثلاً کد کشور → نام کشور)
const props = defineProps<{ title: string; items: TopItem[]; empty: string; ltr?: boolean; nameOf?: (raw: string) => string }>()

const { num } = useAdminT()
const top = computed(() => Math.max(1, ...props.items.map((i) => i.count)))
</script>

<template>
  <UiCard surface="panel" radius="1.25rem" class="p-4 sm:p-5">
    <h3 class="text-base font-semibold text-stone-50">{{ title }}</h3>
    <ul v-if="items.length" class="mt-3 space-y-2.5">
      <li v-for="item in items" :key="item.name" class="relative overflow-hidden rounded-lg">
        <span class="absolute inset-y-0 start-0 rounded-lg bg-primary-400/15" :style="{ width: `${(item.count / top) * 100}%` }" aria-hidden="true" />
        <div class="relative flex items-center justify-between gap-3 px-2.5 py-1.5 text-sm">
          <span class="min-w-0 truncate text-stone-100" :title="nameOf ? nameOf(item.name) : item.name" :dir="ltr ? 'ltr' : undefined">{{ nameOf ? nameOf(item.name) : item.name }}</span>
          <span class="shrink-0 tabular-nums text-stone-300">{{ num(item.count) }}</span>
        </div>
      </li>
    </ul>
    <p v-else class="mt-3 text-sm text-stone-400">{{ empty }}</p>
  </UiCard>
</template>
