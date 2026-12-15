// دسترسی به API کاربران (/api/admin/users). فقط مسیرها و نوع داده‌ی این بخش؛ منطق UI توی composables/useUserList و useUserDetail.
import type { UserStatus } from '~/utils/adminAccess'

export interface UserSubscription {
  plan: 'premium' | 'free'
  source: 'trial' | 'purchase' | null
  /** تاریخ پایان پریمیوم (ISO)؛ برای پلن رایگان null */
  expiresAt: string | null
  trialUsed: boolean
}

export interface AdminUserRow {
  id: number
  phone: string
  displayName: string
  email: string
  status: UserStatus
  phoneVerified: boolean
  createdAt: string
  subscription: UserSubscription
  hasAvatar: boolean
  /** نسخه‌ی عکس برای کش مرورگر؛ بدون عکس null */
  avatarVersion: string | null
  /** حساب مسدوده؟ */
  blocked: boolean
}

export interface AdminUserDetail extends AdminUserRow {
  country: string
  yearsPlaying: number | null
  recordings: number
  /** کد ملی و آدرس فقط برای ادمین پر می‌شن (پشتیبان خالی می‌بینه) */
  nationalId: string
  address: string
  /** زمان مسدود شدن (ISO) و دلیلش (دلیل فقط برای ادمین)؛ بدون مسدودیت null */
  blockedAt: string | null
  blockedReason: string | null
}

export interface ListMeta {
  page: number
  perPage: number
  total: number
  lastPage: number
}

export type UserSort = 'createdAt' | 'name' | 'phone'

export interface UserListQuery {
  q?: string
  status?: '' | UserStatus
  plan?: '' | 'premium' | 'free'
  /** '1' = فقط حساب‌های مسدودشده */
  blocked?: '' | '1'
  sort?: UserSort
  dir?: 'asc' | 'desc'
  page?: number
  perPage?: number
}

export interface UserUpdateBody extends Record<string, unknown> {
  displayName: string
  email: string
  country: string
  status: UserStatus
}

function toQueryString(query: UserListQuery): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export function useUsersRepository() {
  const api = useAdminApi()
  return {
    list: (query: UserListQuery) => api.get<{ data: AdminUserRow[]; meta: ListMeta }>(`/users${toQueryString(query)}`),
    get: (id: string | number) => api.get<{ user: AdminUserDetail }>(`/users/${id}`),
    update: (id: string | number, body: UserUpdateBody) => api.patch<{ user: AdminUserDetail }>(`/users/${id}`, body),
    remove: (id: string | number) => api.delete<null>(`/users/${id}`),
    grantPremium: (id: string | number, days: number) => api.put<{ user: AdminUserDetail }>(`/users/${id}/subscription`, { days }),
    revokePremium: (id: string | number) => api.delete<{ user: AdminUserDetail }>(`/users/${id}/subscription`),
    removeAvatar: (id: string | number) => api.delete<{ user: AdminUserDetail }>(`/users/${id}/avatar`),
    /** عکس پروفایل به‌صورت Blob (فایل پشت نشست ادمینه، پس مستقیم توی <img src> نمی‌شه گذاشتش)؛ null یعنی عکسی نیست یا خطا */
    async avatarBlob(id: string | number): Promise<Blob | null> {
      try {
        const base = String(useRuntimeConfig().public.apiBase).replace(/\/+$/, '')
        return await $fetch<Blob>(`${base}/api/admin/users/${id}/avatar`, { credentials: 'include', responseType: 'blob' })
      } catch {
        return null
      }
    },
  }
}