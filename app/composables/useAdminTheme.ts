export const THEMES = ['navy', 'dark', 'wine', 'light'] as const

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