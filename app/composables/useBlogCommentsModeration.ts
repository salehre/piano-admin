import type { BlogCommentRow, BlogCommentStatus } from '~/repositories/blogComments'
import { useBlogCommentsRepository } from '~/repositories/blogComments'
import { useNotify } from './useNotify'

/** صف تأیید نظرهای بلاگ: تغییر وضعیت و حذف یک نظر (فهرست و صفحه‌بندی از usePagedList میاد) */
export function useBlogCommentsModeration(reload: () => Promise<void>) {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useBlogCommentsRepository()
  const notify = useNotify()

  /** شناسه‌ی نظری که الان درخواستش در حال انجامه */
  const busyId = ref<number | null>(null)

  async function setStatus(comment: BlogCommentRow, status: BlogCommentStatus) {
    if (busyId.value !== null) return
    busyId.value = comment.id
    const res = await repo.setStatus(comment.id, status)
    busyId.value = null
    if (res.ok) {
      notify.success(at(`blogComments.done.${status}`))
      await reload()
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  async function remove(comment: BlogCommentRow) {
    if (busyId.value !== null) return
    busyId.value = comment.id
    const res = await repo.remove(comment.id)
    busyId.value = null
    if (res.ok) {
      notify.success(at('blogComments.done.deleted'))
      await reload()
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  return { busyId, setStatus, remove }
}
