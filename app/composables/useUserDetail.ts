import type { AdminUserDetail } from '~/repositories/users'
import { useUsersRepository } from '~/repositories/users'
import type { UserStatus } from '~/utils/adminAccess'
import type { ApiResponse } from '~/utils/apiClient'

const MIN_DAYS = 1
const MAX_DAYS = 3650

/** صفحه‌ی یک کاربر: خوندن، ویرایش پروفایل و نقش، پریمیوم دستی و حذف */
export function useUserDetail(id: string) {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useUsersRepository()

  const user = ref<AdminUserDetail | null>(null)
  const loading = ref(true)
  const error = ref('')
  const notFound = ref(false)

  const form = reactive({ displayName: '', email: '', country: '', status: 'user' as UserStatus })
  const busy = ref(false)
  const notice = ref('')
  const actionError = ref('')

  const isSelf = computed(() => !!user.value && auth.user.value?.id === String(user.value.id))

  function apply(next: AdminUserDetail) {
    user.value = next
    form.displayName = next.displayName
    form.email = next.email
    form.country = next.country
    form.status = next.status
  }

  async function load() {
    loading.value = true
    error.value = ''
    notFound.value = false
    const res = await repo.get(id)
    loading.value = false
    if (res.ok && res.data) apply(res.data.user)
    else if (res.status === 404) notFound.value = true
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  /** اجرای یک عملیات نوشتنی با قفل busy و پیام موفقیت/خطا؛ true یعنی موفق */
  async function run<T>(action: () => Promise<ApiResponse<T>>, success: string, onData?: (data: T) => void): Promise<boolean> {
    if (busy.value) return false
    busy.value = true
    notice.value = ''
    actionError.value = ''
    const res = await action()
    busy.value = false
    if (res.ok) {
      if (res.data && onData) onData(res.data)
      notice.value = success
      return true
    }
    if (!auth.onUnauthorized(res.status)) actionError.value = errorText(res)
    return false
  }

  const save = () =>
    run(() => repo.update(id, { displayName: form.displayName, email: form.email, country: form.country, status: form.status }), at('users.detail.profile.saved'), (d) => apply(d.user))

  async function grant(days: number) {
    if (!Number.isInteger(days) || days < MIN_DAYS || days > MAX_DAYS) {
      notice.value = ''
      actionError.value = at('admin.errors.invalidDays', { min: MIN_DAYS, max: MAX_DAYS })
      return false
    }
    return run(() => repo.grantPremium(id, days), at('users.detail.subscription.granted'), (d) => apply(d.user))
  }

  const revoke = () => run(() => repo.revokePremium(id), at('users.detail.subscription.revoked'), (d) => apply(d.user))

  async function remove() {
    const ok = await run(() => repo.remove(id), at('users.detail.danger.deleted'))
    if (ok) await navigateTo('/users')
  }

  return { user, loading, error, notFound, form, busy, notice, actionError, isSelf, load, save, grant, revoke, remove }
}