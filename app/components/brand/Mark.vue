<script setup lang="ts">
// لوگوی پنل ادمین: همون کلیدهای پیانوی سایت اصلی + نشان چرخ‌دنده‌ی نارنجی (فرقِ پنل ادمین با سایت).
// همون آیکون PWA (public/favicon.svg) هست. اندازه و گوشه‌ی گرد از کلاس والد میاد.
const uid = useId()
const teeth = Array.from({ length: 8 }, (_, i) => i * 45)
</script>

<template>
  <svg viewBox="0 0 512 512" class="brand-mark" aria-hidden="true">
    <defs>
      <linearGradient :id="`${uid}-cream`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FAF0D9" />
        <stop offset="1" stop-color="#EBD5A8" />
      </linearGradient>
      <linearGradient :id="`${uid}-ember`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f08a45" />
        <stop offset="1" stop-color="#d4601f" />
      </linearGradient>
    </defs>
    <rect width="512" height="512" rx="96" fill="#170701" />
    <g transform="translate(-8 -24)">
      <g :fill="`url(#${uid}-cream)`">
        <rect x="96" y="140" width="64" height="232" rx="12" />
        <rect x="168" y="140" width="64" height="232" rx="12" />
        <rect x="240" y="140" width="64" height="232" rx="12" />
        <rect x="312" y="140" width="64" height="232" rx="12" />
      </g>
      <g fill="#170701">
        <rect x="144" y="140" width="40" height="140" rx="8" />
        <rect x="216" y="140" width="40" height="140" rx="8" />
        <rect x="288" y="140" width="40" height="140" rx="8" />
      </g>
    </g>
    <g transform="translate(376 372)">
      <circle r="92" fill="#170701" />
      <circle r="78" :fill="`url(#${uid}-ember)`" />
      <g fill="#170701">
        <rect v-for="a in teeth" :key="a" x="-9" y="-50" width="18" height="24" rx="4" :transform="`rotate(${a})`" />
        <circle r="38" />
      </g>
      <circle r="15" fill="#f08a45" />
    </g>
  </svg>
</template>
