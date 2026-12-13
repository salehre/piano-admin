import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES } from '~/repositories/blog'
import type { AboutContent, LegalContent, PageKey, SitePageBody, SitePageResponse } from '~/repositories/site'
import { ABOUT_FEATURES, ABOUT_VALUES, isLegalPage, useSiteRepository } from '~/repositories/site'
import { useNotify } from './useNotify'

/** یک بخش از صفحه‌ی حقوقی؛ items = آیتم‌های لیست، هر خط یکی (توی فرم یک textarea) */
export interface LegalSectionForm {
  key: number
  title: string
  text: string
  items: string
}

export interface LegalForm {
  title: string
  intro: string
  sections: LegalSectionForm[]
}

let sectionKey = 0
const blankSection = (): LegalSectionForm => ({ key: ++sectionKey, title: '', text: '', items: '' })
const blankLegal = (): LegalForm => ({ title: '', intro: '', sections: [] })
const blankItem = () => ({ title: '', text: '' })
const blankAbout = (): AboutContent => ({
  title: '',
  subtitle: '',
  story: { title: '', p1: '', p2: '' },
  features: { title: '', items: Object.fromEntries(ABOUT_FEATURES.map((id) => [id, blankItem()])) as AboutContent['features']['items'] },
  values: { title: '', items: Object.fromEntries(ABOUT_VALUES.map((id) => [id, blankItem()])) as AboutContent['values']['items'] },
  creator: blankItem(),
  cta: blankItem(),
})

/** همه‌ی رشته‌های یک شیء تودرتو؛ برای تشخیص «این زبان خالیه» و تمیزکردن فاصله‌ها */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return []
}
function trimDeep<T>(value: T): T {
  if (typeof value === 'string') return value.trim() as T
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, trimDeep(v)])) as T
  return value
}

const lines = (raw: string) => raw.split('\n').map((l) => l.trim()).filter(Boolean)

/** تاریخ امروز به شکل YYYY-MM-DD (به وقت محلی) */
function today(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * فرم ویرایش متن یک صفحه (قوانین، حریم خصوصی یا درباره‌ی ما) برای همه‌ی زبان‌ها.
 * زبانی که کاملاً خالی بمونه ذخیره نمی‌شه و سایت متن پیش‌فرض خودش رو برای اون زبان نشون می‌ده.
 */
export function useSitePageForm(page: PageKey) {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useSiteRepository()
  const notify = useNotify()
  const legalPage = isLegalPage(page)

  const info = ref<SitePageResponse<LegalContent | AboutContent> | null>(null)
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)

  const updatedAt = ref(today())
  const legal = reactive(Object.fromEntries(BLOG_LOCALES.map((l) => [l.code, blankLegal()])) as Record<BlogLocale, LegalForm>)
  const about = reactive(Object.fromEntries(BLOG_LOCALES.map((l) => [l.code, blankAbout()])) as Record<BlogLocale, AboutContent>)

  function apply(data: SitePageResponse<LegalContent | AboutContent>) {
    info.value = data
    updatedAt.value = data.updatedAt ?? today()
    const saved = data.locales ?? {}
    for (const { code } of BLOG_LOCALES) {
      const content = saved[code]
      if (legalPage) {
        const c = content as LegalContent | undefined
        legal[code] = c
          ? { title: c.title, intro: c.intro, sections: c.sections.map((s) => ({ key: ++sectionKey, title: s.title, text: s.text, items: s.items.join('\n') })) }
          : blankLegal()
      } else {
        about[code] = content ? (JSON.parse(JSON.stringify(content)) as AboutContent) : blankAbout()
      }
    }
  }

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.getPage(page)
    loading.value = false
    if (res.ok && res.data) apply(res.data)
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  /** این زبان چیزی توش نوشته شده؟ (برای نقطه‌ی سبز روی تب) */
  function filled(code: BlogLocale): boolean {
    return legalPage
      ? strings([legal[code].title, legal[code].intro, legal[code].sections.map((s) => [s.title, s.text, s.items])]).some((t) => t.trim() !== '')
      : strings(about[code]).some((t) => t.trim() !== '')
  }

  function cleanLegal(f: LegalForm): LegalContent {
    return {
      title: f.title.trim(),
      intro: f.intro.trim(),
      sections: f.sections
        .map((s) => ({ title: s.title.trim(), text: s.text.trim(), items: lines(s.items) }))
        .filter((s) => s.title || s.text || s.items.length),
    }
  }

  function buildBody(): SitePageBody {
    const locales: SitePageBody['locales'] = {}
    for (const { code } of BLOG_LOCALES) {
      if (!filled(code)) continue
      locales[code] = legalPage ? cleanLegal(legal[code]) : trimDeep(about[code])
    }
    return legalPage ? { updatedAt: updatedAt.value, locales } : { locales }
  }

  async function save() {
    if (busy.value) return
    busy.value = true
    const res = await repo.updatePage(page, buildBody())
    busy.value = false
    if (res.ok && res.data) {
      apply(res.data)
      notify.success(at('site.pages.saved'))
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  /** همه‌ی متن این زبان پاک می‌شه (بعد از «ذخیره» سایت برای این زبان به متن پیش‌فرضش برمی‌گرده) */
  function clearLocale(code: BlogLocale) {
    if (legalPage) legal[code] = blankLegal()
    else about[code] = blankAbout()
  }

  // ---- بخش‌های صفحه‌های حقوقی ----
  const addSection = (code: BlogLocale) => legal[code].sections.push(blankSection())
  const removeSection = (code: BlogLocale, index: number) => legal[code].sections.splice(index, 1)
  function moveSection(code: BlogLocale, index: number, delta: -1 | 1) {
    const list = legal[code].sections
    const to = index + delta
    if (to < 0 || to >= list.length) return
    const [item] = list.splice(index, 1)
    list.splice(to, 0, item!)
  }

  return { legalPage, info, loading, error, busy, updatedAt, legal, about, filled, load, save, clearLocale, addSection, removeSection, moveSection }
}
