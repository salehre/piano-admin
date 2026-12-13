// دسترسی به API کدهای تخفیف خرید اشتراک (/api/admin/coupons). فقط ادمین.
export type CouponType = 'percent' | 'fixed'
/** any = هم ماهانه هم سالانه */
export type CouponPeriod = 'any' | 'monthly' | 'yearly'
/** active فعال | inactive غیرفعال | scheduled هنوز شروع نشده | expired تمام‌شده | exhausted سقف استفاده پر شده */
export type CouponStatus = 'active' | 'inactive' | 'scheduled' | 'expired' | 'exhausted'

export const COUPON_TYPES: readonly CouponType[] = ['percent', 'fixed']
export const COUPON_PERIODS: readonly CouponPeriod[] = ['any', 'monthly', 'yearly']

export interface CouponRow {
  id: number
  /** حروف بزرگ: A-Z 0-9 _ - */
  code: string
  type: CouponType
  /** درصد (۱ تا ۹۹) یا مبلغ ثابت به تومان */
  value: number
  period: CouponPeriod
  /** کل دفعات استفاده؛ null = نامحدود */
  maxUses: number | null
  /** هر کاربر چند بار */
  perUser: number
  /** YYYY-MM-DD */
  startsOn: string | null
  /** تا پایان همین روز معتبره */
  expiresOn: string | null
  isActive: boolean
  note: string | null
  /** تعداد پرداخت‌های موفقی که با این کد انجام شده */
  usedCount: number
  /** مجموع تخفیف‌های داده‌شده (تومان) */
  savedTotal: number
  status: CouponStatus
  createdAt: string | null
}

export interface CouponLimits {
  code: { min: number; max: number }
  percent: { min: number; max: number }
  fixed: { min: number; max: number }
  maxUses: number
  perUser: number
  note: number
}

export interface CouponSaveBody extends Record<string, unknown> {
  code: string
  type: CouponType
  value: number
  period: CouponPeriod
  maxUses: number | null
  perUser: number
  startsOn: string | null
  expiresOn: string | null
  isActive: boolean
  note: string | null
}

export function useCouponRepository() {
  const api = useAdminApi()
  return {
    list: () => api.get<{ data: CouponRow[]; limits: CouponLimits }>('/coupons'),
    get: (id: string | number) => api.get<{ item: CouponRow; limits: CouponLimits }>(`/coupons/${id}`),
    create: (body: CouponSaveBody) => api.post<{ item: CouponRow }>('/coupons', body),
    update: (id: string | number, body: CouponSaveBody) => api.put<{ item: CouponRow }>(`/coupons/${id}`, body),
    remove: (id: string | number) => api.delete<null>(`/coupons/${id}`),
  }
}
