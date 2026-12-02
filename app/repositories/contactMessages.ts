// دسترسی به API پیام‌های تماس (/api/admin/contact-messages)
import type { ListMeta } from '~/repositories/users'

export interface ContactMessageRow {
  id: number
  name: string
  email: string
  subject: string
  /** چند کلمه‌ی اول متن، برای فهرست */
  excerpt: string
  read: boolean
  createdAt: string
}

export interface ContactMessageDetail extends ContactMessageRow {
  message: string
  readAt: string | null
}

export interface ContactListQuery {
  q?: string
  status?: string
  page?: number
}

export interface ContactListResponse {
  data: ContactMessageRow[]
  meta: ListMeta
  summary: { unread: number }
}

function toQueryString(query: ContactListQuery): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export function useContactMessagesRepository() {
  const api = useAdminApi()
  return {
    list: (query: ContactListQuery) => api.get<ContactListResponse>(`/contact-messages${toQueryString(query)}`),
    get: (id: string | number) => api.get<{ message: ContactMessageDetail }>(`/contact-messages/${id}`),
    setRead: (id: string | number, read: boolean) => api.patch<{ message: ContactMessageDetail }>(`/contact-messages/${id}`, { read }),
    markAllRead: () => api.post<{ updated: number }>('/contact-messages/mark-all-read'),
    remove: (id: string | number) => api.delete<null>(`/contact-messages/${id}`),
  }
}