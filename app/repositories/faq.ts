// دسترسی به API مدیریت سؤال‌های متداول (/api/admin/faq-items)
import type { BlogLocale } from '~/repositories/blog'

export interface FaqRow {
  id: number
  /** ترتیب نمایش توی سایت (۱ = اول) */
  sortOrder: number
  /** false = پنهان؛ توی سایت نشون داده نمی‌شه */
  isPublished: boolean
  /** متن سؤال اولین زبان موجود (fa، en، ar، tr) */
  question: string
  /** زبان‌هایی که ترجمه دارن */
  locales: BlogLocale[]
}

export interface FaqTranslation {
  question: string
  answer: string
}

export type FaqTranslations = Partial<Record<BlogLocale, FaqTranslation>>

export interface FaqDetail extends FaqRow {
  translations: FaqTranslations
}

export interface FaqSaveBody extends Record<string, unknown> {
  isPublished: boolean
  translations: FaqTranslations
}

export function useFaqRepository() {
  const api = useAdminApi()
  return {
    list: () => api.get<{ data: FaqRow[] }>('/faq-items'),
    get: (id: string | number) => api.get<{ item: FaqDetail }>(`/faq-items/${id}`),
    create: (body: FaqSaveBody) => api.post<{ item: FaqDetail }>('/faq-items', body),
    update: (id: string | number, body: FaqSaveBody) => api.put<{ item: FaqDetail }>(`/faq-items/${id}`, body),
    remove: (id: string | number) => api.delete<null>(`/faq-items/${id}`),
    /** ترتیب جدید: لیست همه‌ی شناسه‌ها به ترتیب دلخواه */
    reorder: (ids: number[]) => api.put<null>('/faq-items/order', { ids }),
  }
}