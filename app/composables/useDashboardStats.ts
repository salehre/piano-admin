import type { DashboardStats } from '~/repositories/stats'
import { useStatsRepository } from '~/repositories/stats'
import { DASHBOARD_CARDS } from '~/utils/dashboardCards'

/** بارگذاری آمار داشبورد و تبدیلش به کارت‌های آماده‌ی نمایش */
export function useDashboardStats() {
  const { at, num, errorText } = useAdminT()
  const repo = useStatsRepository()
  const auth = useAdminAuth()

  const stats = ref<DashboardStats | null>(null)
  const loading = ref(true)
  const error = ref('')

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.get()
    if (res.ok && res.data) stats.value = res.data
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
    loading.value = false
  }

  const cards = computed(() => {
    const s = stats.value
    if (!s) return []
    return DASHBOARD_CARDS.map((def) => ({
      key: def.key,
      label: at(def.label),
      value: num(def.value(s)),
      hint: def.hint ? at(def.hint.key, { count: num(def.hint.count(s)) }) : undefined,
      icon: def.icon,
    }))
  })

  return { stats, cards, loading, error, load }
}