// دسترسی به API تنظیمات پلن (/api/admin/settings/plan، فقط ادمین)
export interface PlanSettings {
  /** روزهای دوره‌ی آزمایشی */
  trialDays: number
  /** سقف ضبط‌های ذخیره‌شده‌ی کاربر رایگان */
  recordingsFree: number
  /** سقف ضبط‌های ذخیره‌شده‌ی کاربر پریمیوم */
  recordingsPremium: number
}

export interface PlanSettingsResponse {
  settings: PlanSettings
  /** مقدارهای پیش‌فرض (قبل از هر تغییری از پنل) */
  defaults: PlanSettings
  limits: {
    trialDays: { min: number; max: number }
    recordings: { min: number; max: number }
  }
}

export interface PlanSettingsBody extends Record<string, unknown>, PlanSettings {}

export function usePlanSettingsRepository() {
  const api = useAdminApi()
  return {
    get: () => api.get<PlanSettingsResponse>('/settings/plan'),
    update: (body: PlanSettingsBody) => api.put<PlanSettingsResponse>('/settings/plan', body),
  }
}
