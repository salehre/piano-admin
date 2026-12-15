// دسترسی به API مدیریت کاربر (/api/admin/users/{id}/...): مسدود/آزاد کردن، خروج از همه‌ی دستگاه‌ها،
// خلاصه‌ی فعالیت، پاک کردن پیشرفت و ضبط‌ها. به‌جز خلاصه‌ی فعالیت، فقط ادمین.
import type { AdminUserDetail } from '~/repositories/users'

export const RESET_SCOPES = ['learning', 'practice', 'scores'] as const
export type ResetScope = (typeof RESET_SCOPES)[number]

export interface UserActivity {
  practice: { days: number; totalMinutes: number; lastDay: string | null; xp: number }
  learning: { lessonsCompleted: number; earRounds: number; earAnswered: number; earCorrect: number }
  songs: { scores: number; favorites: number; imported: number }
  recordings: number
  /** null یعنی سرور نشست‌ها رو توی دیتابیس نگه نمی‌داره */
  sessions: { active: number | null; lastActiveAt: string | null }
}

export interface UserRecording {
  id: string
  name: string
  createdAt: string | null
  durationMs: number
  noteCount: number
  hasAudio: boolean
}

export function useUserModerationRepository() {
  const api = useAdminApi()
  const base = () => String(useRuntimeConfig().public.apiBase).replace(/\/+$/, '')
  return {
    activity: (id: string | number) => api.get<{ activity: UserActivity }>(`/users/${id}/activity`),
    block: (id: string | number, reason: string | null) => api.post<{ user: AdminUserDetail }>(`/users/${id}/block`, { reason }),
    unblock: (id: string | number) => api.post<{ user: AdminUserDetail }>(`/users/${id}/unblock`),
    logoutEverywhere: (id: string | number) => api.post<{ sessionsRemoved: number }>(`/users/${id}/logout`),
    resetProgress: (id: string | number, scopes: ResetScope[]) => api.post<{ activity: UserActivity }>(`/users/${id}/reset-progress`, { scopes }),
    recordings: (id: string | number) => api.get<{ data: UserRecording[] }>(`/users/${id}/recordings`),
    deleteRecording: (id: string | number, recId: string) => api.delete<null>(`/users/${id}/recordings/${encodeURIComponent(recId)}`),
    /** صدای ضبط به‌صورت Blob (فایل پشت نشست ادمینه، پس مستقیم توی <audio src> نمی‌شه گذاشتش)؛ null یعنی نیومد */
    async recordingBlob(id: string | number, recId: string): Promise<Blob | null> {
      try {
        return await $fetch<Blob>(`${base()}/api/admin/users/${id}/recordings/${encodeURIComponent(recId)}/audio`, { credentials: 'include', responseType: 'blob' })
      } catch {
        return null
      }
    },
  }
}
