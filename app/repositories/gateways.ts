// دسترسی به API درگاه‌ها: بانکی (/api/admin/gateways/payment و /payments) و پیامکی (/api/admin/gateways/sms). فقط ادمین.
import type { ListMeta } from '~/repositories/users'

/** وضعیت یک کلید/رمز: خود رمز هیچ‌وقت از سرور برنمی‌گرده؛ فقط تنظیم‌شدن و چهار حرف آخر */
export interface SecretState {
  configured: boolean
  hint: string
}

// ---------- درگاه بانکی ----------
export type PaymentProvider = 'zarinpal' | 'idpay'

export interface PaymentGatewayResponse {
  settings: {
    enabled: boolean
    provider: PaymentProvider
    sandbox: boolean
    /** تومان */
    priceMonthly: number
    priceYearly: number
    zarinpal: SecretState
    idpay: SecretState
  }
  defaults: { priceMonthly: number; priceYearly: number }
  limits: { price: { min: number; max: number } }
  /** آدرسی که توی پنل خود درگاه باید به‌عنوان آدرس بازگشت ثبت بشه */
  callbackUrls: Record<PaymentProvider, string>
}

export interface PaymentGatewayBody extends Record<string, unknown> {
  enabled: boolean
  provider: PaymentProvider
  sandbox: boolean
  priceMonthly: number
  priceYearly: number
  /** فقط وقتی فرستاده بشه که عوض شده؛ نبودنش یعنی همون قبلی */
  zarinpalMerchantId?: string
  idpayApiKey?: string
}

export type PaymentStatus = 'pending' | 'paid' | 'failed'

export interface PaymentRow {
  id: number
  userId: number
  phone: string
  displayName: string
  provider: PaymentProvider
  period: 'monthly' | 'yearly'
  amount: number
  /** مبلغ قبل از تخفیف و کد تخفیفِ استفاده‌شده (فقط وقتی کد تخفیف به کار رفته) */
  originalAmount?: number | null
  couponCode?: string | null
  status: PaymentStatus
  refId: string | null
  error: string | null
  createdAt: string
  paidAt: string | null
  /** ادمینی که دستی تأیید/رد کرده (نام یا شماره)؛ null یعنی خودکار */
  reviewedBy: string | null
  reviewedAt: string | null
}

export interface PaymentSummary {
  paidCount: number
  paidTotal: number
  pending: number
  failed: number
}

export interface PaymentListResponse {
  data: PaymentRow[]
  meta: ListMeta
  summary: PaymentSummary
}

export interface PaymentReviewResponse {
  payment: PaymentRow
  summary: PaymentSummary
}

export interface PaymentListQuery {
  q?: string
  status?: string
  page?: number
}

// ---------- درگاه پیامکی ----------
export type SmsProvider = 'smsir' | 'log'

export interface SmsGatewayResponse {
  settings: {
    provider: SmsProvider
    templateId: number
    parameterName: string
    apiKey: SecretState
  }
  /** false: هنوز از پنل ذخیره نشده و ارسال طبق SMS_DRIVER فایل .env انجام می‌شه */
  savedFromPanel: boolean
  envDriver: string
  defaults: { parameterName: string }
}

export interface SmsGatewayBody extends Record<string, unknown> {
  provider: SmsProvider
  templateId: number
  parameterName: string
  /** فقط وقتی فرستاده بشه که عوض شده */
  apiKey?: string
}

function toQueryString(query: PaymentListQuery): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '' && !(key === 'page' && value === 1)) params.set(key, String(value))
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export function useGatewaysRepository() {
  const api = useAdminApi()
  return {
    getPayment: () => api.get<PaymentGatewayResponse>('/gateways/payment'),
    updatePayment: (body: PaymentGatewayBody) => api.put<PaymentGatewayResponse>('/gateways/payment', body),
    listPayments: (query: PaymentListQuery) => api.get<PaymentListResponse>(`/payments${toQueryString(query)}`),

    /** تأیید دستی سفارش: اشتراک کاربر فعال/تمدید می‌شه (فقط یک بار) */
    confirmPayment: (id: number) => api.post<PaymentReviewResponse>(`/payments/${id}/confirm`, {}),
    /** رد دستی سفارش «در انتظار» */
    rejectPayment: (id: number) => api.post<PaymentReviewResponse>(`/payments/${id}/reject`, {}),

    getSms: () => api.get<SmsGatewayResponse>('/gateways/sms'),
    updateSms: (body: SmsGatewayBody) => api.put<SmsGatewayResponse>('/gateways/sms', body),
    /** اعتبار باقی‌مانده‌ی پنل sms.ir با تنظیمات ذخیره‌شده */
    smsCredit: () => api.post<{ credit: number }>('/gateways/sms/credit', {}),
    /** ارسال یک کد آزمایشی با همون فرستنده‌ای که سایت استفاده می‌کنه */
    smsTest: (phone: string) => api.post<{ sentTo: string }>('/gateways/sms/test', { phone }),
  }
}
