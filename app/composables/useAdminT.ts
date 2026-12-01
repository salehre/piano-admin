import type { MessageRef } from '~/utils/apiClient'

/** ابزارهای مشترک i18n، فرمت عدد و تاریخ و ترجمه‌ی خطای API */
export function useAdminT() {
  const { locale, t, te, n, d: formatDate } = useI18n()
  const lang = computed(() => locale.value)

  function at(key: string, params?: Record<string, string | number>): string {
    return params ? t(key, params) : t(key)
  }

  /** متن خطا از روی پاسخ API؛ کلید ناشناخته → پیام عمومی */
  function errorText(res: { status: number; networkError: boolean; error: MessageRef | null }): string {
    if (res.networkError) return at('errors.network')
    if (res.status === 429) return at('errors.tooMany')
    const key = res.error?.key
    if (key && te(key)) {
      const params = Object.fromEntries(
        Object.entries(res.error?.params ?? {}).filter((entry): entry is [string, string | number] =>
          typeof entry[1] === 'string' || typeof entry[1] === 'number',
        ),
      )
      return at(key, params)
    }
    return at('errors.generic')
  }

  const num = (value: number) => n(value)

  /** تاریخ و ساعت کوتاه؛ برای fa تقویم شمسی */
  function dateTime(iso: string): string {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return ''
    return formatDate(date, 'short')
  }

  return { lang, at, num, errorText, dateTime }
}
