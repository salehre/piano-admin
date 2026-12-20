import type { GameplayBound, GameplayResponse } from '~/repositories/gameplay'
import { useGameplayRepository } from '~/repositories/gameplay'
import { useNotify } from './useNotify'

/** گروه‌بندی فیلدها توی صفحه (مسیرها همون کلیدهای SPEC بک‌اندن) */
export const GAMEPLAY_GROUPS = [
  { id: 'scoring', fields: ['hitWindows.perfect', 'hitWindows.good', 'hitWindows.ok', 'hitPoints.perfect', 'hitPoints.good', 'hitPoints.early', 'hitPoints.late', 'wrongPenalty', 'waitArmMs'] },
  { id: 'stars', fields: ['stars.three', 'stars.two', 'stars.one'] },
  { id: 'ear', fields: ['earRoundSize'] },
  { id: 'practice', fields: ['practice.activeDaySeconds', 'practice.idleGapMs', 'practice.firstNoteMs', 'practice.lessonCreditMin', 'practice.earRoundCreditSec'] },
  { id: 'xp', fields: ['xp.perMinute', 'xp.lesson', 'xp.starsBase', 'xp.starsEach', 'xp.earBase', 'xp.earPerCorrect', 'xp.levelBase'] },
] as const

const PERSIAN_ZERO = 0x06f0
const ARABIC_ZERO = 0x0660

/** متن وارد‌شده → عدد (ارقام فارسی/عربی و ممیز «٫» یا «,» هم قبوله)؛ null اگه عدد معتبر نیست */
function parseNumber(raw: string): number | null {
  const latin = raw
    .replace(/[۰-۹٠-٩]/g, (ch) => {
      const code = ch.charCodeAt(0)
      return String(code >= PERSIAN_ZERO && code <= PERSIAN_ZERO + 9 ? code - PERSIAN_ZERO : code - ARABIC_ZERO)
    })
    .replace(/[٫,]/g, '.')
    .trim()
  if (!/^\d+(\.\d+)?$/.test(latin)) return null
  const value = Number(latin)
  return Number.isFinite(value) ? value : null
}

const getPath = (obj: Record<string, unknown>, path: string): unknown => path.split('.').reduce<unknown>((node, key) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[key] : undefined), obj)

function setPath(obj: Record<string, unknown>, path: string, value: unknown) {
  const keys = path.split('.')
  let node = obj
  for (const key of keys.slice(0, -1)) {
    node[key] = (node[key] as Record<string, unknown> | undefined) ?? {}
    node = node[key] as Record<string, unknown>
  }
  node[keys[keys.length - 1]!] = value
}

/** فرم اعداد تمرین و بازی‌وارسازی. همه‌ی فیلدها توی فرم رشته‌ان تا راحت تایپ بشن */
export function useGameplayForm() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useGameplayRepository()
  const notify = useNotify()

  const info = ref<GameplayResponse | null>(null)
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)

  const form = reactive<Record<string, string>>({})
  const errors = reactive<Record<string, string>>({})
  const groupErrors = reactive<Record<string, string>>({})

  const allPaths = GAMEPLAY_GROUPS.flatMap((g) => [...g.fields])
  const clearErrors = () => {
    for (const k of Object.keys(errors)) delete errors[k]
    for (const k of Object.keys(groupErrors)) delete groupErrors[k]
  }

  function fillFrom(values: Record<string, unknown>) {
    for (const path of allPaths) form[path] = String(getPath(values, path) ?? '')
    clearErrors()
  }

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.get()
    loading.value = false
    if (res.ok && res.data) {
      info.value = res.data
      fillFrom(res.data.settings)
    } else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  const bound = (path: string): GameplayBound | undefined => info.value?.spec[path]
  const defaultOf = (path: string) => String(getPath(info.value?.defaults ?? {}, path) ?? '')

  /** فرم رو به مقدارهای پیش‌فرض برمی‌گردونه (بعد از «ذخیره» اعمال می‌شه) */
  function resetToDefaults() {
    if (info.value) fillFrom(info.value.defaults)
  }

  function validate(): Record<string, unknown> | null {
    clearErrors()
    const spec = info.value?.spec
    if (!spec) return null
    const body: Record<string, unknown> = {}
    const values: Record<string, number> = {}

    for (const path of allPaths) {
      const b = spec[path]!
      const n = parseNumber(form[path] ?? '')
      if (n === null || n < b.min || n > b.max || (b.type === 'int' && !Number.isInteger(n))) {
        errors[path] = at('gameplay.rangeError', { min: b.min, max: b.max })
        continue
      }
      values[path] = n
      setPath(body, path, n)
    }

    // ترتیب‌ها: همون قوانین بک‌اند
    const v = (p: string) => values[p]
    const has = (...ps: string[]) => ps.every((p) => v(p) !== undefined)
    if (has('hitWindows.perfect', 'hitWindows.good', 'hitWindows.ok') && !(v('hitWindows.perfect')! < v('hitWindows.good')! && v('hitWindows.good')! < v('hitWindows.ok')!)) groupErrors.scoring = at('admin.errors.gameplay.windowsOrder')
    if (!groupErrors.scoring && has('hitPoints.perfect', 'hitPoints.good', 'hitPoints.early', 'hitPoints.late') && !(v('hitPoints.perfect')! >= v('hitPoints.good')! && v('hitPoints.good')! >= v('hitPoints.early')! && v('hitPoints.good')! >= v('hitPoints.late')!)) groupErrors.scoring = at('admin.errors.gameplay.pointsOrder')
    if (has('stars.one', 'stars.two', 'stars.three') && !(v('stars.one')! < v('stars.two')! && v('stars.two')! < v('stars.three')!)) groupErrors.stars = at('admin.errors.gameplay.starsOrder')

    return Object.keys(errors).length || Object.keys(groupErrors).length ? null : body
  }

  async function save() {
    if (busy.value) return
    const body = validate()
    if (!body) return
    busy.value = true
    const res = await repo.update(body)
    busy.value = false
    if (res.ok && res.data) {
      info.value = res.data
      fillFrom(res.data.settings)
      notify.success(at('gameplay.saved'))
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  const dirty = computed(() => {
    const saved = info.value?.settings
    if (!saved) return false
    return allPaths.some((p) => parseNumber(form[p] ?? '') !== Number(getPath(saved, p)))
  })

  return { info, loading, error, busy, form, errors, groupErrors, dirty, bound, defaultOf, load, save, resetToDefaults }
}
