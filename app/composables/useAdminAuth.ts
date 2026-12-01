import { isStaffStatus, type AuthUser } from '~/utils/adminAccess'
import type { ApiResponse } from '~/utils/apiClient'

/**
 * نشست پنل. ورود با همون حساب سایت (شماره + رمز) از /api/auth/login انجام می‌شه؛
 * مرجع نقش کاربر، فیلد status توی /api/auth/me هست. دسترسی واقعی هم سمت سرور چک می‌شه.
 */
export function useAdminAuth() {
  const api = useAdminApi()
  const user = useState<AuthUser | null>('admin:user', () => null)
  const ready = useState('admin:ready', () => false)
  /** true یعنی آخرین بار نشد نشست رو از سرور بپرسیم (قطعی شبکه/سرور) */
  const loadError = useState('admin:loadError', () => false)

  const isStaff = computed(() => isStaffStatus(user.value?.status))

  async function init(force = false) {
    if (ready.value && !force) return
    const res = await api.raw<{ user: AuthUser | null }>('GET', '/api/auth/me')
    if (res.ok) {
      user.value = res.data?.user ?? null
      loadError.value = false
    } else {
      loadError.value = true
    }
    ready.value = true
  }

  async function login(phone: string, password: string): Promise<{ ok: true } | { ok: false; res: ApiResponse<unknown> }> {
    const res = await api.raw<{ user: AuthUser }>('POST', '/api/auth/login', { phone, password })
    if (!res.ok || !res.data) return { ok: false, res }
    user.value = res.data.user
    ready.value = true
    loadError.value = false
    return { ok: true }
  }

  async function logout() {
    user.value = null
    await api.raw('POST', '/api/auth/logout')
  }

  /** اگه API گفت وارد نیستی (نشست تموم شده)، می‌فرستیمش صفحه‌ی ورود. true یعنی هندل شد */
  function onUnauthorized(status: number): boolean {
    if (status !== 401) return false
    user.value = null
    void navigateTo('/login')
    return true
  }

  return { user, ready, loadError, isStaff, init, login, logout, onUnauthorized }
}
