// کلاینت HTTP برای بک‌اند لاراول (Sanctum در حالت SPA با کوکی)؛ همون منطق piano-web.
// - همه‌ی درخواست‌ها credentials: 'include' دارن (نشست = کوکی httpOnly لاراول).
// - قبل از اولین درخواست نوشتنی GET /sanctum/csrf-cookie زده می‌شه و توکن از کوکی XSRF-TOKEN خونده می‌شه.
// - 419 (توکن CSRF منقضی) → یک بار توکن تازه می‌گیره و دوباره می‌فرسته.
// - خطای بک‌اند به شکل {"error": {"key", "params"}} میاد.

export interface MessageRef {
  key: string
  params?: Record<string, unknown>
}

export interface ApiResponse<T> {
  /** وضعیت HTTP؛ 0 یعنی اصلاً جوابی نیومد (شبکه قطع، CORS، سرور خاموش) */
  status: number
  ok: boolean
  data: T | null
  error: MessageRef | null
  networkError: boolean
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface ApiClient {
  request<T = unknown>(method: HttpMethod, path: string, body?: Record<string, unknown> | FormData): Promise<ApiResponse<T>>
}

function readCookie(name: string): string | null {
  const prefix = `${name}=`
  const part = document.cookie.split('; ').find((c) => c.startsWith(prefix))
  return part ? decodeURIComponent(part.slice(prefix.length)) : null
}

function toMessageRef(data: unknown): MessageRef | null {
  const error = (data as { error?: { key?: unknown; params?: unknown } } | null)?.error
  if (!error || typeof error.key !== 'string') return null
  return error.params && typeof error.params === 'object'
    ? { key: error.key, params: error.params as MessageRef['params'] }
    : { key: error.key }
}

let csrfInFlight: Promise<boolean> | null = null

export function createApiClient(baseURL: string): ApiClient {
  const base = baseURL.replace(/\/+$/, '')

  async function ensureCsrf(force = false): Promise<boolean> {
    if (!force && readCookie('XSRF-TOKEN')) return true
    csrfInFlight ??= $fetch(`${base}/sanctum/csrf-cookie`, { credentials: 'include' })
      .then(() => true)
      .catch(() => false)
      .finally(() => {
        csrfInFlight = null
      })
    return csrfInFlight
  }

  async function send<T>(method: HttpMethod, path: string, body?: Record<string, unknown> | FormData): Promise<ApiResponse<T>> {
    try {
      const res = await $fetch.raw<T>(`${base}${path}`, {
        method,
        body,
        credentials: 'include',
        headers: { Accept: 'application/json', 'X-XSRF-TOKEN': readCookie('XSRF-TOKEN') ?? '' },
        ignoreResponseError: true,
      })
      const data = (res._data ?? null) as T | null
      return { status: res.status, ok: res.ok, data, error: res.ok ? null : toMessageRef(data), networkError: false }
    } catch {
      return { status: 0, ok: false, data: null, error: null, networkError: true }
    }
  }

  return {
    async request<T>(method: HttpMethod, path: string, body?: Record<string, unknown> | FormData) {
      if (!(await ensureCsrf())) return { status: 0, ok: false, data: null, error: null, networkError: true }
      const first = await send<T>(method, path, body)
      if (first.status !== 419) return first
      if (!(await ensureCsrf(true))) return first
      return send<T>(method, path, body)
    },
  }
}
