import type { FaqDetail, FaqSaveBody, FaqTranslations } from '~/repositories/faq'
import { useFaqRepository } from '~/repositories/faq'
import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES } from '~/repositories/blog'

interface LocaleForm {
  question: string
  answer: string
}

const emptyLocale = (): LocaleForm => ({ question: '', answer: '' })
const isFilled = (t: LocaleForm) => !!(t.question.trim() || t.answer.trim())

/** فرم ساخت و ویرایش سؤال متداول. id = null یعنی سؤال جدید */
export function useFaqForm(id: string | null) {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useFaqRepository()
  const flash = useState<string>('admin:flash', () => '')

  const item = ref<FaqDetail | null>(null)
  const loading = ref(id !== null)
  const error = ref('')
  const notFound = ref(false)
  const busy = ref(false)
  const notice = ref('')
  const actionError = ref('')

  const form = reactive({
    isPublished: true,
    translations: Object.fromEntries(BLOG_LOCALES.map((l) => [l.code, emptyLocale()])) as Record<BlogLocale, LocaleForm>,
  })

  function apply(next: FaqDetail) {
    item.value = next
    form.isPublished = next.isPublished
    const saved = (next.translations ?? {}) as FaqTranslations
    for (const { code } of BLOG_LOCALES) {
      const t = saved[code]
      form.translations[code] = t ? { question: t.question, answer: t.answer } : emptyLocale()
    }
  }

  async function load() {
    if (id === null) return
    loading.value = true
    error.value = ''
    notFound.value = false
    const res = await repo.get(id)
    loading.value = false
    if (res.ok && res.data) {
      apply(res.data.item)
      if (flash.value) {
        notice.value = flash.value
        flash.value = ''
      }
    } else if (res.status === 404) notFound.value = true
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  function buildBody(): FaqSaveBody {
    const translations: FaqTranslations = {}
    for (const { code } of BLOG_LOCALES) {
      const t = form.translations[code]
      if (isFilled(t)) translations[code] = { question: t.question.trim(), answer: t.answer.trim() }
    }
    return { isPublished: form.isPublished, translations }
  }

  async function save() {
    if (busy.value) return
    busy.value = true
    notice.value = ''
    actionError.value = ''

    const res = id === null ? await repo.create(buildBody()) : await repo.update(id, buildBody())
    busy.value = false
    if (!res.ok || !res.data) {
      if (!auth.onUnauthorized(res.status)) actionError.value = errorText(res)
      return
    }

    if (id === null) {
      flash.value = at('faq.form.created')
      await navigateTo(`/faq/${res.data.item.id}`)
      return
    }
    apply(res.data.item)
    notice.value = at('faq.form.saved')
  }

  async function remove() {
    if (busy.value || id === null) return
    busy.value = true
    actionError.value = ''
    const res = await repo.remove(id)
    busy.value = false
    if (res.ok) {
      flash.value = at('faq.form.deleted')
      await navigateTo('/faq')
    } else if (!auth.onUnauthorized(res.status)) actionError.value = errorText(res)
  }

  const filled = (code: BlogLocale) => isFilled(form.translations[code])

  return { item, loading, error, notFound, busy, notice, actionError, form, filled, load, save, remove }
}