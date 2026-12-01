<script setup lang="ts">
// لوگوی پرتوی خورشیدی سایت (همون Header سایت)؛ رنگش از text-* والد میاد
const rays = [
  'M22.5 16.0L30.0 16.0', 'M21.6 19.2L25.5 21.5', 'M19.2 21.6L23.0 28.1',
  'M16.0 22.5L16.0 27.0', 'M12.8 21.6L9.0 28.1', 'M10.4 19.2L6.5 21.5',
  'M9.5 16.0L2.0 16.0', 'M10.4 12.8L6.5 10.5', 'M12.7 10.4L9.0 3.9',
  'M16.0 9.5L16.0 5.0', 'M19.2 10.4L23.0 3.9', 'M21.6 12.7L25.5 10.5',
]
</script>

<template>
  <svg class="brand-mark" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
    <path v-for="(d, i) in rays" :key="i" :d="d" class="ray" :style="{ animationDelay: `${i * 110}ms` }" />
  </svg>
</template>

<style scoped>
.ray { opacity: 0.45; animation: rayPulse 3.2s ease-in-out infinite; }
@keyframes rayPulse { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
.brand-mark { filter: drop-shadow(0 0 6px color-mix(in srgb, currentColor 35%, transparent)); }

@media (prefers-reduced-motion: reduce) {
  .ray { animation: none; }
}
</style>