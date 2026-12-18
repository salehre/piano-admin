import type { FailedJobList, QueueCounts, SystemInfo } from '~/repositories/system'
import { useSystemRepository } from '~/repositories/system'
import type { ApiResponse } from '~/utils/apiClient'
import { useNotify } from './useNotify'

/** ابزارهای سیستمی: وضعیت سرور، پاک کردن کش و کارهای ناموفق صف */
export function useSystemTools() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useSystemRepository()
  const notify = useNotify()

  const info = ref<SystemInfo | null>(null)
  const jobs = ref<FailedJobList | null>(null)
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)

  async function load() {
    loading.value = true
    error.value = ''
    const [i, j] = await Promise.all([repo.info(), repo.failedJobs()])
    loading.value = false
    if (i.ok && i.data) info.value = i.data
    else if (!auth.onUnauthorized(i.status)) error.value = errorText(i)
    if (j.ok && j.data) jobs.value = j.data
  }

  /** اجرای یک عملیات با قفل busy و اعلان؛ بعدش وضعیت و فهرست دوباره خونده می‌شه */
  async function run<T>(action: () => Promise<ApiResponse<T>>, success: string): Promise<boolean> {
    if (busy.value) return false
    busy.value = true
    const res = await action()
    busy.value = false
    if (res.ok) {
      notify.success(success)
      await load()
      return true
    }
    if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
    return false
  }

  const clearCache = () => run(() => repo.clearCache(), at('system.cache.done'))
  const retry = (uuid: string) => run<{ queue: QueueCounts }>(() => repo.retryJob(uuid), at('system.queue.retried'))
  const retryAll = () => run<{ queue: QueueCounts }>(() => repo.retryAll(), at('system.queue.retried'))
  const forget = (uuid: string) => run<{ queue: QueueCounts }>(() => repo.forgetJob(uuid), at('system.queue.deleted'))
  const flush = () => run<{ queue: QueueCounts }>(() => repo.flushJobs(), at('system.queue.deleted'))

  return { info, jobs, loading, error, busy, load, clearCache, retry, retryAll, forget, flush }
}
