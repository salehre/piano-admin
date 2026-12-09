// دسترسی به API مدیریت درس‌های مسیر یادگیری (/api/admin/lessons)
import type { BlogLocale } from '~/repositories/blog'

export type StepKind = 'info' | 'seq' | 'chord' | 'read' | 'pedal' | 'quiz'
export const STEP_KINDS: readonly StepKind[] = ['info', 'seq', 'chord', 'read', 'pedal', 'quiz']
export type Clef = 'treble' | 'bass'

/** متن به تفکیک زبان؛ زبانی که خالیه اصلاً نمی‌آد */
export type LocaleText = Partial<Record<BlogLocale, string>>

export interface LessonStepData {
  kind: StepKind
  text: LocaleText
  /** نت‌های مرحله‌های نواختنی (seq، chord، read، pedal) */
  notes: string[]
  /** حامل: برای نت‌خوانی لازمه، برای بقیه اختیاری. نت و طول نت‌ها (ضرب) هم اختیاریه */
  staff: { clef: Clef; notes?: string[]; beats?: number[] } | null
  /** گزینه‌ی اول همیشه جواب درسته */
  quiz: { options: LocaleText[] } | null
}

export interface LessonRow {
  id: number
  sortOrder: number
  /** false = پیش‌نویس؛ توی سایت نشون داده نمی‌شه */
  isPublished: boolean
  title: string
  /** زبان‌هایی که عنوان دارن */
  locales: BlogLocale[]
  stepCount: number
}

export interface LessonDetail extends LessonRow {
  titles: LocaleText
  descs: LocaleText
  steps: LessonStepData[]
}

export interface LessonSaveBody extends Record<string, unknown> {
  isPublished: boolean
  titles: LocaleText
  descs: LocaleText
  steps: LessonStepData[]
}

export function useLessonsRepository() {
  const api = useAdminApi()
  return {
    list: () => api.get<{ data: LessonRow[] }>('/lessons'),
    get: (id: string | number) => api.get<{ item: LessonDetail }>(`/lessons/${id}`),
    create: (body: LessonSaveBody) => api.post<{ item: LessonDetail }>('/lessons', body),
    update: (id: string | number, body: LessonSaveBody) => api.put<{ item: LessonDetail }>(`/lessons/${id}`, body),
    remove: (id: string | number) => api.delete<null>(`/lessons/${id}`),
    reorder: (ids: number[]) => api.put<null>('/lessons/order', { ids }),
  }
}
