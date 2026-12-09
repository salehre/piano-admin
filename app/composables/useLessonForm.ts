import type { Clef, LessonDetail, LessonSaveBody, LessonStepData, LocaleText, StepKind } from '~/repositories/lessons'
import { useLessonsRepository } from '~/repositories/lessons'
import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES } from '~/repositories/blog'
import { inPlayRange, parseBeats, parseNotes } from '~/utils/lessonNotes'
import { useNotify } from './useNotify'

type Texts = Record<BlogLocale, string>
const emptyTexts = (): Texts => ({ fa: '', en: '', ar: '', tr: '' })
const fromLocaleText = (t: LocaleText | undefined): Texts => ({ ...emptyTexts(), ...(t ?? {}) })
const toLocaleText = (t: Texts): LocaleText => {
  const out: LocaleText = {}
  for (const { code } of BLOG_LOCALES) if (t[code].trim()) out[code] = t[code].trim()
  return out
}

export interface OptionForm {
  texts: Texts
  /** مقدار مشترک بین همه‌ی زبان‌ها (وقتی «در همه‌ی زبان‌ها یکسان» روشنه) */
  shared: string
}

export interface StepForm {
  /** فقط برای v-for */
  key: number
  kind: StepKind
  text: Texts
  notes: string
  showStaff: boolean
  clef: Clef
  staffNotes: string
  beats: string
  /** گزینه‌ی اول جواب درسته */
  options: OptionForm[]
  /** گزینه‌ها (مثل نت و عدد) توی همه‌ی زبان‌ها یکسانن */
  same: boolean
}

export const PLAYABLE: readonly StepKind[] = ['seq', 'chord', 'read', 'pedal']
const NOTE_COUNTS: Record<string, [number, number]> = { seq: [1, 32], chord: [2, 8], read: [1, 16], pedal: [1, 16] }
const STEPS_MAX = 40

let keySeq = 0
const nextKey = () => ++keySeq

function emptyOption(): OptionForm {
  return { texts: emptyTexts(), shared: '' }
}

function emptyStep(kind: StepKind): StepForm {
  return {
    key: nextKey(),
    kind,
    text: emptyTexts(),
    notes: '',
    showStaff: kind === 'read',
    clef: 'treble',
    staffNotes: '',
    beats: '',
    options: kind === 'quiz' ? [emptyOption(), emptyOption(), emptyOption()] : [],
    same: false,
  }
}

function fromData(s: LessonStepData): StepForm {
  const options = (s.quiz?.options ?? []).map((o): OptionForm => ({ texts: fromLocaleText(o), shared: '' }))
  // اگه همه‌ی زبان‌ها دقیقاً یک متن دارن، «یکسان» روشنه
  const same = options.length > 0 && options.every((o) => {
    const filled = BLOG_LOCALES.map((l) => o.texts[l.code]).filter(Boolean)
    return filled.length === BLOG_LOCALES.length && new Set(filled).size === 1
  })
  if (same) for (const o of options) o.shared = o.texts.fa
  return {
    key: nextKey(),
    kind: s.kind,
    text: fromLocaleText(s.text),
    notes: s.notes.join(' '),
    showStaff: s.staff !== null,
    clef: s.staff?.clef ?? 'treble',
    staffNotes: (s.staff?.notes ?? []).join(' '),
    beats: (s.staff?.beats ?? []).join(' '),
    options,
    same,
  }
}

/** فرم ساخت و ویرایش درس. id = null یعنی درس جدید. بعد از ذخیره یا حذف: اعلان و برگشت به فهرست */
export function useLessonForm(id: string | null) {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useLessonsRepository()
  const notify = useNotify()

  const item = ref<LessonDetail | null>(null)
  const loading = ref(id !== null)
  const error = ref('')
  const notFound = ref(false)
  const busy = ref(false)

  const form = reactive({
    isPublished: true,
    titles: emptyTexts(),
    descs: emptyTexts(),
    steps: [] as StepForm[],
  })
  /** پیام خطای هر مرحله (هم‌اندازه‌ی steps)، و خطای کلی */
  const stepErrors = ref<string[]>([])
  const errors = reactive({ titles: '', steps: '' })

  function apply(next: LessonDetail) {
    item.value = next
    form.isPublished = next.isPublished
    form.titles = fromLocaleText(next.titles)
    form.descs = fromLocaleText(next.descs)
    form.steps = next.steps.map(fromData)
    stepErrors.value = form.steps.map(() => '')
  }

  async function load() {
    if (id === null) {
      if (!form.steps.length) addStep('info')
      return
    }
    loading.value = true
    error.value = ''
    notFound.value = false
    const res = await repo.get(id)
    loading.value = false
    if (res.ok && res.data) apply(res.data.item)
    else if (res.status === 404) notFound.value = true
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  // ---------- ویرایش مرحله‌ها ----------
  function addStep(kind: StepKind) {
    if (form.steps.length >= STEPS_MAX) return
    form.steps.push(emptyStep(kind))
    stepErrors.value.push('')
  }
  function removeStep(index: number) {
    form.steps.splice(index, 1)
    stepErrors.value.splice(index, 1)
  }
  function moveStep(index: number, delta: -1 | 1) {
    const target = index + delta
    if (target < 0 || target >= form.steps.length) return
    ;[form.steps[index], form.steps[target]] = [form.steps[target]!, form.steps[index]!]
    ;[stepErrors.value[index], stepErrors.value[target]] = [stepErrors.value[target]!, stepErrors.value[index]!]
  }
  function duplicateStep(index: number) {
    if (form.steps.length >= STEPS_MAX) return
    const copy = JSON.parse(JSON.stringify(form.steps[index])) as StepForm
    copy.key = nextKey()
    form.steps.splice(index + 1, 0, copy)
    stepErrors.value.splice(index + 1, 0, '')
  }
  function addOption(step: StepForm) {
    if (step.options.length < 6) step.options.push(emptyOption())
  }
  function removeOption(step: StepForm, index: number) {
    if (step.options.length > 2 && index > 0) step.options.splice(index, 1)
  }
  /** وقتی کاربر کلید «یکسان» رو عوض می‌کنه، مقدار فعلی اولین زبان پر می‌شه که چیزی گم نشه */
  function setSame(step: StepForm, on: boolean) {
    if (on) for (const o of step.options) o.shared = o.shared || BLOG_LOCALES.map((l) => o.texts[l.code]).find(Boolean) || ''
    step.same = on
  }

  // ---------- کامل‌بودن هر زبان ----------
  const stepHasText = (s: StepForm, code: BlogLocale) => s.text[code].trim() !== ''
  const optionsFilled = (s: StepForm, code: BlogLocale) => s.same || s.options.every((o) => o.texts[code].trim() !== '')
  /** تعداد جاهای خالی یک زبان (عنوان، متن مرحله‌ها، گزینه‌های آزمون)؛ ۰ یعنی کامله */
  function missing(code: BlogLocale): number {
    let n = form.titles[code].trim() ? 0 : 1
    for (const s of form.steps) {
      if (!stepHasText(s, code)) n++
      if (s.kind === 'quiz' && !optionsFilled(s, code)) n++
    }
    return n
  }

  // ---------- اعتبارسنجی و ساخت بدنه ----------
  function stepProblem(s: StepForm): string {
    const kind = s.kind
    if (!BLOG_LOCALES.some((l) => stepHasText(s, l.code))) return at('admin.errors.lessons.noTextShort')
    const notes = PLAYABLE.includes(kind) ? parseNotes(s.notes) : []
    if (PLAYABLE.includes(kind)) {
      const [min, max] = NOTE_COUNTS[kind]!
      if (notes === null) return at('admin.errors.lessons.noteShort')
      if (notes.length < min || notes.length > max) return at('admin.errors.lessons.noteCountShort', { min, max })
      if (!notes.every(inPlayRange)) return at('admin.errors.lessons.noteRangeShort')
    }
    if (s.showStaff || kind === 'read') {
      const staffNotes = parseNotes(s.staffNotes)
      if (staffNotes === null) return at('admin.errors.lessons.noteShort')
      if (!PLAYABLE.includes(kind) && staffNotes.length === 0) return at('admin.errors.lessons.staffNotesNeeded')
      const beats = parseBeats(s.beats)
      if (beats === null) return at('admin.errors.lessons.beatsShort')
      const expected = staffNotes.length || (notes?.length ?? 0)
      if (beats.length && beats.length !== expected) return at('admin.errors.lessons.beatsCount', { count: expected })
    }
    if (kind === 'quiz') {
      const filled = (o: OptionForm) => (s.same ? o.shared.trim() !== '' : BLOG_LOCALES.some((l) => o.texts[l.code].trim() !== ''))
      if (s.options.length < 2 || !s.options.every(filled)) return at('admin.errors.lessons.optionsShort')
    }
    return ''
  }

  function stepData(s: StepForm): LessonStepData {
    const playable = PLAYABLE.includes(s.kind)
    let staff: LessonStepData['staff'] = null
    if (s.showStaff || s.kind === 'read') {
      staff = { clef: s.clef }
      const staffNotes = parseNotes(s.staffNotes) ?? []
      const beats = parseBeats(s.beats) ?? []
      if (staffNotes.length) staff.notes = staffNotes
      if (beats.length) staff.beats = beats
    }
    return {
      kind: s.kind,
      text: toLocaleText(s.text),
      notes: playable ? (parseNotes(s.notes) ?? []) : [],
      staff,
      quiz: s.kind === 'quiz'
        ? { options: s.options.map((o) => (s.same ? Object.fromEntries(BLOG_LOCALES.map((l) => [l.code, o.shared.trim()])) : toLocaleText(o.texts))) }
        : null,
    }
  }

  /** بدنه‌ی معتبر یا null (و پیام‌ها زیر هر مرحله) */
  function validate(): LessonSaveBody | null {
    errors.titles = BLOG_LOCALES.some((l) => form.titles[l.code].trim()) ? '' : at('admin.errors.lessons.noTitle')
    errors.steps = form.steps.length ? '' : at('admin.errors.lessons.noSteps')
    stepErrors.value = form.steps.map(stepProblem)
    if (errors.titles || errors.steps || stepErrors.value.some(Boolean)) return null
    return {
      isPublished: form.isPublished,
      titles: toLocaleText(form.titles),
      descs: toLocaleText(form.descs),
      steps: form.steps.map(stepData),
    }
  }

  async function save() {
    if (busy.value) return
    const body = validate()
    if (!body) {
      await nextTick()
      document.querySelector('[data-invalid="true"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }
    busy.value = true
    const res = id === null ? await repo.create(body) : await repo.update(id, body)
    busy.value = false
    if (!res.ok || !res.data) {
      if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
      return
    }
    notify.success(id === null ? at('lessons.form.created') : at('lessons.form.saved'))
    await navigateTo('/lessons')
  }

  async function remove() {
    if (busy.value || id === null) return
    busy.value = true
    const res = await repo.remove(id)
    busy.value = false
    if (res.ok) {
      notify.success(at('lessons.form.deleted'))
      await navigateTo('/lessons')
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  return {
    item, loading, error, notFound, busy, form, errors, stepErrors, missing,
    load, save, remove, addStep, removeStep, moveStep, duplicateStep, addOption, removeOption, setSame,
  }
}
