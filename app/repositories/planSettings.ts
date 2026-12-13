// دسترسی به API تنظیمات پلن (/api/admin/settings/plan، فقط ادمین)
/** ویژگی‌های بازِ پلن رایگان؛ پریمیوم همیشه همه‌چیز رو باز داره */
export interface PlanFreeFeatures {
  /** تعداد درس‌های بازِ مسیر یادگیری (از اولین درس) */
  lessons: number
  /** شناسه‌ی حالت‌های تمرین گوش که باز هستن (interval, chord, scale, note, progression) */
  earModes: string[]
  /** شناسه‌ی سازهای بازِ (grand همیشه هست) */
  instruments: string[]
  reverb: boolean
  transpose: boolean
}

export interface PlanSettings {
  /** روزهای دوره‌ی آزمایشی */
  trialDays: number
  /** سقف ضبط‌های ذخیره‌شده‌ی کاربر رایگان */
  recordingsFree: number
  /** سقف ضبط‌های ذخیره‌شده‌ی کاربر پریمیوم */
  recordingsPremium: number
  /** ویژگی‌های بازِ پلن رایگان */
  free: PlanFreeFeatures
}

export interface PlanSettingsResponse {
  settings: PlanSettings
  /** مقدارهای پیش‌فرض (قبل از هر تغییری از پنل) */
  defaults: PlanSettings
  limits: {
    trialDays: { min: number; max: number }
    recordings: { min: number; max: number }
    freeLessons: { min: number; max: number }
    /** همه‌ی حالت‌های گوش و سازهایی که می‌شه باز گذاشت */
    earModes: string[]
    instruments: string[]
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
