// دسترسی به API نظرهای بلاگ (/api/admin/blog-comments). فقط ادمین.
import type { ListMeta } from '~/repositories/users'

/** pending منتظر تأیید | approved توی سایت نشون داده می‌شه | rejected ردشده */
export type BlogCommentStatus = 'pending' | 'approved' | 'rejected'

export interface BlogCommentRow {
  id: number
  body: string
  status: BlogCommentStatus
  createdAt: string | null
  post: { id: number; slug: string; title: string } | null
  user: { id: number; phone: string; displayName: string } | null
}

export interface BlogCommentList {
  data: BlogCommentRow[]
  meta: ListMeta
  /** تعداد نظرها در هر وضعیت (بدون توجه به جستجو) */
  counts: Record<BlogCommentStatus, number>
}

export interface BlogCommentQuery {
  q?: string
  /** pending | approved | rejected | all */
  status?: string
  page?: number
}

function toQueryString(query: BlogCommentQuery): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '' && value !== 'all') params.set(key, String(value))
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export function useBlogCommentsRepository() {
  const api = useAdminApi()
  return {
    list: (query: BlogCommentQuery) => api.get<BlogCommentList>(`/blog-comments${toQueryString(query)}`),
    setStatus: (id: number, status: BlogCommentStatus) => api.patch<{ item: BlogCommentRow }>(`/blog-comments/${id}`, { status }),
    remove: (id: number) => api.delete<null>(`/blog-comments/${id}`),
  }
}
