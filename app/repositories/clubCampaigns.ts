// دسترسی به API ایمیل‌های باشگاه (/api/admin/club-campaigns، فقط ادمین)
import type { ListMeta } from '~/repositories/users'

export type CampaignStatus = 'queued' | 'sending' | 'sent' | 'failed'

export interface CampaignRow {
  id: number
  subject: string
  status: CampaignStatus
  /** تعداد اعضای تأییدشده موقع ثبت */
  recipients: number
  sent: number
  failed: number
  createdAt: string
  startedAt: string | null
  finishedAt: string | null
}

export interface CampaignDetail extends CampaignRow {
  body: string
}

export interface CampaignBody extends Record<string, unknown> {
  subject: string
  body: string
}

export function useClubCampaignsRepository() {
  const api = useAdminApi()
  return {
    list: (query: { page?: number }) => api.get<{ data: CampaignRow[]; meta: ListMeta }>(`/club-campaigns${query.page && query.page > 1 ? `?page=${query.page}` : ''}`),
    get: (id: string | number) => api.get<{ campaign: CampaignDetail }>(`/club-campaigns/${id}`),
    /** ثبت و ارسال به همه‌ی اعضای تأییدشده (ارسال واقعی توسط صف سرور انجام می‌شه) */
    create: (body: CampaignBody) => api.post<{ campaign: CampaignDetail }>('/club-campaigns', body),
    /** ارسال آزمایشی فقط به ایمیل خود ادمین */
    sendTest: (body: CampaignBody) => api.post<{ sentTo: string }>('/club-campaigns/test', body),
  }
}
