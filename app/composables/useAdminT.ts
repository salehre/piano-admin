import { ADMIN_MESSAGES, type AdminMessageKey } from '~/utils/adminMessages'
import type { MessageRef } from '~/utils/apiClient'

/** ترجمه‌ی پنل (fa/en)، به‌همراه فرمت عدد و تاریخ و ترجمه‌ی خطای API */
export function useAdminT() {
  const { lang } = useAdminLocale()
  const intlLocale = computed(() => (lang.value === 'fa' ? 'fa-IR' : 'en-US'))

  function at(key: AdminMessageKey, params?: Record<string, string | number>): string {
    const text = ADMIN_MESSAGES[lang.value][key] ?? ADMIN_MESSAGES.en[key] ?? key
    if (!params) return text
    return text.replace(/\{(\w+)\}/g, (_m, name: string) => String(params[name] ?? ''))
  }

  /** متن خطا از روی پاسخ API؛ کلید ناشناخته → پیام عمومی */
  function errorText(res: { status: number; networkError: boolean; error: MessageRef | null }): string {
    if (res.networkError) return at('errors.network')
    if (res.status === 429) return at('errors.tooMany')
    const key = res.error?.key
    if (key && key in ADMIN_MESSAGES.en) return at(key as AdminMessageKey)
    return at('errors.generic')
  }

  const num = (value: number) => new Intl.NumberFormat(intlLocale.value).format(value)

  /** تاریخ و ساعت کوتاه؛ برای fa تقویم شمسی */
  function dateTime(iso: string): string {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return ''
    return new Intl.DateTimeFormat(intlLocale.value, { dateStyle: 'medium', timeStyle: 'short' }).format(d)
  }

  return { lang, at, num, errorText, dateTime }
}
