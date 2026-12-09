import type { LessonRow } from '~/repositories/lessons'
import { useLessonsRepository } from '~/repositories/lessons'
import { useNotify } from './useNotify'

/** فهرست درس‌ها (همه‌شون یک‌جا) + جابه‌جایی ترتیب با دکمه‌ی بالا/پایین */
export function useLessonList() {
  const { errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useLessonsRepository()
  const notify = useNotify()

  const items = ref<LessonRow[]>([])
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.list()
    loading.value = false
    if (res.ok && res.data) items.value = res.data.data
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  /** درس شماره‌ی index رو delta خونه جابه‌جا می‌کنه (-1 بالا، +1 پایین). اگه ذخیره نشد، فهرست دوباره از سرور خونده می‌شه */
  async function move(index: number, delta: -1 | 1) {
    const target = index + delta
    if (busy.value || target < 0 || target >= items.value.length) return
    busy.value = true

    const next = [...items.value]
    ;[next[index], next[target]] = [next[target]!, next[index]!]
    items.value = next

    const res = await repo.reorder(next.map((i) => i.id))
    busy.value = false
    if (!res.ok) {
      if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
      await load()
    }
  }

  return { items, loading, error, busy, load, move }
}
