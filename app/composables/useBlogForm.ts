import type { BlogDetail, BlogLocale, BlogSaveBody, BlogTranslations } from '~/repositories/blog'
import { BLOG_LOCALES, useBlogRepository } from '~/repositories/blog'
import type { BlogTermRow } from '~/repositories/blogTerms'
import { useBlogTermsRepository } from '~/repositories/blogTerms'
import { parseBlocks, serializeBlocks } from '~/utils/blogContent'
import { useNotify } from './useNotify'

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
 * ذخیره = JSON مقاله + (اگه فایلی انتخاب شده) آپلود عکس؛ بعدش اعلان موفقیت و برگشت به فهرست مقاله‌ها.
 */
export function useBlogForm(id: string | null) {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useBlogRepository()
  const termsRepo = useBlogTermsRepository()
  const notify = useNotify()

  const post = ref<BlogDetail | null>(null)
  const loading = ref(id !== null)
  const error = ref('')
  const notFound = ref(false)
  const busy = ref(false)

  const form = reactive({
    slug: '',
    /** اسلاگ دسته‌بندی؛ برای مقاله‌ی جدید بعد از لود شدن دسته‌بندی‌ها اولین دسته‌بندی گذاشته می‌شه */
    tag: '',
    tags: [] as string[],
    commentsEnabled: true,
    readMinutes: '3',
    status: 'draft' as 'draft' | 'published',
    publishedAt: today(),
    translations: Object.fromEntries(BLOG_LOCALES.map((l) => [l.code, emptyLocale()])) as Record<BlogLocale, LocaleForm>,
  })

  /** دسته‌بندی‌ها و برچسب‌هایی که ادمین توی پنل ساخته */
  const categories = ref<BlogTermRow[]>([])
  const tagTerms = ref<BlogTermRow[]>([])

  async function loadTerms() {
    const [cats, tags] = await Promise.all([termsRepo.list('category'), termsRepo.list('tag')])
    if (cats.ok && cats.data) categories.value = cats.data.data
    else if (!auth.onUnauthorized(cats.status)) notify.error(errorText(cats))
    if (tags.ok && tags.data) tagTerms.value = tags.data.data
    // مقاله‌ی جدید با اولین دسته‌بندی شروع می‌شه
    if (id === null && !form.tag && categories.value[0]) form.tag = categories.value[0].slug
  }

  /** یک برچسب رو به مقاله اضافه یا ازش برمی‌داره */
  function toggleTag(slug: string, on: boolean) {
    const has = form.tags.includes(slug)
    if (on && !has) form.tags.push(slug)
    else if (!on && has) form.tags.splice(form.tags.indexOf(slug), 1)
  }

  // عکس انتخاب‌شده‌ی هنوز آپلودنشده
  const file = ref<File | null>(null)
  const preview = ref('')
  function setPreview(next: string) {
    if (preview.value) URL.revokeObjectURL(preview.value)
    preview.value = next
  }
  onBeforeUnmount(() => setPreview(''))

  function chooseFile(chosen: File | null) {
    if (chosen && chosen.size > IMAGE_MAX_BYTES) {
      notify.error(at('admin.errors.blog.imageTooLarge'))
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
    form.tags = [...(next.tags ?? [])]
    form.commentsEnabled = next.commentsEnabled ?? true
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
    if (res.ok && res.data) apply(res.data.post)
    else if (res.status === 404) notFound.value = true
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
      tags: form.tags,
      commentsEnabled: form.commentsEnabled,
      readMinutes: Number(form.readMinutes),
      status: form.status,
      publishedAt: form.status === 'published' ? form.publishedAt || null : null,
      translations,
    }
  }

  async function save() {
    if (busy.value) return
    busy.value = true

    const res = id === null ? await repo.create(buildBody()) : await repo.update(id, buildBody())
    if (!res.ok || !res.data) {
      busy.value = false
      if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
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

    notify.success(id === null ? at('blog.form.created') : at('blog.form.saved'))

    if (imageProblem) {
      // مقاله ذخیره شد ولی عکس نه: همین‌جا می‌مونیم (برای مقاله‌ی تازه، صفحه‌ی ویرایشش) تا بشه دوباره امتحان کرد
      notify.error(imageProblem)
      if (id === null) await navigateTo(`/blog/${saved.id}`)
      else apply(saved)
      return
    }
    await navigateTo('/blog')
  }

  async function removeImage() {
    if (busy.value || id === null) return
    busy.value = true
    const res = await repo.removeImage(id)
    busy.value = false
    if (res.ok && res.data) {
      post.value = res.data.post
      notify.success(at('blog.form.imageRemoved'))
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  async function remove() {
    if (busy.value || id === null) return
    busy.value = true
    const res = await repo.remove(id)
    busy.value = false
    if (res.ok) {
      notify.success(at('blog.form.deleted'))
      await navigateTo('/blog')
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  const filled = (code: BlogLocale) => isFilled(form.translations[code])

  return { post, loading, error, notFound, busy, form, categories, tagTerms, loadTerms, toggleTag, file, preview, chooseFile, filled, load, save, removeImage, remove }
}