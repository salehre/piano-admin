<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'error' | 'warning' | 'success' }>(), { variant: 'error' })

const VARIANTS = {
  error: 'border-red-500/30 bg-red-500/10 text-red-500',
  warning: 'border-amber-500/30 bg-amber-500/10 text-amber-500',
  success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500',
} as const
</script>

<template>
  <div class="rounded-2xl border p-4 text-sm" :class="VARIANTS[variant]" role="alert">
    <slot />
  </div>
</template>