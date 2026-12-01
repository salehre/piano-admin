import type { AdminLang } from '~/utils/adminMessages'

/** زبان پنل (fa | en) توی کوکی admin-locale ذخیره می‌شه؛ پیش‌فرض فارسی */
export function useAdminLocale() {
  const cookie = useCookie<AdminLang>('admin-locale', { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax', default: () => 'fa' })
  const lang = computed<AdminLang>(() => (cookie.value === 'en' ? 'en' : 'fa'))
  const dir = computed(() => (lang.value === 'fa' ? 'rtl' : 'ltr'))

  function setLang(next: AdminLang) {
    cookie.value = next
  }

  return { lang, dir, setLang }
}
