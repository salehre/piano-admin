import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES } from '~/repositories/blog'
import type { MaintenanceResponse, MaintenanceSettings } from '~/repositories/operations'
import { useOperationsRepository } from '~/repositories/operations'
import { useMaintenanceStatus } from './useMaintenanceStatus'
import { useNotify } from './useNotify'

/** فرم حالت تعمیر سایت */
export function useMaintenanceForm() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useOperationsRepository()
  const notify = useNotify()
  const { enabled: sharedEnabled } = useMaintenanceStatus()

  const info = ref<MaintenanceResponse | null>(null)
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)
  const textError = ref('')

  const form = reactive({
    enabled: false,
    texts: Object.fromEntries(BLOG_LOCALES.map((l) => [l.code, ''])) as Record<BlogLocale, string>,
  })

  function fill(data: MaintenanceResponse) {
    info.value = data
    sharedEnabled.value = data.settings.enabled
    form.enabled = data.settings.enabled
    for (const { code } of BLOG_LOCALES) form.texts[code] = data.settings.texts?.[code] ?? ''
    textError.value = ''
  }

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.getMaintenance()
    loading.value = false
    if (res.ok && res.data) fill(res.data)
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  /** حالتِ ذخیره‌شده‌ی روی سرور (نه تیکِ فرم): سایت الان در تعمیره؟ */
  const live = computed(() => info.value?.settings.enabled ?? false)
  /** این ذخیره حالت تعمیر رو از خاموش به روشن می‌بره؟ (برای تأیید قبل از بستن سایت) */
  const turningOn = computed(() => form.enabled && !live.value)

  // اگه از دکمه‌ی هدر روشن/خاموش شد، فرم هم همگام بشه (متن‌های ذخیره‌نشده دست نمی‌خورن)
  watch(sharedEnabled, (value) => {
    if (value === null || !info.value || info.value.settings.enabled === value) return
    info.value = { ...info.value, settings: { ...info.value.settings, enabled: value } }
    form.enabled = value
  })

  async function save() {
    if (busy.value) return
    textError.value = ''
    const max = info.value?.limits.text ?? 500
    const texts: MaintenanceSettings['texts'] = {}
    for (const { code } of BLOG_LOCALES) {
      const text = form.texts[code].trim()
      if (!text) continue
      if (text.length > max) {
        textError.value = at('admin.errors.maintenance.textTooLong', { max })
        return
      }
      texts[code] = text
    }

    busy.value = true
    const res = await repo.updateMaintenance({ enabled: form.enabled, texts })
    busy.value = false
    if (res.ok && res.data) {
      fill(res.data)
      notify.success(at('maintenance.saved'))
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  return { info, loading, error, busy, textError, form, live, turningOn, load, save }
}
