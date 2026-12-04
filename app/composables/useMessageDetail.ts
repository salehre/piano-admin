import type { ContactMessageDetail } from '~/repositories/contactMessages'
import { useContactMessagesRepository } from '~/repositories/contactMessages'
import { useNotify } from './useNotify'

/** صفحه‌ی یک پیام تماس: خوندن (و خودکار «خوانده» شدن)، علامت خوانده/نخوانده و حذف */
export function useMessageDetail(id: string) {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useContactMessagesRepository()
  const notify = useNotify()

  const message = ref<ContactMessageDetail | null>(null)
  const loading = ref(true)
  const error = ref('')
  const notFound = ref(false)
  const busy = ref(false)

  async function load() {
    loading.value = true
    error.value = ''
    notFound.value = false
    const res = await repo.get(id)
    loading.value = false
    if (res.ok && res.data) {
      message.value = res.data.message
      // باز‌کردن پیام یعنی خونده‌شدنش (بی‌صدا؛ اگه ناموفق بود، فقط نخونده می‌مونه)
      if (!res.data.message.read) {
        const marked = await repo.setRead(id, true)
        if (marked.ok && marked.data) message.value = marked.data.message
      }
    } else if (res.status === 404) notFound.value = true
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  async function toggleRead() {
    if (busy.value || !message.value) return
    busy.value = true
    const res = await repo.setRead(id, !message.value.read)
    busy.value = false
    if (res.ok && res.data) {
      message.value = res.data.message
      notify.success(res.data.message.read ? at('messages.detail.markedRead') : at('messages.detail.markedUnread'))
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  async function remove() {
    if (busy.value) return
    busy.value = true
    const res = await repo.remove(id)
    busy.value = false
    if (res.ok) {
      notify.success(at('messages.detail.deleted'))
      await navigateTo('/messages')
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  /** لینک پاسخ با ایمیل (برنامه‌ی ایمیل کاربر باز می‌شه)؛ موضوع و گیرنده رو encode می‌کنه */
  const replyHref = computed(() => {
    if (!message.value) return ''
    const subject = at('messages.detail.replyPrefix', { subject: message.value.subject })
    return `mailto:${encodeURIComponent(message.value.email)}?subject=${encodeURIComponent(subject)}`
  })

  return { message, loading, error, notFound, busy, replyHref, load, toggleRead, remove }
}