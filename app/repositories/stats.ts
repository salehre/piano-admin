// دسترسی به API آمار. هر بخش جدید یه فایل مثل این توی repositories/ داره؛
// فقط مسیرها و نوع داده‌ی اون بخش این‌جاست، نه منطق UI.
export interface DashboardStats {
  users: { total: number; new7d: number; staff: number }
  premiumActive: number
  contactMessages: number
  /** پیام‌های تماس خوانده‌نشده */
  contactUnread: number
  club: { total: number; confirmed: number }
  generatedAt: string
}

export function useStatsRepository() {
  const api = useAdminApi()
  return {
    get: () => api.get<DashboardStats>('/stats'),
  }
}