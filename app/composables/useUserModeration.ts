import type { AdminUserDetail } from '~/repositories/users'
import type { ResetScope, UserActivity, UserRecording } from '~/repositories/userModeration'
import { useUserModerationRepository } from '~/repositories/userModeration'
import type { ApiResponse } from '~/utils/apiClient'
import { useNotify } from './useNotify'

/**
 * مدیریت یک کاربر از صفحه‌ی جزئیاتش: خلاصه‌ی فعالیت، مسدود/آزاد کردن، خروج از همه‌ی دستگاه‌ها،
 * پاک کردن پیشرفت و ضبط‌ها (شنیدن و حذف). onUser وقتی کاربر عوض شد (مسدود/آزاد) صدا زده می‌شه.
 */
export function useUserModeration(id: string, onUser: (user: AdminUserDetail) => void) {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useUserModerationRepository()
  const notify = useNotify()

  const activity = ref<UserActivity | null>(null)
  const activityLoading = ref(true)
  const activityError = ref('')

  const recordings = ref<UserRecording[]>([])
  const recordingsLoading = ref(false)
  const recordingsError = ref('')

  const busy = ref(false)

  async function loadActivity() {
    activityLoading.value = true
    activityError.value = ''
    const res = await repo.activity(id)
    activityLoading.value = false
    if (res.ok && res.data) activity.value = res.data.activity
    else if (!auth.onUnauthorized(res.status)) activityError.value = errorText(res)
  }

  async function loadRecordings() {
    recordingsLoading.value = true
    recordingsError.value = ''
    const res = await repo.recordings(id)
    recordingsLoading.value = false
    if (res.ok && res.data) recordings.value = res.data.data
    else if (!auth.onUnauthorized(res.status)) recordingsError.value = errorText(res)
  }

  /** اجرای یک عملیات نوشتنی با قفل busy و اعلان موفقیت/خطا؛ true یعنی موفق */
  async function run<T>(action: () => Promise<ApiResponse<T>>, success: (data: T | null) => string, onData?: (data: T) => void): Promise<boolean> {
    if (busy.value) return false
    busy.value = true
    const res = await action()
    busy.value = false
    if (res.ok) {
      if (res.data && onData) onData(res.data)
      notify.success(success(res.data ?? null))
      return true
    }
    if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
    return false
  }

  const block = (reason: string) =>
    run(
      () => repo.block(id, reason.trim() || null),
      () => at('userModeration.moderation.blocked'),
      (d) => onUser(d.user),
    )

  const unblock = () =>
    run(
      () => repo.unblock(id),
      () => at('userModeration.moderation.unblocked'),
      (d) => onUser(d.user),
    )

  const logoutEverywhere = async () => {
    const ok = await run(
      () => repo.logoutEverywhere(id),
      (d) => at('userModeration.moderation.loggedOut', { count: d?.sessionsRemoved ?? 0 }),
    )
    if (ok) void loadActivity()
    return ok
  }

  const resetProgress = (scopes: ResetScope[]) =>
    run(
      () => repo.resetProgress(id, scopes),
      () => at('userModeration.moderation.resetDone'),
      (d) => {
        activity.value = d.activity
      },
    )

  // ---- شنیدن ضبط‌ها ----
  const playing = reactive({ id: '' as string, url: '', loading: false })

  function stopPlayback() {
    if (playing.url) URL.revokeObjectURL(playing.url)
    playing.id = ''
    playing.url = ''
    playing.loading = false
  }

  async function play(rec: UserRecording) {
    if (playing.loading) return
    stopPlayback()
    playing.id = rec.id
    playing.loading = true
    const blob = await repo.recordingBlob(id, rec.id)
    // کاربر وسط دانلود ضبط دیگه‌ای رو زده باشه، این جواب دور ریخته می‌شه
    if (playing.id !== rec.id) return
    playing.loading = false
    if (!blob || blob.size === 0) {
      playing.id = ''
      notify.error(at('userModeration.recordings.loadFailed'))
      return
    }
    playing.url = URL.createObjectURL(blob)
  }

  async function deleteRecording(rec: UserRecording) {
    if (playing.id === rec.id) stopPlayback()
    const ok = await run(
      () => repo.deleteRecording(id, rec.id),
      () => at('userModeration.recordings.deleted'),
    )
    if (ok) {
      recordings.value = recordings.value.filter((r) => r.id !== rec.id)
      void loadActivity()
    }
  }

  onBeforeUnmount(stopPlayback)

  return { activity, activityLoading, activityError, recordings, recordingsLoading, recordingsError, busy, playing, loadActivity, loadRecordings, block, unblock, logoutEverywhere, resetProgress, play, stopPlayback, deleteRecording }
}
