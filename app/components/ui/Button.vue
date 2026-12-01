<script setup lang="ts">
import type { Component } from 'vue'

// دکمه‌ی پایه‌ی پنل. به‌جای کلاس‌های تکراری توی صفحه‌ها، از این استفاده کن.
//   <UiButton variant="primary" size="lg" block type="submit">…</UiButton>
//   <UiButton as="a" href="…">لینک شبیه دکمه</UiButton>
const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'outline' | 'danger'
    size?: 'sm' | 'md' | 'lg'
    block?: boolean
    /** تگ یا کامپوننت (پیش‌فرض button) */
    as?: string | Component
    type?: 'button' | 'submit'
  }>(),
  { variant: 'outline', size: 'md', as: 'button', type: 'button' },
)

const VARIANTS = {
  primary: 'bg-key-active text-stone-950 hover:opacity-90',
  outline: 'border border-stone-700/60 text-stone-200 hover:bg-stone-800/60',
  danger: 'border border-red-500/50 text-red-400 hover:bg-red-500/10',
} as const

const SIZES = {
  sm: 'rounded-xl px-3 py-1.5 text-sm',
  md: 'rounded-xl px-4 py-2 text-sm',
  lg: 'rounded-lg px-5 py-3',
} as const
</script>

<template>
  <component
    :is="as"
    :type="as === 'button' ? type : undefined"
    class="inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:opacity-60"
    :class="[VARIANTS[props.variant], SIZES[props.size], block && 'w-full']"
  >
    <slot />
  </component>
</template>