// دسترسی به API کارکنان (/api/admin/staff) و ابزارهای سیستمی (/api/admin/system). فقط ادمین.
export type StaffRole = 'support' | 'admin'
export const STAFF_ROLES: readonly StaffRole[] = ['support', 'admin']

export interface StaffRow {
  id: number
  phone: string
  displayName: string
  email: string | null
  status: StaffRole
  blocked: boolean
  /** خود کاربر واردشده (نقش خودت رو نمی‌تونی عوض کنی) */
  isSelf: boolean
  /** null اگه نشست‌ها توی دیتابیس نیستن یا هنوز وارد نشده */
  lastSeenAt: string | null
  /** تعداد عملیات ثبت‌شده توی لاگ فعالیت در ۳۰ روز اخیر */
  actions30d: number
}

export interface QueueCounts {
  /** null یعنی صف توی دیتابیس نیست */
  pending: number | null
  failed: number | null
}

export interface SystemInfo {
  app: { env: string; debug: boolean; timezone: string; url: string }
  versions: { php: string; laravel: string }
  drivers: { cache: string; queue: string; session: string; mail: string; database: string }
  storage: { freeBytes: number | null; totalBytes: number | null }
  queue: QueueCounts
}

export interface FailedJob {
  uuid: string
  queue: string
  /** اسم کلاس کار (مثلاً App\Jobs\SendClubCampaign) */
  name: string
  /** خط اول پیام خطا */
  error: string
  failedAt: string | null
}

export interface FailedJobList {
  available: boolean
  total: number
  data: FailedJob[]
}

export function useSystemRepository() {
  const api = useAdminApi()
  return {
    staff: () => api.get<{ data: StaffRow[] }>('/staff'),
    setRole: (phone: string, status: StaffRole) => api.post<{ item: StaffRow }>('/staff', { phone, status }),
    removeStaff: (id: number) => api.delete<null>(`/staff/${id}`),
    info: () => api.get<SystemInfo>('/system'),
    clearCache: () => api.post<{ cleared: boolean }>('/system/clear-cache'),
    failedJobs: () => api.get<FailedJobList>('/system/failed-jobs'),
    retryJob: (uuid: string) => api.post<{ queue: QueueCounts }>(`/system/failed-jobs/${uuid}/retry`),
    retryAll: () => api.post<{ queue: QueueCounts }>('/system/failed-jobs/retry-all'),
    forgetJob: (uuid: string) => api.delete<{ queue: QueueCounts }>(`/system/failed-jobs/${uuid}`),
    flushJobs: () => api.delete<{ queue: QueueCounts }>('/system/failed-jobs'),
  }
}
