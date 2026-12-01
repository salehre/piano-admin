import { createApiClient } from '~/utils/apiClient'

/**
 * کلاینت API. get/post/... همه زیر /api/admin هستن؛ raw برای مسیرهای دیگه (مثل /api/auth/login).
 * کوکی نشست و CSRF همون بک‌اند لاراول رو استفاده می‌کنه.
 */
export function useAdminApi() {
  const client = createApiClient(useRuntimeConfig().public.apiBase as string)
  const admin = (path: string) => `/api/admin${path}`
  return {
    raw: client.request,
    get: <T>(path: string) => client.request<T>('GET', admin(path)),
    post: <T>(path: string, body?: Record<string, unknown>) => client.request<T>('POST', admin(path), body),
    put: <T>(path: string, body?: Record<string, unknown>) => client.request<T>('PUT', admin(path), body),
    patch: <T>(path: string, body?: Record<string, unknown>) => client.request<T>('PATCH', admin(path), body),
    delete: <T>(path: string) => client.request<T>('DELETE', admin(path)),
  }
}
