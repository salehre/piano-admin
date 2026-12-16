import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES } from '~/repositories/blog'
import type { AnnouncementKind, AnnouncementResponse, AnnouncementSettings } from '~/repositories/operations'
import { useOperationsRepository } from '~/repositories/operations'
import { useNotify } from './useNotify'

// همون قوانین بک‌اند (AnnouncementRules)؛ سرور مرجعه و دوباره چک می‌کنه
const LINK_RE = /^https:\/\/[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+(:[0-9]{1,5})?(\/[^\s<>"'\\]*)?$/

type Field = 'link' | 'dates' | 'texts'

/** فرم بنر اعلان سراسری سایت */
export function useAnnouncementForm() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useOperationsRepository()
  const notify = useNotify()

  const info = ref<AnnouncementResponse | null>(null)
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)

  const form = reactive({
    enabled: false,
    kind: 'info' as AnnouncementKind,
    dismissible: true,
    startsOn: '', // خالی = از همین الان
    endsOn: '', // خالی = تا وقتی خاموش کنی
    link: '',
    texts: Object.fromEntries(BLOG_LOCALES.map((l) => [l.code, ''])) as Record<BlogLocale, string>,
  })
  const errors = reactive<Record<Field, string>>({ link: '', dates: '', texts: '' })
  const clearErrors = () => {
    for (const key of Object.keys(errors) as Field[]) errors[key] = ''
  }

  function fill(data: AnnouncementResponse) {
    info.value = data
    const s = data.settings
    form.enabled = s.enabled
    form.kind = s.kind
    form.dismissible = s.dismissible
    form.startsOn = s.startsOn ?? ''
    form.endsOn = s.endsOn ?? ''
    form.link = s.link
    for (const { code } of BLOG_LOCALES) form.texts[code] = s.texts?.[code] ?? ''
    clearErrors()
  }

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.getAnnouncement()
    loading.value = false
    if (res.ok && res.data) fill(res.data)
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  function validate(): AnnouncementSettings | null {
    clearErrors()
    const limits = info.value?.limits
    const maxText = limits?.text ?? 300
    const maxLink = limits?.link ?? 200

    const link = form.link.trim()
    if (link && (link.length > maxLink || !LINK_RE.test(link))) errors.link = at('admin.errors.announcement.link', { max: maxLink })
    if (form.startsOn && form.endsOn && form.endsOn < form.startsOn) errors.dates = at('admin.errors.announcement.dates')

    const texts: AnnouncementSettings['texts'] = {}
    for (const { code } of BLOG_LOCALES) {
      const text = form.texts[code].trim()
      if (!text) continue
      if (text.length > maxText) errors.texts = at('admin.errors.announcement.textTooLong', { max: maxText })
      else if (/[\r\n]/.test(text)) errors.texts = at('admin.errors.announcement.singleLine')
      texts[code] = text
    }
    if (form.enabled && Object.keys(texts).length === 0) errors.texts = at('admin.errors.announcement.noText')

    if (Object.values(errors).some(Boolean)) return null
    return { enabled: form.enabled, kind: form.kind, dismissible: form.dismissible, startsOn: form.startsOn || null, endsOn: form.endsOn || null, link, texts }
  }

  async function save() {
    if (busy.value) return
    const body = validate()
    if (!body) return
    busy.value = true
    const res = await repo.updateAnnouncement(body)
    busy.value = false
    if (res.ok && res.data) {
      fill(res.data)
      notify.success(at('announcement.saved'))
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  /** متنی که توی پیش‌نمایش نشون داده می‌شه: اولین زبانِ پرشده (به ترتیب زبان‌های فرم) */
  const previewText = computed(() => BLOG_LOCALES.map((l) => form.texts[l.code].trim()).find(Boolean) ?? '')

  return { info, loading, error, busy, form, errors, previewText, load, save }
}
