// دسترسی به API مدیریت آهنگ‌های تمرین (/api/admin/songs)
import type { BlogLocale } from '~/repositories/blog'

export type SongCategory = 'kids' | 'classical' | 'holiday'
export const SONG_CATEGORIES: readonly SongCategory[] = ['kids', 'classical', 'holiday']
export type SongLevel = 1 | 2 | 3

export interface SongRow {
  id: number
  sortOrder: number
  /** false = پیش‌نویس؛ توی سایت نشون داده نمی‌شه */
  isPublished: boolean
  /** عنوان اولین زبان موجود (fa، en، ar، tr) */
  title: string
  composer: string
  level: SongLevel
  category: SongCategory
  bpm: number
  noteCount: number
}

export type SongTitles = Partial<Record<BlogLocale, string>>

export interface SongDetail extends SongRow {
  titles: SongTitles
  beatsPerBar: number
  pickup: number
  /** نت‌های دست راست و چپ، با نوشتار utils/songNotation.ts */
  right: string
  left: string
}

export interface SongSaveBody extends Record<string, unknown> {
  isPublished: boolean
  titles: SongTitles
  composer: string
  level: SongLevel
  category: SongCategory
  bpm: number
  beatsPerBar: number
  pickup: number
  right: string
  left: string
}

export function useSongsRepository() {
  const api = useAdminApi()
  return {
    list: () => api.get<{ data: SongRow[] }>('/songs'),
    get: (id: string | number) => api.get<{ item: SongDetail }>(`/songs/${id}`),
    create: (body: SongSaveBody) => api.post<{ item: SongDetail }>('/songs', body),
    update: (id: string | number, body: SongSaveBody) => api.put<{ item: SongDetail }>(`/songs/${id}`, body),
    remove: (id: string | number) => api.delete<null>(`/songs/${id}`),
    reorder: (ids: number[]) => api.put<null>('/songs/order', { ids }),
  }
}
