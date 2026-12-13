// دسترسی به API مدیریت محتوای سایت: اطلاعات تماس و شبکه‌های اجتماعی (/api/admin/settings/site)
// و متن صفحه‌های قوانین، حریم خصوصی و درباره‌ی ما (/api/admin/site-pages/{page}). فقط ادمین.
import type { BlogLocale } from '~/repositories/blog'

// ---------- اطلاعات تماس ----------
/** همون ترتیبی که توی فوتر سایت نشون داده می‌شن */
export const SOCIAL_IDS = ['telegram', 'instagram', 'github', 'reddit', 'x', 'youtube', 'linkedin'] as const
export type SocialId = (typeof SOCIAL_IDS)[number]

export interface SiteSettings {
  /** خالی = توی سایت نشون داده نمی‌شه */
  email: string
  phone: string
  mapLat: number
  mapLng: number
  /** آدرس کامل https؛ خالی = توی فوتر نشون داده نمی‌شه */
  socials: Record<SocialId, string>
}

export interface SiteSettingsResponse {
  settings: SiteSettings
  limits: { socials: SocialId[]; email: number; url: number }
}

export interface SiteSettingsBody extends Record<string, unknown> {
  email: string
  phone: string
  mapLat: number
  mapLng: number
  socials: Record<SocialId, string>
}

// ---------- متن صفحه‌ها ----------
export type PageKey = 'terms' | 'privacy' | 'about'
export const PAGE_KEYS: readonly PageKey[] = ['terms', 'privacy', 'about']
/** صفحه‌هایی که بخش‌های متغیر و تاریخ «آخرین به‌روزرسانی» دارن */
export const LEGAL_PAGES: readonly PageKey[] = ['terms', 'privacy']

export const ABOUT_FEATURES = ['piano', 'learn', 'practice', 'yours'] as const
export const ABOUT_VALUES = ['simple', 'privacy', 'better'] as const
export type AboutFeatureId = (typeof ABOUT_FEATURES)[number]
export type AboutValueId = (typeof ABOUT_VALUES)[number]

export const isPageKey = (value: string): value is PageKey => (PAGE_KEYS as readonly string[]).includes(value)
export const isLegalPage = (page: PageKey) => LEGAL_PAGES.includes(page)

export interface LegalSection {
  title: string
  text: string
  /** آیتم‌های لیست زیر متن (می‌تونه خالی باشه) */
  items: string[]
}

export interface LegalContent {
  title: string
  intro: string
  sections: LegalSection[]
}

export interface AboutItem {
  title: string
  text: string
}

export interface AboutContent {
  title: string
  subtitle: string
  story: { title: string; p1: string; p2: string }
  features: { title: string; items: Record<AboutFeatureId, AboutItem> }
  values: { title: string; items: Record<AboutValueId, AboutItem> }
  creator: AboutItem
  cta: AboutItem
}

export interface SitePageResponse<T> {
  page: PageKey
  /** YYYY-MM-DD؛ فقط صفحه‌های حقوقی (برای «درباره‌ی ما» null) */
  updatedAt: string | null
  /** زبانی که اینجا نیست یعنی سایت متن پیش‌فرض خودش رو نشون می‌ده */
  locales: Partial<Record<BlogLocale, T>>
  limits: { title: number; intro: number; sectionText: number; item: number; sections: number; items: number; aboutText: number }
}

export interface SitePageBody extends Record<string, unknown> {
  updatedAt?: string
  locales: Partial<Record<BlogLocale, LegalContent | AboutContent>>
}

export function useSiteRepository() {
  const api = useAdminApi()
  return {
    getSettings: () => api.get<SiteSettingsResponse>('/settings/site'),
    updateSettings: (body: SiteSettingsBody) => api.put<SiteSettingsResponse>('/settings/site', body),
    getPage: <T extends LegalContent | AboutContent>(page: PageKey) => api.get<SitePageResponse<T>>(`/site-pages/${page}`),
    updatePage: <T extends LegalContent | AboutContent>(page: PageKey, body: SitePageBody) => api.put<SitePageResponse<T>>(`/site-pages/${page}`, body),
  }
}
