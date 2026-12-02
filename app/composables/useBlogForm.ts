import type { BlogDetail, BlogLocale, BlogSaveBody, BlogTag, BlogTranslations } from '~/repositories/blog'
import { BLOG_LOCALES, useBlogRepository } from '~/repositories/blog'
import { parseBlocks, serializeBlocks } from '~/utils/blogContent'

const IMAGE_MAX_BYTES = 2 * 1024 * 1024

interface LocaleForm {
  title: string
  excerpt: string
  /** متن ساده‌ی ادیتور (قاعده‌اش توی utils/blogContent.ts) */
  content: string
}

const emptyLocale = (): LocaleForm => ({ title: '', excerpt: '', content: '' })
const isFilled = (t: LocaleForm) => !!(t.title.trim() || t.excerpt.trim() || t.content.trim())
const today = () => new Date().toISOString().slice(0, 10)

/**
 * فرم ساخت و ویرایش مقاله. id = null یعنی مقاله‌ی جدید.
 * ذخیره = JSON مقاله + (اگه فایلی انتخاب شده) آپلود عکس.
 */
export function useBlogForm(id: string | null) {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useBlogRepository()
  const flash = useState<string>('admin:flash', () => '')

  const post = ref<BlogDetail | null>(null)
  const loading = ref(id !== null)
  const error = ref('')
  const notFound = ref(false)
  const busy = ref(false)
  const notice = ref('')
  const actionError = ref('')

  const form = reactive({
    slug: '',
    tag: 'beginners' as BlogTag,
    readMinutes: '3',
    status: 'draft' as 'draft' | 'published',
    publishedAt: today(),
    translations: Object.fromEntries(BLOG_LOCALES.map((l) => [l.code, emptyLocale()])) as Record<BlogLocale, LocaleForm>,
  })

  // عکس انتخاب‌شده‌ی هنوز آپلودنشده
  const file = ref<File | null>(null)
  const preview = ref('')
  function setPreview(next: string) {
    if (preview.value) URL.revokeObjectURL(preview.value)
    preview.value = next
  }
  onBeforeUnmount(() => setPreview(''))

  function chooseFile(chosen: File | null) {
    actionError.value = ''
    if (chosen && chosen.size > IMAGE_MAX_BYTES) {
      actionError.value = at('admin.errors.blog.imageTooLarge')
      file.value = null
      setPreview('')
      return
    }
    file.value = chosen
    setPreview(chosen ? URL.createObjectURL(chosen) : '')
  }

  /** پر‌کردن فرم از روی مقاله‌ی ذخیره‌شده */
  function apply(next: BlogDetail) {
    post.value = next
    form.slug = next.slug
    form.tag = next.tag
    form.readMinutes = String(next.readMinutes)
    form.status = next.status === 'draft' ? 'draft' : 'published'
    form.publishedAt = next.publishedAt ?? today()
    const saved = (next.translations ?? {}) as BlogTranslations
    for (const { code } of BLOG_LOCALES) {
      const t = saved[code]
      form.translations[code] = t ? { title: t.title, excerpt: t.excerpt, content: serializeBlocks(t.content) } : emptyLocale()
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
      apply(res.data.post)
      if (flash.value) {
        notice.value = flash.value
        flash.value = ''
      }
    } else if (res.status === 404) notFound.value = true
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  function buildBody(): BlogSaveBody {
    const translations: BlogTranslations = {}
    for (const { code } of BLOG_LOCALES) {
      const t = form.translations[code]
      if (isFilled(t)) translations[code] = { title: t.title.trim(), excerpt: t.excerpt.trim(), content: parseBlocks(t.content) }
    }
    return {
      slug: form.slug.trim(),
      tag: form.tag,
      readMinutes: Number(form.readMinutes),
      status: form.status,
      publishedAt: form.status === 'published' ? form.publishedAt || null : null,
      translations,
    }
  }

  async function save() {
    if (busy.value) return
    busy.value = true
    notice.value = ''
    actionError.value = ''

    const res = id === null ? await repo.create(buildBody()) : await repo.update(id, buildBody())
    if (!res.ok || !res.data) {
      busy.value = false
      if (!auth.onUnauthorized(res.status)) actionError.value = errorText(res)
      return
    }

    let saved = res.data.post
    let imageProblem = ''
    if (file.value) {
      const up = await repo.uploadImage(saved.id, file.value)
      if (up.ok && up.data) {
        saved = up.data.post
        file.value = null
        setPreview('')
      } else if (!auth.onUnauthorized(up.status)) imageProblem = errorText(up)
    }
    busy.value = false

    if (id === null) {
      // مقاله ساخته شد؛ می‌ریم صفحه‌ی ویرایشش (اگه آپلود عکس نشد، همون‌جا می‌شه دوباره امتحان کرد)
      flash.value = imageProblem ? `${at('blog.form.created')} ${imageProblem}` : at('blog.form.created')
      await navigateTo(`/blog/${saved.id}`)
      return
    }
    apply(saved)
    if (imageProblem) actionError.value = imageProblem
    else notice.value = at('blog.form.saved')
  }

  async function removeImage() {
    if (busy.value || id === null) return
    busy.value = true
    notice.value = ''
    actionError.value = ''
    const res = await repo.removeImage(id)
    busy.value = false
    if (res.ok && res.data) {
      post.value = res.data.post
      notice.value = at('blog.form.imageRemoved')
    } else if (!auth.onUnauthorized(res.status)) actionError.value = errorText(res)
  }

  async function remove() {
    if (busy.value || id === null) return
    busy.value = true
    actionError.value = ''
    const res = await repo.remove(id)
    busy.value = false
    if (res.ok) {
      flash.value = at('blog.form.deleted')
      await navigateTo('/blog')
    } else if (!auth.onUnauthorized(res.status)) actionError.value = errorText(res)
  }

  const filled = (code: BlogLocale) => isFilled(form.translations[code])

  return { post, loading, error, notFound, busy, notice, actionError, form, file, preview, chooseFile, filled, load, save, removeImage, remove }
}