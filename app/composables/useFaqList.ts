import type { FaqRow } from '~/repositories/faq'
import { useFaqRepository } from '~/repositories/faq'

/** فهرست سؤال‌های متداول (همه‌شون یک‌جا) + جابه‌جایی ترتیب با دکمه‌ی بالا/پایین */
export function useFaqList() {
  const { errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useFaqRepository()
  const flash = useState<string>('admin:flash', () => '')

  const items = ref<FaqRow[]>([])
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)
  const actionError = ref('')
  const notice = ref('')

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.list()
    loading.value = false
    if (res.ok && res.data) items.value = res.data.data
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  /** پیام یک‌بارمصرف از صفحه‌ی قبل (مثلاً «سؤال حذف شد») */
  function takeFlash() {
    notice.value = flash.value
    flash.value = ''
  }

  /** سؤال شماره‌ی index رو delta خونه جابه‌جا می‌کنه (-1 بالا، +1 پایین). اگه ذخیره نشد، فهرست دوباره از سرور خونده می‌شه */
  async function move(index: number, delta: -1 | 1) {
    const target = index + delta
    if (busy.value || target < 0 || target >= items.value.length) return
    busy.value = true
    notice.value = ''
    actionError.value = ''

    const next = [...items.value]
    ;[next[index], next[target]] = [next[target]!, next[index]!]
    items.value = next

    const res = await repo.reorder(next.map((i) => i.id))
    busy.value = false
    if (!res.ok) {
      if (!auth.onUnauthorized(res.status)) actionError.value = errorText(res)
      await load()
    }
  }

  return { items, loading, error, busy, actionError, notice, load, takeFlash, move }
}