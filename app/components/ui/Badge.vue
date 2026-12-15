<script setup lang="ts">
// برچسب کوچک رنگی (نقش، پلن، …)
withDefaults(defineProps<{ tone?: 'neutral' | 'success' | 'warning' | 'info' | 'danger' }>(), { tone: 'neutral' })

const TONES = {
  neutral: 'bg-stone-800/70 text-stone-300',
  success: 'bg-emerald-500/15 text-emerald-500',
  warning: 'bg-amber-500/15 text-amber-500',
  info: 'bg-sky-500/15 text-sky-500',
  danger: 'bg-red-500/15 text-red-400',
} as const
</script>

<template>
  <span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium" :class="TONES[tone]">
    <slot />
  </span>
</template>