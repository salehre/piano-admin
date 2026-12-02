import type { ApiResponse } from '~/utils/apiClient'
import type { ListMeta } from '~/repositories/users'

const SEARCH_DELAY_MS = 300

/**
 * منطق مشترک فهرست‌های صفحه‌بندی‌شده با جستجو و فیلتر (پیام‌ها، اعضای باشگاه، …).
 * - defaults: فیلترها و مقدار پیش‌فرضشون (همه رشته). کلید q جستجوی متنیه و با تأخیر اعمال می‌شه.
 * - فیلترها توی آدرس صفحه هم نگه داشته می‌شن (رفرش و دکمه‌ی برگشت مرورگر همون نتیجه رو برمی‌گردونه).
 * - جواب درخواست قدیمی‌تر هیچ‌وقت جواب جدیدتر رو نمی‌پوشونه.
 */
export function usePagedList<F extends Record<string, string>, R extends { data: unknown[]; meta: ListMeta }>(
  defaults: F,
  fetcher: (query: F & { page: number }) => Promise<ApiResponse<R>>,
) {
  const route = useRoute()
  const router = useRouter()
  const { errorText } = useAdminT()
  const auth = useAdminAuth()

  const keys = Object.keys(defaults)
  const filters = reactive({ ...defaults }) as F
  const values = filters as Record<string, string>
  for (const key of keys) {
    const fromUrl = route.query[key]
    if (typeof fromUrl === 'string') values[key] = fromUrl
  }

  const pageParam = route.query.page
  const page = ref(Math.max(1, Number.parseInt(typeof pageParam === 'string' ? pageParam : '', 10) || 1))

  const result = shallowRef<R | null>(null)
  const items = computed(() => (result.value?.data ?? []) as R['data'])
  const meta = computed(() => result.value?.meta ?? null)
  const loading = ref(true)
  const error = ref('')

  let seq = 0
  async function load() {
    const mine = ++seq
    loading.value = true
    error.value = ''

    // فقط مقدارهای غیرپیش‌فرض توی آدرس می‌رن
    const query: Record<string, string> = {}
    for (const key of keys) if (values[key] !== (defaults as Record<string, string>)[key]) query[key] = values[key]!
    if (page.value > 1) query.page = String(page.value)
    void router.replace({ query })

    const res = await fetcher({ ...filters, page: page.value })
    if (mine !== seq) return
    loading.value = false

    if (res.ok && res.data) {
      result.value = res.data
      // صفحه‌ی خارج از محدوده (مثلاً بعد از حذف) → آخرین صفحه
      if (page.value > res.data.meta.lastPage) page.value = res.data.meta.lastPage
    } else if (!auth.onUnauthorized(res.status)) {
      error.value = errorText(res)
    }
  }

  // تغییر فیلتر یعنی برگشت به صفحه‌ی اول؛ اگه صفحه عوض بشه، watcher صفحه خودش لود می‌کنه
  function resetAndLoad() {
    if (page.value !== 1) page.value = 1
    else void load()
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  if ('q' in defaults) {
    watch(() => values.q, () => {
      clearTimeout(timer)
      timer = setTimeout(resetAndLoad, SEARCH_DELAY_MS)
    })
  }
  watch(() => keys.filter((k) => k !== 'q').map((k) => values[k]).join('\u0000'), resetAndLoad)
  watch(page, () => void load())
  onBeforeUnmount(() => clearTimeout(timer))

  const hasFilters = computed(() => keys.some((k) => values[k] !== (defaults as Record<string, string>)[k]))
  function clearFilters() {
    for (const key of keys) values[key] = (defaults as Record<string, string>)[key]!
  }

  return { filters, page, result, items, meta, loading, error, load, hasFilters, clearFilters }
}