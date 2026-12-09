export const THEMES = ['navy', 'dark', 'wine', 'light'] as const

/** پیش‌نمایش رنگ هر تم (برای کلید انتخاب تم توی هدر و صفحه‌ی تنظیمات) */
export const THEME_SWATCH: Record<(typeof THEMES)[number], string> = {
  navy: 'linear-gradient(135deg, #5b8fe0, #0f1a2e)',
  dark: 'linear-gradient(135deg, #e2752f, #2a160c)',
  wine: 'linear-gradient(135deg, #e0506f, #2a0a14)',
  light: 'linear-gradient(135deg, #ffffff, #e9d6b3)',
}

export type AdminTheme = (typeof THEMES)[number]

const isTheme = (v: unknown): v is AdminTheme => (THEMES as readonly unknown[]).includes(v)

/** تم پنل؛ هم‌نام و هم‌ساختار با useTheme سایت (کوکی piano-theme) */
export function useAdminTheme() {
  const cookie = useCookie<AdminTheme>('piano-theme', {
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
    default: () => 'dark',
  })

  const theme = useState<AdminTheme>('admin:theme', () => (isTheme(cookie.value) ? cookie.value : 'dark'))

  function setTheme(next: AdminTheme) {
    if (!isTheme(next)) return
    theme.value = next
    cookie.value = next
  }

  return { theme, setTheme }
}