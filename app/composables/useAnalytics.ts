import type { AnalyticsOverview, AnalyticsRange } from '~/repositories/analytics'
import { useAnalyticsRepository } from '~/repositories/analytics'

export const ANALYTICS_RANGES: readonly AnalyticsRange[] = ['24h', '7d', '30d', '90d']

/**
 * صفحه‌ی آمار بازدید: گزارش Umami برای بازه‌ی انتخاب‌شده.
 * notConfigured یعنی هنوز اتصال Umami تنظیم نشده (به‌جای خطا، راهنمای رفتن به تنظیمات نشون داده می‌شه).
 */
export function useAnalytics() {
  const { errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useAnalyticsRepository()

  const range = useState<AnalyticsRange>('admin:analytics-range', () => '7d')
  const data = ref<AnalyticsOverview | null>(null)
  const loading = ref(true)
  const error = ref('')
  const notConfigured = ref(false)
  let token = 0

  async function load() {
    const mine = ++token
    loading.value = true
    error.value = ''
    notConfigured.value = false
    const res = await repo.overview(range.value)
    if (mine !== token) return // بازه عوض شده؛ جواب قدیمی رو دور بریز
    loading.value = false
    if (res.ok && res.data) {
      data.value = res.data
    } else if (res.error?.key === 'admin.errors.analytics.notConfigured') {
      data.value = null
      notConfigured.value = true
    } else if (!auth.onUnauthorized(res.status)) {
      error.value = errorText(res)
    }
  }

  watch(range, load)

  return { range, data, loading, error, notConfigured, load }
}
