import type { MessageRef } from '~/utils/apiClient'

/** ابزارهای مشترک i18n، فرمت عدد و تاریخ و ترجمه‌ی خطای API */
export function useAdminT() {
  const { locale, t, te, n, d: formatDate } = useI18n()
  const lang = computed(() => locale.value)

  function at(key: string, params?: Record<string, string | number>): string {
    return params ? t(key, params) : t(key)
  }

  /**
   * متن خطا از روی پاسخ API. ترتیب:
   *  ۱) کلید خطای بک‌اند (admin.errors.*، auth.* و ...) به زبان فعلی
   *  ۲) اگه فقط انگلیسیش موجود بود، همون (بهتر از پیام عمومی) + هشدار توی کنسول در حالت dev
   *  ۳) پیام مناسب وضعیت HTTP (۴۰۱، ۴۰۳، ۴۰۴، ۴۱۳، ۴۱۹، ۴۲۹، ۵xx) برای پاسخ‌هایی که کلید ندارن (مثل خطای خود لاراول)
   *  ۴) پیام عمومی
   */
  function errorText(res: { status: number; networkError: boolean; error: MessageRef | null }): string {
    if (res.networkError) return at('errors.network')

    const key = res.error?.key
    if (key) {
      const params = Object.fromEntries(
        Object.entries(res.error?.params ?? {}).filter((entry): entry is [string, string | number] =>
          typeof entry[1] === 'string' || typeof entry[1] === 'number',
        ),
      )
      if (te(key)) return at(key, params)
      if (import.meta.dev) console.warn(`[i18n] ترجمه‌ی خطای API توی زبان «${locale.value}» پیدا نشد: ${key}`)
      if (te(key, 'en')) return t(key, params, { locale: 'en' })
    }

    if (res.status === 401) return at('admin.errors.unauthenticated')
    if (res.status === 403) return at('admin.errors.forbidden')
    if (res.status === 404) return at('errors.notFound')
    if (res.status === 413) return at('errors.tooLarge')
    if (res.status === 419) return at('errors.sessionExpired')
    if (res.status === 429) return at('errors.tooMany')
    if (res.status >= 500) return at('errors.server')
    return at('errors.generic')
  }

  const num = (value: number) => n(value)

  /** شناسه‌ی ردیف (بدون جداکننده‌ی هزارگان) به رقم‌های زبان فعلی */
  const rowId = (value: number) => new Intl.NumberFormat(locale.value, { useGrouping: false }).format(value)

  /** تاریخ و ساعت کوتاه؛ برای fa تقویم شمسی */
  function dateTime(iso: string): string {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return ''
    return formatDate(date, 'short')
  }

  /** فقط تاریخ (بدون ساعت) از رشته‌ی YYYY-MM-DD؛ برای fa تقویم شمسی */
  function date(value: string): string {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
    const parsed = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value)
    if (Number.isNaN(parsed.getTime())) return ''
    return formatDate(parsed, 'long')
  }

  return { lang, at, num, rowId, errorText, dateTime, date }
}