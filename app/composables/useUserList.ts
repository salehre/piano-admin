import type { AdminUserRow, ListMeta, UserSort } from '~/repositories/users'
import { useUsersRepository } from '~/repositories/users'

const STATUSES = ['', 'user', 'support', 'admin'] as const
const PLANS = ['', 'premium', 'free'] as const
const SORTS: readonly UserSort[] = ['createdAt', 'name', 'phone']
const SEARCH_DELAY_MS = 300

const str = (v: unknown) => (typeof v === 'string' ? v : '')
const oneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback)

/**
 * فهرست کاربران با جستجو، فیلتر، مرتب‌سازی و صفحه‌ی سمت سرور.
 * فیلترها توی آدرس صفحه (query) هم نگه داشته می‌شن، تا رفرش و دکمه‌ی برگشت مرورگر همون نتیجه رو برگردونه.
 */
export function useUserList() {
  const route = useRoute()
  const router = useRouter()
  const { errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useUsersRepository()

  const filters = reactive({
    q: str(route.query.q),
    status: oneOf<'' | 'user' | 'support' | 'admin'>(route.query.status, STATUSES, ''),
    plan: oneOf<'' | 'premium' | 'free'>(route.query.plan, PLANS, ''),
    blocked: oneOf<'' | '1'>(route.query.blocked, ['', '1'], ''),
    sort: oneOf<UserSort>(route.query.sort, SORTS, 'createdAt'),
    dir: oneOf<'asc' | 'desc'>(route.query.dir, ['asc', 'desc'], 'desc'),
    page: Math.max(1, Number.parseInt(str(route.query.page), 10) || 1),
  })

  const items = ref<AdminUserRow[]>([])
  const meta = ref<ListMeta | null>(null)
  const loading = ref(true)
  const error = ref('')

  let seq = 0 // جواب درخواست قدیمی‌تر نباید جواب جدیدتر رو بپوشونه
  async function load() {
    const mine = ++seq
    loading.value = true
    error.value = ''

    // فقط مقدارهای غیرپیش‌فرض توی آدرس می‌ره
    const query: Record<string, string> = {}
    if (filters.q) query.q = filters.q
    if (filters.status) query.status = filters.status
    if (filters.plan) query.plan = filters.plan
    if (filters.blocked) query.blocked = filters.blocked
    if (filters.sort !== 'createdAt') query.sort = filters.sort
    if (filters.dir !== 'desc') query.dir = filters.dir
    if (filters.page > 1) query.page = String(filters.page)
    void router.replace({ query })

    const res = await repo.list({ ...filters })
    if (mine !== seq) return
    loading.value = false

    if (res.ok && res.data) {
      items.value = res.data.data
      meta.value = res.data.meta
      // صفحه‌ی خارج از محدوده (مثلاً بعد از حذف کاربرها) → آخرین صفحه
      if (filters.page > res.data.meta.lastPage) filters.page = res.data.meta.lastPage
    } else if (!auth.onUnauthorized(res.status)) {
      error.value = errorText(res)
    }
  }

  // هر تغییر فیلتر یعنی برگشت به صفحه‌ی اول؛ اگه صفحه عوض بشه، watcher صفحه خودش لود می‌کنه
  function resetAndLoad() {
    if (filters.page !== 1) filters.page = 1
    else void load()
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  watch(() => filters.q, () => {
    clearTimeout(timer)
    timer = setTimeout(resetAndLoad, SEARCH_DELAY_MS)
  })
  watch(() => [filters.status, filters.plan, filters.sort, filters.dir], resetAndLoad)
  watch(() => filters.page, () => void load())
  onBeforeUnmount(() => clearTimeout(timer))

  function toggleSort(key: UserSort) {
    if (filters.sort === key) filters.dir = filters.dir === 'asc' ? 'desc' : 'asc'
    else {
      filters.sort = key
      filters.dir = key === 'createdAt' ? 'desc' : 'asc'
    }
  }

  const ariaSort = (key: UserSort) => (filters.sort !== key ? 'none' : filters.dir === 'asc' ? 'ascending' : 'descending')
  const sortMark = (key: UserSort) => (filters.sort !== key ? '' : filters.dir === 'asc' ? '↑' : '↓')

  return { filters, items, meta, loading, error, load, toggleSort, ariaSort, sortMark }
}