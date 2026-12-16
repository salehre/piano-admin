// دسترسی به API ابزارهای عملیاتی (فقط ادمین): بنر اعلان سراسری، حالت تعمیر و لاگ فعالیت ادمین‌ها
import type { BlogLocale } from '~/repositories/blog'
import type { ListMeta } from '~/repositories/users'

export type AnnouncementKind = 'info' | 'success' | 'warning'
export const ANNOUNCEMENT_KINDS: readonly AnnouncementKind[] = ['info', 'success', 'warning']

export type LocaleTexts = Partial<Record<BlogLocale, string>>

export interface AnnouncementSettings {
  enabled: boolean
  kind: AnnouncementKind
  dismissible: boolean
  /** YYYY-MM-DD */
  startsOn: string | null
  endsOn: string | null
  /** https یا خالی */
  link: string
  /** متن هر زبان (یک خط) */
  texts: LocaleTexts
}

export interface AnnouncementResponse {
  settings: AnnouncementSettings
  limits: { text: number; link: number; kinds: AnnouncementKind[] }
}

export interface MaintenanceSettings {
  enabled: boolean
  texts: LocaleTexts
}

export interface MaintenanceResponse {
  settings: MaintenanceSettings
  limits: { text: number }
}

export interface AdminLogRow {
  id: number
  createdAt: string | null
  method: string
  /** کد عملیات مثل post_users_block */
  action: string
  /** پارامترهای مسیر (شناسه‌ها) */
  params: Record<string, string>
  status: number
  ip: string | null
  admin: { id: number; phone: string; displayName: string } | null
}

export interface AdminLogList {
  data: AdminLogRow[]
  meta: ListMeta
  retentionDays: number
}

export interface AdminLogQuery {
  q?: string
  method?: string
  page?: number
}

function toQueryString(query: AdminLogQuery): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export function useOperationsRepository() {
  const api = useAdminApi()
  return {
    getAnnouncement: () => api.get<AnnouncementResponse>('/settings/announcement'),
    updateAnnouncement: (body: AnnouncementSettings) => api.put<AnnouncementResponse>('/settings/announcement', body as unknown as Record<string, unknown>),
    getMaintenance: () => api.get<MaintenanceResponse>('/settings/maintenance'),
    updateMaintenance: (body: MaintenanceSettings) => api.put<MaintenanceResponse>('/settings/maintenance', body as unknown as Record<string, unknown>),
    logs: (query: AdminLogQuery) => api.get<AdminLogList>(`/logs${toQueryString(query)}`),
  }
}
