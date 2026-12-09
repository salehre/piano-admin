import type { SongCategory, SongDetail, SongLevel, SongSaveBody, SongTitles } from '~/repositories/songs'
import { SONG_CATEGORIES, useSongsRepository } from '~/repositories/songs'
import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES } from '~/repositories/blog'
import { parseWholeNumber } from '~/utils/numberInput'
import { countNotes } from '~/utils/songNotation'
import { useNotify } from './useNotify'

const BPM = { min: 30, max: 300 }
const BEATS_PER_BAR_MAX = 12
const PICKUP_MAX = 12
const NOTES_MAX = 3000

/** عدد (شاید اعشاری) از فیلد متنی؛ ارقام فارسی/عربی هم قبول؛ نامعتبر = null */
function parseDecimal(raw: string): number | null {
  const latin = raw
    .replace(/[۰-۹٠-٩]/g, (ch) => String(ch.charCodeAt(0) >= 0x06f0 ? ch.charCodeAt(0) - 0x06f0 : ch.charCodeAt(0) - 0x0660))
    .replace('٫', '.')
    .trim()
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(latin)) return null
  return Number(latin)
}

/** فرم ساخت و ویرایش آهنگ تمرین. id = null یعنی آهنگ جدید. بعد از ذخیره یا حذف: اعلان و برگشت به فهرست */
export function useSongForm(id: string | null) {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useSongsRepository()
  const notify = useNotify()

  const item = ref<SongDetail | null>(null)
  const loading = ref(id !== null)
  const error = ref('')
  const notFound = ref(false)
  const busy = ref(false)

  const form = reactive({
    isPublished: true,
    titles: Object.fromEntries(BLOG_LOCALES.map((l) => [l.code, ''])) as Record<BlogLocale, string>,
    composer: '',
    level: '1',
    category: 'kids' as SongCategory,
    bpm: '100',
    beatsPerBar: '4',
    pickup: '0',
    right: '',
    left: '',
  })
  const errors = reactive({ titles: '', bpm: '', beatsPerBar: '', pickup: '', right: '', left: '', notes: '' })

  function apply(next: SongDetail) {
    item.value = next
    form.isPublished = next.isPublished
    for (const { code } of BLOG_LOCALES) form.titles[code] = next.titles?.[code] ?? ''
    form.composer = next.composer
    form.level = String(next.level)
    form.category = SONG_CATEGORIES.includes(next.category) ? next.category : 'kids'
    form.bpm = String(next.bpm)
    form.beatsPerBar = String(next.beatsPerBar)
    form.pickup = String(next.pickup)
    form.right = next.right
    form.left = next.left
  }

  async function load() {
    if (id === null) return
    loading.value = true
    error.value = ''
    notFound.value = false
    const res = await repo.get(id)
    loading.value = false
    if (res.ok && res.data) apply(res.data.item)
    else if (res.status === 404) notFound.value = true
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  /** تعداد نت هر دست برای نمایش زنده زیر فیلد؛ null = نوشتار نامعتبر */
  const rightCount = computed(() => countNotes(form.right))
  const leftCount = computed(() => countNotes(form.left))
  const filled = (code: BlogLocale) => form.titles[code].trim() !== ''

  /** بدنه‌ی معتبر یا null (پیام زیر فیلدها). همون قوانین سرور؛ سرور هم دوباره چک می‌کنه */
  function validate(): SongSaveBody | null {
    for (const key of Object.keys(errors) as (keyof typeof errors)[]) errors[key] = ''

    const titles: SongTitles = {}
    for (const { code } of BLOG_LOCALES) if (filled(code)) titles[code] = form.titles[code].trim()
    if (!Object.keys(titles).length) errors.titles = at('admin.errors.songs.noTitle')

    const bpm = parseWholeNumber(form.bpm)
    if (bpm === null || bpm < BPM.min || bpm > BPM.max) errors.bpm = at('admin.errors.songs.bpm', { min: BPM.min, max: BPM.max })
    const beatsPerBar = parseWholeNumber(form.beatsPerBar)
    if (beatsPerBar === null || beatsPerBar < 1 || beatsPerBar > BEATS_PER_BAR_MAX) errors.beatsPerBar = at('admin.errors.songs.beatsPerBar', { max: BEATS_PER_BAR_MAX })
    const pickup = parseDecimal(form.pickup)
    if (pickup === null || pickup > PICKUP_MAX) errors.pickup = at('admin.errors.songs.pickup', { max: PICKUP_MAX })

    const right = rightCount.value
    const left = leftCount.value
    if (right === null) errors.right = at('admin.errors.songs.track')
    if (left === null) errors.left = at('admin.errors.songs.track')
    if (right !== null && left !== null) {
      if (right + left === 0) errors.notes = at('admin.errors.songs.noNotes')
      else if (right + left > NOTES_MAX) errors.notes = at('admin.errors.songs.tooManyNotes', { max: NOTES_MAX })
    }

    if (Object.values(errors).some(Boolean)) return null
    return {
      isPublished: form.isPublished,
      titles,
      composer: form.composer.trim(),
      level: Number(form.level) as SongLevel,
      category: form.category,
      bpm: bpm!,
      beatsPerBar: beatsPerBar!,
      pickup: pickup!,
      right: form.right.trim(),
      left: form.left.trim(),
    }
  }

  async function save() {
    if (busy.value) return
    const body = validate()
    if (!body) return
    busy.value = true

    const res = id === null ? await repo.create(body) : await repo.update(id, body)
    busy.value = false
    if (!res.ok || !res.data) {
      if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
      return
    }

    notify.success(id === null ? at('songs.form.created') : at('songs.form.saved'))
    await navigateTo('/songs')
  }

  async function remove() {
    if (busy.value || id === null) return
    busy.value = true
    const res = await repo.remove(id)
    busy.value = false
    if (res.ok) {
      notify.success(at('songs.form.deleted'))
      await navigateTo('/songs')
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  return { item, loading, error, notFound, busy, form, errors, rightCount, leftCount, filled, load, save, remove }
}
