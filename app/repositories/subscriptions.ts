// دسترسی به API اشتراک‌ها (/api/admin/subscriptions). فقط خوندنه؛ تمدید و پایان‌دادن توی صفحه‌ی خود کاربر انجام می‌شه (repositories/users.ts)
import type { ListMeta } from '~/repositories/users'

export type SubscriptionSource = 'trial' | 'purchase'

export interface SubscriptionRow {
  id: number
  userId: number
  phone: string
  displayName: string
  email: string
  source: SubscriptionSource
  /** هنوز تموم نشده؟ (سرور مشخص می‌کنه) */
  active: boolean
  expiresAt: string
  trialUsed: boolean
  createdAt: string
  updatedAt: string
}

export interface SubscriptionSummary {
  total: number
  active: number
  activeTrial: number
  activePurchase: number
  /** فعال‌هایی که تا EXPIRING_DAYS روز دیگه تموم می‌شن */
  expiring: number
}

export interface SubscriptionListResponse {
  data: SubscriptionRow[]
  meta: ListMeta
  summary: SubscriptionSummary
}

export interface SubscriptionListQuery {
  q?: string
  state?: string
  source?: string
  sort?: string
  page?: number
}

function toQueryString(query: SubscriptionListQuery): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export function useSubscriptionsRepository() {
  const api = useAdminApi()
  return {
    list: (query: SubscriptionListQuery) => api.get<SubscriptionListResponse>(`/subscriptions${toQueryString(query)}`),
  }
}
