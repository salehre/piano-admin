<script setup lang="ts">
import type { SeriesPoint } from '~/repositories/analytics'

// نمودار بازدیدها (ستون‌ها) و بازدیدکننده‌ها (خط). با رفتن روی هر ستون، عددهای همون نقطه بالای نمودار می‌آد.
const props = defineProps<{ points: SeriesPoint[]; unit: 'hour' | 'day'; pageviewsLabel: string; visitorsLabel: string }>()

const { num } = useAdminT()
const { locale } = useI18n()

const W = 600
const H = 200
const PAD_TOP = 8

const hover = ref<number | null>(null)

const max = computed(() => Math.max(1, ...props.points.map((p) => Math.max(p.pageviews, p.visitors))))
const step = computed(() => W / Math.max(1, props.points.length))
const barWidth = computed(() => Math.max(1, step.value * 0.7))
const y = (v: number) => H - (v / max.value) * (H - PAD_TOP)

const bars = computed(() =>
  props.points.map((p, i) => ({
    x: i * step.value + (step.value - barWidth.value) / 2,
    y: y(p.pageviews),
    h: H - y(p.pageviews),
  })),
)
const line = computed(() =>
  props.points.map((p, i) => `${i === 0 ? 'M' : 'L'}${(i * step.value + step.value / 2).toFixed(1)} ${y(p.visitors).toFixed(1)}`).join(' '),
)
const grid = computed(() => [0.25, 0.5, 0.75, 1].map((f) => ({ y: y(max.value * f), label: num(Math.round(max.value * f)) })))

// «2026-12-10 14:00:00» → Date با همون ارقام (بدون تبدیل منطقه‌ی زمانی)
function parse(t: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}))?/.exec(t)
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] ?? 0)) : null
}
const intlLocale = computed(() => (locale.value === 'fa' ? 'fa-IR-u-ca-persian' : locale.value))
function label(t: string, long = false): string {
  const d = parse(t)
  if (!d) return t
  const opts: Intl.DateTimeFormatOptions =
    props.unit === 'hour'
      ? { hour: '2-digit', minute: '2-digit', ...(long ? { month: 'short', day: 'numeric' } : {}) }
      : { month: 'short', day: 'numeric' }
  return new Intl.DateTimeFormat(intlLocale.value, opts).format(d)
}

const ticks = computed(() => {
  const n = props.points.length
  if (!n) return []
  const idx = Array.from(new Set([0, Math.floor(n / 4), Math.floor(n / 2), Math.floor((3 * n) / 4), n - 1]))
  return idx.map((i) => ({ i, text: label(props.points[i]!.t) }))
})

const shown = computed(() => (hover.value === null ? null : props.points[hover.value]))
</script>

<template>
  <div>
    <div class="mb-3 flex min-h-6 flex-wrap items-center justify-between gap-3 text-xs text-stone-300">
      <div class="flex items-center gap-4">
        <span class="flex items-center gap-1.5"><span class="size-2.5 rounded-sm bg-primary-400/60" aria-hidden="true" />{{ pageviewsLabel }}</span>
        <span class="flex items-center gap-1.5"><span class="h-0.5 w-3 rounded bg-key-active" aria-hidden="true" />{{ visitorsLabel }}</span>
      </div>
      <p v-if="shown" class="tabular-nums text-stone-100">
        {{ label(shown.t, true) }} · {{ pageviewsLabel }}: {{ num(shown.pageviews) }} · {{ visitorsLabel }}: {{ num(shown.visitors) }}
      </p>
    </div>

    <div class="relative" dir="ltr">
      <svg :viewBox="`0 0 ${W} ${H}`" class="block h-52 w-full" preserveAspectRatio="none" role="img" :aria-label="`${pageviewsLabel} / ${visitorsLabel}`">
        <line v-for="g in grid" :key="g.y" x1="0" :x2="W" :y1="g.y" :y2="g.y" stroke="currentColor" class="text-stone-700/40" stroke-width="1" vector-effect="non-scaling-stroke" />
        <rect
          v-for="(b, i) in bars"
          :key="i"
          :x="b.x"
          :y="b.y"
          :width="barWidth"
          :height="b.h"
          rx="1"
          class="transition-opacity"
          :class="hover === i ? 'fill-primary-400' : 'fill-primary-400/50'"
        />
        <path :d="line" fill="none" stroke="currentColor" class="text-key-active" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
        <rect
          v-for="(_, i) in points"
          :key="`h${i}`"
          :x="i * step"
          y="0"
          :width="step"
          :height="H"
          fill="transparent"
          @mouseenter="hover = i"
          @mouseleave="hover = null"
        />
      </svg>
      <span class="pointer-events-none absolute start-1 top-0 text-[10px] tabular-nums text-stone-500">{{ num(max) }}</span>
    </div>

    <div class="relative mt-1 h-4 text-[10px] text-stone-400" dir="ltr" aria-hidden="true">
      <span v-for="t in ticks" :key="t.i" class="absolute -translate-x-1/2 whitespace-nowrap" :style="{ left: `${((t.i + 0.5) / points.length) * 100}%` }">{{ t.text }}</span>
    </div>
  </div>
</template>
