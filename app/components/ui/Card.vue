<script setup lang="ts">
// کارت شیشه‌ای (کلاس glass-card توی main.css). radius همون شعاع گوشه‌ست؛ پیش‌فرض ۲۸px مثل سایت.
withDefaults(
  defineProps<{
    as?: string
    /** شفافیت پس‌زمینه */
    surface?: 'subtle' | 'panel' | 'strong'
    radius?: string
  }>(),
  { as: 'div', surface: 'subtle', radius: undefined },
)

const SURFACES = {
  subtle: 'bg-stone-950/40',
  panel: 'bg-stone-950/60',
  strong: 'bg-stone-950/80',
} as const
</script>

<template>
  <component :is="as" class="glass-card" :class="SURFACES[surface]" :style="radius ? { '--glass-radius': radius } : undefined">
    <slot />
  </component>
</template>