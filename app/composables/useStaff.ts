import type { StaffRole, StaffRow } from '~/repositories/system'
import { useSystemRepository } from '~/repositories/system'
import { useNotify } from './useNotify'

/** کارکنان سایت: فهرست، نقش دادن به کاربر موجود (با شماره) و برداشتن نقش */
export function useStaff() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useSystemRepository()
  const notify = useNotify()

  const items = ref<StaffRow[]>([])
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)

  const form = reactive({ phone: '', status: 'support' as StaffRole })
  const phoneError = ref('')

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.staff()
    loading.value = false
    if (res.ok && res.data) items.value = res.data.data
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  /** نقش دادن یا عوض کردن نقش (بین پشتیبان و ادمین) برای کاربری که شماره‌اش رو داریم */
  async function setRole(phone: string, status: StaffRole): Promise<boolean> {
    if (busy.value) return false
    busy.value = true
    const res = await repo.setRole(phone, status)
    busy.value = false
    if (res.ok) {
      notify.success(at('staff.saved'))
      await load()
      return true
    }
    if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
    return false
  }

  async function add() {
    phoneError.value = form.phone.trim() ? '' : at('admin.errors.staff.phone')
    if (phoneError.value) return
    if (await setRole(form.phone.trim(), form.status)) form.phone = ''
  }

  async function remove(row: StaffRow) {
    if (busy.value) return
    busy.value = true
    const res = await repo.removeStaff(row.id)
    busy.value = false
    if (res.ok) {
      notify.success(at('staff.removed'))
      await load()
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  return { items, loading, error, busy, form, phoneError, load, add, setRole, remove }
}
