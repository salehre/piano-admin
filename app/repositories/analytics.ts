// دسترسی به API آمار بازدید (/api/admin/analytics*) که از Umami می‌خونه. فقط ادمین.
import type { SecretState } from '~/repositories/gateways'

export type AnalyticsRange = '24h' | '7d' | '30d' | '90d'
export type UmamiMode = 'selfhosted' | 'cloud'

export interface StatPair {
  value: number
  /** مقدار بازه‌ی قبلی؛ null یعنی Umami نداده */
  prev: number | null
}

export interface TopItem {
  name: string
  count: number
}

export interface SeriesPoint {
  /** زمان نقطه به وقت سرور، مثل «2026-12-10 14:00:00» */
  t: string
  pageviews: number
  visitors: number
}

export type TopKey = 'pages' | 'referrers' | 'countries' | 'browsers' | 'os' | 'devices'

export interface AnalyticsOverview {
  range: AnalyticsRange
  unit: 'hour' | 'day'
  stats: {
    pageviews: StatPair
    visitors: StatPair
    visits: StatPair
    /** درصد */
    bounceRate: StatPair
    /** ثانیه */
    avgTime: StatPair
  }
  series: SeriesPoint[]
  top: Record<TopKey, TopItem[]>
  /** بازدیدکننده‌های آنلاین همین الان؛ null یعنی این نسخه‌ی Umami نمی‌ده */
  active: number | null
  fetchedAt: string
}

export interface AnalyticsSettingsResponse {
  settings: {
    mode: UmamiMode
    baseUrl: string
    websiteId: string
    username: string
    password: SecretState
    apiKey: SecretState
  }
  configured: boolean
}

export interface AnalyticsSettingsBody extends Record<string, unknown> {
  mode: UmamiMode
  baseUrl: string
  websiteId: string
  username: string
  /** فقط وقتی فرستاده بشه که عوض شده؛ نبودنش یعنی همون قبلی */
  password?: string
  apiKey?: string
}

export function useAnalyticsRepository() {
  const api = useAdminApi()
  return {
    overview: (range: AnalyticsRange) => api.get<AnalyticsOverview>(`/analytics?range=${range}`),
    getSettings: () => api.get<AnalyticsSettingsResponse>('/analytics/settings'),
    updateSettings: (body: AnalyticsSettingsBody) => api.put<AnalyticsSettingsResponse>('/analytics/settings', body),
    test: () => api.post<{ ok: true }>('/analytics/test'),
  }
}
