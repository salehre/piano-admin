import type { AnalyticsSettingsResponse, UmamiMode } from '~/repositories/analytics'
import { useAnalyticsRepository } from '~/repositories/analytics'
import { useNotify } from './useNotify'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const URL_RE = /^https?:\/\/[A-Za-z0-9.-]+(:[0-9]{1,5})?(\/[A-Za-z0-9._~/-]*)?$/
const API_KEY_RE = /^[A-Za-z0-9_.=+/-]{8,300}$/

type Field = 'baseUrl' | 'websiteId' | 'username' | 'password' | 'apiKey'

/** فرم اتصال به Umami (سرور خودمون یا Umami Cloud) + تست اتصال */
export function useAnalyticsSettingsForm() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useAnalyticsRepository()
  const notify = useNotify()

  const info = ref<AnalyticsSettingsResponse | null>(null)
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)
  const testing = ref(false)

  const form = reactive({ mode: 'selfhosted' as UmamiMode, baseUrl: '', websiteId: '', username: '', password: '', apiKey: '' })
  const errors = reactive<Record<Field, string>>({ baseUrl: '', websiteId: '', username: '', password: '', apiKey: '' })

  function fill(data: AnalyticsSettingsResponse) {
    const s = data.settings
    form.mode = s.mode
    form.baseUrl = s.baseUrl
    form.websiteId = s.websiteId
    form.username = s.username
    form.password = '' // خالی یعنی تغییر نده
    form.apiKey = ''
    for (const key of Object.keys(errors) as Field[]) errors[key] = ''
  }

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.getSettings()
    loading.value = false
    if (res.ok && res.data) {
      info.value = res.data
      fill(res.data)
    } else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  function validate() {
    const data = info.value
    if (!data) return null
    for (const key of Object.keys(errors) as Field[]) errors[key] = ''

    const baseUrl = form.baseUrl.trim().replace(/\/+$/, '')
    const websiteId = form.websiteId.trim()
    const username = form.username.trim()
    const password = form.password.trim()
    const apiKey = form.apiKey.trim()

    if (!UUID_RE.test(websiteId)) errors.websiteId = at('admin.errors.analytics.websiteId')
    if (form.mode === 'selfhosted') {
      if (!URL_RE.test(baseUrl) || baseUrl.length > 200) errors.baseUrl = at('admin.errors.analytics.baseUrl')
      if (!username || username.length > 100) errors.username = at('admin.errors.analytics.username')
      if (!password && !data.settings.password.configured) errors.password = at('admin.errors.analytics.password')
    } else if (apiKey ? !API_KEY_RE.test(apiKey) : !data.settings.apiKey.configured) {
      errors.apiKey = at('admin.errors.analytics.apiKey')
    }

    if (Object.values(errors).some(Boolean)) return null
    return { baseUrl, websiteId, username, password, apiKey }
  }

  async function save() {
    if (busy.value) return
    const v = validate()
    if (!v) return
    busy.value = true
    const res = await repo.updateSettings({
      mode: form.mode,
      baseUrl: form.mode === 'selfhosted' ? v.baseUrl : '',
      websiteId: v.websiteId,
      username: form.mode === 'selfhosted' ? v.username : '',
      ...(form.mode === 'selfhosted' && v.password ? { password: v.password } : {}),
      ...(form.mode === 'cloud' && v.apiKey ? { apiKey: v.apiKey } : {}),
    })
    busy.value = false
    if (res.ok && res.data) {
      info.value = res.data
      fill(res.data)
      notify.success(at('analytics.settings.saved'))
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  /** با تنظیمات ذخیره‌شده (نه آنچه توی فرمه) به Umami وصل می‌شه */
  async function test() {
    if (testing.value) return
    testing.value = true
    const res = await repo.test()
    testing.value = false
    if (res.ok) notify.success(at('analytics.settings.testOk'))
    else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  const dirty = computed(() => {
    const s = info.value?.settings
    if (!s) return false
    return (
      form.mode !== s.mode ||
      form.baseUrl.trim() !== s.baseUrl ||
      form.websiteId.trim() !== s.websiteId ||
      form.username.trim() !== s.username ||
      !!form.password.trim() ||
      !!form.apiKey.trim()
    )
  })

  return { info, loading, error, busy, testing, form, errors, dirty, load, save, test }
}
