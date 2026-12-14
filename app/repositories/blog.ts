// دسترسی به API مدیریت بلاگ (/api/admin/blog-posts) + نوع‌های مشترک بلاگ
import type { BlogBlock } from '~/utils/blogContent'
import type { ListMeta } from '~/repositories/users'

export type BlogLocale = 'fa' | 'en' | 'ar' | 'tr'
export type BlogStatus = 'draft' | 'scheduled' | 'published'

/** زبان‌های محتوای سایت با نام بومی خودشون و جهت متن */
export const BLOG_LOCALES: readonly { code: BlogLocale; name: string; dir: 'rtl' | 'ltr' }[] = [
  { code: 'fa', name: 'فارسی', dir: 'rtl' },
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'ar', name: 'العربية', dir: 'rtl' },
  { code: 'tr', name: 'Türkçe', dir: 'ltr' },
]

export interface BlogRow {
  id: number
  slug: string
  /** اسلاگ دسته‌بندی (از «دسته‌بندی‌ها» توی پنل) */
  tag: string
  /** اسلاگ برچسب‌های مقاله */
  tags: string[]
  /** زیر مقاله نظر گذاشته بشه؟ */
  commentsEnabled: boolean
  /** اگه '/' داشته باشه عکس استاتیک سایته؛ وگرنه نام فایل آپلودشده. null = بدون عکس */
  image: string | null
  readMinutes: number
  publishedAt: string | null
  status: BlogStatus
  /** زبان‌هایی که ترجمه دارن */
  locales: BlogLocale[]
  /** عنوان اولین زبان موجود (fa، en، ar، tr) */
  title: string
  updatedAt: string
}

export interface BlogTranslation {
  title: string
  excerpt: string
  content: BlogBlock[]
}

export type BlogTranslations = Partial<Record<BlogLocale, BlogTranslation>>

export interface BlogDetail extends BlogRow {
  translations: BlogTranslations
}

export interface BlogSaveBody extends Record<string, unknown> {
  slug: string
  tag: string
  tags: string[]
  commentsEnabled: boolean
  readMinutes: number
  status: 'draft' | 'published'
  publishedAt: string | null
  translations: BlogTranslations
}

export interface BlogListQuery {
  q?: string
  status?: string
  page?: number
}

function toQueryString(query: BlogListQuery): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export function useBlogRepository() {
  const api = useAdminApi()
  return {
    list: (query: BlogListQuery) => api.get<{ data: BlogRow[]; meta: ListMeta }>(`/blog-posts${toQueryString(query)}`),
    get: (id: string | number) => api.get<{ post: BlogDetail }>(`/blog-posts/${id}`),
    create: (body: BlogSaveBody) => api.post<{ post: BlogDetail }>('/blog-posts', body),
    update: (id: string | number, body: BlogSaveBody) => api.put<{ post: BlogDetail }>(`/blog-posts/${id}`, body),
    remove: (id: string | number) => api.delete<null>(`/blog-posts/${id}`),
    uploadImage: (id: string | number, file: File) => {
      const form = new FormData()
      form.append('image', file)
      return api.raw<{ post: BlogDetail }>('POST', `/api/admin/blog-posts/${id}/image`, form)
    },
    removeImage: (id: string | number) => api.delete<{ post: BlogDetail }>(`/blog-posts/${id}/image`),
  }
}

/** آدرس نمایش عکس مقاله: آپلودی از API بک‌اند، استاتیک از پوشه‌ی uploads سایت */
export function useBlogImageUrl() {
  const config = useRuntimeConfig().public
  const apiBase = String(config.apiBase).replace(/\/+$/, '')
  const siteUrl = String(config.siteUrl).replace(/\/+$/, '')
  return (image: string | null): string | null => {
    if (!image) return null
    return image.includes('/') ? `${siteUrl}/uploads/${image}` : `${apiBase}/api/blog/images/${image}`
  }
}