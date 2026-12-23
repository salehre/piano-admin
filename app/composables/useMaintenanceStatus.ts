import { useOperationsRepository } from '~/repositories/operations'
import { useNotify } from './useNotify'

/** وضعیت حالت تعمیر، مشترک بین دکمه‌ی هدر و صفحه‌ی «حالت تعمیر» */
export function useMaintenanceStatus() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useOperationsRepository()
  const notify = useNotify()

  /** null = هنوز معلوم نیست */
  const enabled = useState<boolean | null>('maintenance-enabled', () => null)
  const busy = useState('maintenance-busy', () => false)

  function fail(res: Parameters<typeof errorText>[0]) {
    if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  async function refresh() {
    const res = await repo.getMaintenance()
    if (res.ok && res.data) enabled.value = res.data.settings.enabled
  }

  /** روشن/خاموش کردن بدون دست زدن به متن‌ها */
  async function setEnabled(value: boolean) {
    if (busy.value) return
    busy.value = true
    try {
      // متن‌ها تازه از سرور گرفته می‌شن تا تغییری که جای دیگه ذخیره شده پاک نشه
      const current = await repo.getMaintenance()
      if (!current.ok || !current.data) return fail(current)

      const res = await repo.updateMaintenance({ enabled: value, texts: { ...current.data.settings.texts } })
      if (!res.ok || !res.data) return fail(res)

      enabled.value = res.data.settings.enabled
      notify.success(at('maintenance.saved'))
    } finally {
      busy.value = false
    }
  }

  return { enabled, busy, refresh, setEnabled }
}
