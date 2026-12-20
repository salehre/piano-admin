// دسترسی به API اعداد تمرین و بازی‌وارسازی (/api/admin/settings/gameplay). فقط ادمین.
export interface GameplayBound {
  type: 'int' | 'float'
  min: number
  max: number
}

export interface GameplayResponse {
  /** مقدار فعلی به شکل تو در تو (hitWindows.perfect، xp.perMinute، ...) */
  settings: Record<string, unknown>
  defaults: Record<string, unknown>
  /** بازه‌ی مجاز هر فیلد با کلید نقطه‌ای مثل hitWindows.perfect */
  spec: Record<string, GameplayBound>
}

export function useGameplayRepository() {
  const api = useAdminApi()
  return {
    get: () => api.get<GameplayResponse>('/settings/gameplay'),
    update: (body: Record<string, unknown>) => api.put<GameplayResponse>('/settings/gameplay', body),
  }
}
