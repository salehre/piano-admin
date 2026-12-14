// دسترسی به API دسته‌بندی‌ها و برچسب‌های بلاگ (/api/admin/blog-terms/{kind}). فقط ادمین.
import type { BlogLocale } from '~/repositories/blog'

/** دسته‌بندی: هر مقاله یکی. برچسب: هر مقاله تا ۸ تا */
export type BlogTermKind = 'category' | 'tag'
export type BlogTermNames = Partial<Record<BlogLocale, string>>

export interface BlogTermRow {
  id: number
  kind: BlogTermKind
  /** اسلاگ (حروف کوچک انگلیسی، رقم و -)؛ دسته‌بندی حداکثر ۲۰ و برچسب ۴۰ نویسه */
  slug: string
  sortOrder: number
  /** نام به هر زبانی که نوشته شده */
  names: BlogTermNames
  postCount: number
}

export interface BlogTermLimits {
  slug: number
  name: number
  order: number
}

export interface BlogTermSaveBody extends Record<string, unknown> {
  slug: string
  sortOrder: number
  names: BlogTermNames
}

/** نام نمایشی به زبان پنل؛ اگه نبود، به ترتیب انگلیسی، فارسی، عربی، ترکی و در نهایت خود اسلاگ */
export function termLabel(names: BlogTermNames, lang: string, slug: string): string {
  for (const code of [lang, 'en', 'fa', 'ar', 'tr'] as const) {
    const name = names[code as BlogLocale]
    if (name) return name
  }
  return slug
}

export function useBlogTermsRepository() {
  const api = useAdminApi()
  return {
    list: (kind: BlogTermKind) => api.get<{ data: BlogTermRow[]; limits: BlogTermLimits }>(`/blog-terms/${kind}`),
    create: (kind: BlogTermKind, body: BlogTermSaveBody) => api.post<{ item: BlogTermRow }>(`/blog-terms/${kind}`, body),
    update: (kind: BlogTermKind, id: number, body: BlogTermSaveBody) => api.put<{ item: BlogTermRow }>(`/blog-terms/${kind}/${id}`, body),
    remove: (kind: BlogTermKind, id: number) => api.delete<null>(`/blog-terms/${kind}/${id}`),
  }
}
