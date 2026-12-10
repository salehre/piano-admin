<script setup lang="ts">
import type { TopKey } from '~/repositories/analytics'
import { ANALYTICS_RANGES } from '~/composables/useAnalytics'

const { at, num, dateTime } = useAdminT()
const { locale } = useI18n()
const { isAdmin } = useAdminPermissions()
const NuxtLink = resolveComponent('NuxtLink')
const { range, data, loading, error, notConfigured, load } = useAnalytics()

useHead({ title: () => at('analytics.title') })
// پشتیبان این صفحه رو نمی‌بینه (سرور هم ردش می‌کنه)؛ درخواستی هم نمی‌زنیم
onMounted(() => {
  if (isAdmin.value) void load()
})

const rangeOptions = computed(() => ANALYTICS_RANGES.map((value) => ({ value, label: at(`analytics.ranges.${value}`) })))

function duration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0 ? at('analytics.duration.ms', { m: num(m), s: num(s) }) : at('analytics.duration.s', { s: num(s) })
}

const TOPS: { key: TopKey; ltr?: boolean }[] = [
  { key: 'pages', ltr: true },
  { key: 'referrers', ltr: true },
  { key: 'countries' },
  { key: 'browsers' },
  { key: 'devices' },
  { key: 'os' },
]

const regionNames = computed(() => {
  try {
    return new Intl.DisplayNames([locale.value], { type: 'region' })
  } catch {
    return null
  }
})

// اسم خام Umami → اسم نمایشی
function nameFor(key: TopKey, raw: string): string {
  if (raw === '(none)') return key === 'referrers' ? at('analytics.direct') : at('analytics.unknown')
  if (key === 'countries') {
    try {
      return regionNames.value?.of(raw.toUpperCase()) ?? raw
    } catch {
      return raw
    }
  }
  if (key === 'devices') {
    const k = `analytics.devices.${raw.toLowerCase()}`
    return at(k) === k ? raw : at(k)
  }
  return raw
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-stone-50">{{ at('analytics.title') }}</h1>
        <p class="mt-1 text-sm text-stone-400">{{ at('analytics.intro') }}</p>
      </div>
      <div v-if="isAdmin" class="flex flex-wrap items-center gap-3">
        <UiDropdown v-model="range" :options="rangeOptions" :label="at('analytics.range')" />
        <UiButton :disabled="loading" @click="load">{{ at('dashboard.refresh') }}</UiButton>
        <UiButton :as="NuxtLink" to="/analytics/settings">{{ at('analytics.settingsLink') }}</UiButton>
      </div>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <UiAlert v-else-if="notConfigured" variant="warning">
      <p>{{ at('analytics.notConfigured') }}</p>
      <UiButton :as="NuxtLink" to="/analytics/settings" variant="primary" size="sm" class="mt-3">{{ at('analytics.goSettings') }}</UiButton>
    </UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <div v-else-if="loading && !data" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div class="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div v-for="i in 5" :key="i" class="h-28 animate-pulse rounded-[20px] bg-stone-950/40" />
      </div>
      <div class="h-72 animate-pulse rounded-[20px] bg-stone-950/40" />
    </div>

    <template v-else-if="data">
      <div class="space-y-5" :class="loading && 'opacity-60'" :aria-busy="loading">
        <div class="flex flex-wrap items-center gap-3 text-xs text-stone-400">
          <UiBadge v-if="data.active !== null" :tone="data.active > 0 ? 'success' : 'neutral'">{{ at('analytics.active', { count: num(data.active) }) }}</UiBadge>
          <span>{{ at('analytics.updatedAt', { time: dateTime(data.fetchedAt) }) }}</span>
        </div>

        <div class="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <AnalyticsStatTile :label="at('analytics.stats.visitors')" :display="num(data.stats.visitors.value)" :stat="data.stats.visitors" />
          <AnalyticsStatTile :label="at('analytics.stats.pageviews')" :display="num(data.stats.pageviews.value)" :stat="data.stats.pageviews" />
          <AnalyticsStatTile :label="at('analytics.stats.visits')" :display="num(data.stats.visits.value)" :stat="data.stats.visits" />
          <AnalyticsStatTile :label="at('analytics.stats.bounceRate')" :display="`${num(data.stats.bounceRate.value)}٪`" :stat="data.stats.bounceRate" invert />
          <AnalyticsStatTile :label="at('analytics.stats.avgTime')" :display="duration(data.stats.avgTime.value)" :stat="data.stats.avgTime" />
        </div>

        <UiCard surface="panel" radius="1.25rem" class="p-4 sm:p-5">
          <h2 class="mb-3 text-base font-semibold text-stone-50">{{ at('analytics.traffic') }}</h2>
          <AnalyticsTrafficChart
            v-if="data.series.length"
            :points="data.series"
            :unit="data.unit"
            :pageviews-label="at('analytics.stats.pageviews')"
            :visitors-label="at('analytics.stats.visitors')"
          />
          <p v-else class="py-10 text-center text-sm text-stone-400">{{ at('analytics.empty') }}</p>
        </UiCard>

        <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <AnalyticsTopList
            v-for="t in TOPS"
            :key="t.key"
            :title="at(`analytics.top.${t.key}`)"
            :items="data.top[t.key]"
            :empty="at('analytics.empty')"
            :ltr="t.ltr"
            :name-of="(raw: string) => nameFor(t.key, raw)"
          />
        </div>
      </div>
    </template>
  </div>
</template>
