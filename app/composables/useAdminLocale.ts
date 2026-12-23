export type AdminLang = 'fa' | 'en' | 'ar' | 'tr'

/** زبان و کوکی فعال توسط ماژول Nuxt i18n مدیریت می‌شود. */
export function useAdminLocale() {
  const { locale, setLocale } = useI18n()
  const lang = computed<AdminLang>(() => locale.value as AdminLang)
  const dir = computed(() => (lang.value === 'fa' || lang.value === 'ar' ? 'rtl' : 'ltr'))

  async function setLang(next: AdminLang) {
    await setLocale(next)
  }

  return { lang, dir, setLang }
}
