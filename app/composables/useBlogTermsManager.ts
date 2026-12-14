import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES } from '~/repositories/blog'
import type { BlogTermKind, BlogTermLimits, BlogTermRow } from '~/repositories/blogTerms'
import { useBlogTermsRepository } from '~/repositories/blogTerms'
import { parseWholeNumber } from '~/utils/numberInput'
import { useNotify } from './useNotify'

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const FALLBACK_LIMITS: Record<BlogTermKind, BlogTermLimits> = {
  category: { slug: 20, name: 60, order: 1000 },
  tag: { slug: 40, name: 60, order: 1000 },
}

type Field = 'slug' | 'order' | 'names'

/** فهرست و فرم دسته‌بندی‌ها یا برچسب‌های بلاگ توی یک صفحه: ساخت، ویرایش و حذف */
export function useBlogTermsManager(kind: BlogTermKind) {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useBlogTermsRepository()
  const notify = useNotify()

  const items = ref<BlogTermRow[]>([])
  const limits = ref<BlogTermLimits>(FALLBACK_LIMITS[kind])
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)

  /** null = فرم برای مورد جدیده */
  const editingId = ref<number | null>(null)
  const form = reactive({ slug: '', sortOrder: '0', names: Object.fromEntries(BLOG_LOCALES.map((l) => [l.code, ''])) as Record<BlogLocale, string> })
  const errors = reactive<Record<Field, string>>({ slug: '', order: '', names: '' })
  const clearErrors = () => {
    for (const key of Object.keys(errors) as Field[]) errors[key] = ''
  }

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.list(kind)
    loading.value = false
    if (res.ok && res.data) {
      items.value = res.data.data
      limits.value = res.data.limits
    } else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  /** فرم خالی برای مورد جدید (ترتیب پیش‌فرض: آخر فهرست) */
  function startNew() {
    editingId.value = null
    form.slug = ''
    form.sortOrder = String(items.value.length)
    for (const { code } of BLOG_LOCALES) form.names[code] = ''
    clearErrors()
  }

  function edit(row: BlogTermRow) {
    editingId.value = row.id
    form.slug = row.slug
    form.sortOrder = String(row.sortOrder)
    for (const { code } of BLOG_LOCALES) form.names[code] = row.names[code] ?? ''
    clearErrors()
  }

  function validate() {
    clearErrors()
    const slug = form.slug.trim()
    if (!slug || slug.length > limits.value.slug || !SLUG_PATTERN.test(slug)) errors.slug = at('admin.errors.blogTerms.slug', { max: limits.value.slug })

    const order = parseWholeNumber(form.sortOrder.trim() === '' ? '0' : form.sortOrder)
    if (order === null || order < 0 || order > limits.value.order) errors.order = at('admin.errors.blogTerms.order', { max: limits.value.order })

    const names: Partial<Record<BlogLocale, string>> = {}
    for (const { code } of BLOG_LOCALES) {
      const name = form.names[code].trim()
      if (name) names[code] = name
    }
    if (Object.keys(names).length === 0) errors.names = at('admin.errors.blogTerms.noName')
    else if (Object.values(names).some((n) => n.length > limits.value.name)) errors.names = at('admin.errors.blogTerms.nameTooLong', { max: limits.value.name })

    if (Object.values(errors).some(Boolean) || order === null) return null
    return { slug, sortOrder: order, names }
  }

  async function save() {
    if (busy.value) return
    const body = validate()
    if (!body) return
    busy.value = true
    const res = editingId.value === null ? await repo.create(kind, body) : await repo.update(kind, editingId.value, body)
    busy.value = false
    if (!res.ok || !res.data) {
      if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
      return
    }
    notify.success(editingId.value === null ? at('blogTerms.created') : at('blogTerms.saved'))
    await load()
    startNew()
  }

  async function remove(row: BlogTermRow) {
    if (busy.value) return
    busy.value = true
    const res = await repo.remove(kind, row.id)
    busy.value = false
    if (res.ok) {
      notify.success(at('blogTerms.deleted'))
      if (editingId.value === row.id) startNew()
      await load()
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  return { items, limits, loading, error, busy, editingId, form, errors, load, startNew, edit, save, remove }
}
