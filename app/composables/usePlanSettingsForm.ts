import type { PlanSettings, PlanSettingsResponse } from '~/repositories/planSettings'
import { usePlanSettingsRepository } from '~/repositories/planSettings'
import { parseWholeNumber } from '~/utils/numberInput'
import { useNotify } from './useNotify'

type Field = keyof PlanSettings

/** فرم تنظیمات پلن (روزهای دوره‌ی آزمایشی و سقف ضبط‌ها). مقدارها توی فرم رشته‌ان تا کاربر راحت تایپ کنه */
export function usePlanSettingsForm() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = usePlanSettingsRepository()
  const notify = useNotify()

  const info = ref<PlanSettingsResponse | null>(null)
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)

  const form = reactive<Record<Field, string>>({ trialDays: '', recordingsFree: '', recordingsPremium: '' })
  const errors = reactive<Record<Field, string>>({ trialDays: '', recordingsFree: '', recordingsPremium: '' })

  const FIELDS: Field[] = ['trialDays', 'recordingsFree', 'recordingsPremium']

  function fill(settings: PlanSettings) {
    for (const field of FIELDS) {
      form[field] = String(settings[field])
      errors[field] = ''
    }
  }

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.get()
    loading.value = false
    if (res.ok && res.data) {
      info.value = res.data
      fill(res.data.settings)
    } else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  /** مقدارهای معتبر یا null (و پیام زیر فیلدها). همون قوانین سرور؛ سرور هم دوباره چک می‌کنه */
  function validate(): PlanSettings | null {
    const limits = info.value?.limits
    if (!limits) return null
    for (const field of FIELDS) errors[field] = ''

    const trialDays = parseWholeNumber(form.trialDays)
    const free = parseWholeNumber(form.recordingsFree)
    const premium = parseWholeNumber(form.recordingsPremium)
    const { min: dMin, max: dMax } = limits.trialDays
    const { min: rMin, max: rMax } = limits.recordings

    if (trialDays === null || trialDays < dMin || trialDays > dMax) errors.trialDays = at('admin.errors.settings.trialDays', { min: dMin, max: dMax })
    if (free === null || free < rMin || free > rMax) errors.recordingsFree = at('admin.errors.settings.recordings', { min: rMin, max: rMax })
    if (premium === null || premium < rMin || premium > rMax) errors.recordingsPremium = at('admin.errors.settings.recordings', { min: rMin, max: rMax })
    if (!errors.recordingsFree && !errors.recordingsPremium && premium! < free!) errors.recordingsPremium = at('admin.errors.settings.recordingsOrder')

    if (errors.trialDays || errors.recordingsFree || errors.recordingsPremium) return null
    return { trialDays: trialDays!, recordingsFree: free!, recordingsPremium: premium! }
  }

  async function save() {
    if (busy.value) return
    const values = validate()
    if (!values) return
    busy.value = true
    const res = await repo.update({ ...values })
    busy.value = false
    if (res.ok && res.data) {
      info.value = res.data
      fill(res.data.settings)
      notify.success(at('subscriptions.settings.saved'))
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  /** فقط فرم رو به پیش‌فرض برمی‌گردونه؛ تا «ذخیره» نزنی چیزی عوض نمی‌شه */
  function resetToDefaults() {
    if (info.value) fill(info.value.defaults)
  }

  const dirty = computed(() => {
    const saved = info.value?.settings
    return !!saved && FIELDS.some((f) => form[f].trim() !== String(saved[f]))
  })

  return { info, loading, error, busy, form, errors, dirty, load, save, resetToDefaults }
}
