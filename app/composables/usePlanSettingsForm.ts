import type { PlanFreeFeatures, PlanSettings, PlanSettingsResponse } from '~/repositories/planSettings'
import { usePlanSettingsRepository } from '~/repositories/planSettings'
import { parseWholeNumber } from '~/utils/numberInput'
import { useNotify } from './useNotify'

type NumberField = 'trialDays' | 'recordingsFree' | 'recordingsPremium'
type Field = NumberField | 'freeLessons' | 'freeEarModes' | 'freeInstruments'

/** ساز پیش‌فرض سایت؛ برای پلن رایگان همیشه باز می‌مونه (همون DEFAULT_INSTRUMENT بک‌اند) */
const DEFAULT_INSTRUMENT = 'grand'

const sameSet = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join()

/** فرم تنظیمات پلن (روزهای دوره‌ی آزمایشی، سقف ضبط‌ها و ویژگی‌های بازِ پلن رایگان). عددها توی فرم رشته‌ان تا کاربر راحت تایپ کنه */
export function usePlanSettingsForm() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = usePlanSettingsRepository()
  const notify = useNotify()

  const info = ref<PlanSettingsResponse | null>(null)
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)

  const form = reactive<Record<NumberField, string>>({ trialDays: '', recordingsFree: '', recordingsPremium: '' })
  /** ویژگی‌های پلن رایگان؛ تعداد درس رشته‌ست، بقیه همون شکل API */
  const freeForm = reactive({ lessons: '', earModes: [] as string[], instruments: [] as string[], reverb: false, transpose: false })
  const errors = reactive<Record<Field, string>>({ trialDays: '', recordingsFree: '', recordingsPremium: '', freeLessons: '', freeEarModes: '', freeInstruments: '' })

  const FIELDS: NumberField[] = ['trialDays', 'recordingsFree', 'recordingsPremium']
  const clearErrors = () => {
    for (const key of Object.keys(errors) as Field[]) errors[key] = ''
  }

  function fill(settings: PlanSettings) {
    for (const field of FIELDS) form[field] = String(settings[field])
    const f = settings.free
    freeForm.lessons = String(f.lessons)
    freeForm.earModes = [...f.earModes]
    freeForm.instruments = [...f.instruments]
    freeForm.reverb = f.reverb
    freeForm.transpose = f.transpose
    clearErrors()
  }

  /** یک حالت گوش یا ساز رو توی فهرست باز می‌ذاره یا می‌بنده (ساز پیش‌فرض همیشه باز می‌مونه) */
  function toggleFree(kind: 'earModes' | 'instruments', id: string, on: boolean) {
    const list = freeForm[kind]
    const has = list.includes(id)
    if (on && !has) list.push(id)
    else if (!on && has && !(kind === 'instruments' && id === DEFAULT_INSTRUMENT)) list.splice(list.indexOf(id), 1)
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
    clearErrors()

    const trialDays = parseWholeNumber(form.trialDays)
    const free = parseWholeNumber(form.recordingsFree)
    const premium = parseWholeNumber(form.recordingsPremium)
    const { min: dMin, max: dMax } = limits.trialDays
    const { min: rMin, max: rMax } = limits.recordings

    if (trialDays === null || trialDays < dMin || trialDays > dMax) errors.trialDays = at('admin.errors.settings.trialDays', { min: dMin, max: dMax })
    if (free === null || free < rMin || free > rMax) errors.recordingsFree = at('admin.errors.settings.recordings', { min: rMin, max: rMax })
    if (premium === null || premium < rMin || premium > rMax) errors.recordingsPremium = at('admin.errors.settings.recordings', { min: rMin, max: rMax })
    if (!errors.recordingsFree && !errors.recordingsPremium && premium! < free!) errors.recordingsPremium = at('admin.errors.settings.recordingsOrder')

    const lessons = parseWholeNumber(freeForm.lessons)
    const { min: lMin, max: lMax } = limits.freeLessons
    if (lessons === null || lessons < lMin || lessons > lMax) errors.freeLessons = at('admin.errors.settings.freeLessons', { min: lMin, max: lMax })
    if (!freeForm.instruments.includes(DEFAULT_INSTRUMENT)) errors.freeInstruments = at('admin.errors.settings.freeInstruments')

    if (Object.values(errors).some(Boolean)) return null
    return {
      trialDays: trialDays!,
      recordingsFree: free!,
      recordingsPremium: premium!,
      free: {
        lessons: lessons!,
        // به ترتیب فهرست رسمی سرور (نه ترتیب تیک‌زدن)
        earModes: limits.earModes.filter((m) => freeForm.earModes.includes(m)),
        instruments: limits.instruments.filter((i) => freeForm.instruments.includes(i)),
        reverb: freeForm.reverb,
        transpose: freeForm.transpose,
      },
    }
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
    if (!saved) return false
    const f: PlanFreeFeatures = saved.free
    return (
      FIELDS.some((k) => form[k].trim() !== String(saved[k])) ||
      freeForm.lessons.trim() !== String(f.lessons) ||
      !sameSet(freeForm.earModes, f.earModes) ||
      !sameSet(freeForm.instruments, f.instruments) ||
      freeForm.reverb !== f.reverb ||
      freeForm.transpose !== f.transpose
    )
  })

  return { info, loading, error, busy, form, freeForm, errors, dirty, load, save, resetToDefaults, toggleFree }
}
