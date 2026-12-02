// دسترسی به API اعضای باشگاه (/api/admin/club-members)
import type { ListMeta } from '~/repositories/users'

export interface ClubMemberRow {
  id: number
  email: string
  confirmed: boolean
  confirmedAt: string | null
  createdAt: string
}

export interface ClubListQuery {
  q?: string
  status?: string
  page?: number
}

export interface ClubListResponse {
  data: ClubMemberRow[]
  meta: ListMeta
  summary: { total: number; confirmed: number; pending: number }
}

function toQueryString(query: ClubListQuery): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export type CsvResult = { ok: true; blob: Blob } | { ok: false; status: number }

export function useClubMembersRepository() {
  const api = useAdminApi()
  const apiBase = (useRuntimeConfig().public.apiBase as string).replace(/\/+$/, '')

  return {
    list: (query: ClubListQuery) => api.get<ClubListResponse>(`/club-members${toQueryString(query)}`),
    remove: (id: string | number) => api.delete<null>(`/club-members/${id}`),
    /** فایل CSV رو (با همون فیلترها) به‌صورت Blob برمی‌گردونه؛ دانلود توسط composable انجام می‌شه */
    async exportCsv(query: Pick<ClubListQuery, 'q' | 'status'>): Promise<CsvResult> {
      try {
        const blob = await $fetch<Blob>(`${apiBase}/api/admin/club-members/export${toQueryString(query)}`, {
          credentials: 'include',
          responseType: 'blob',
          headers: { Accept: 'text/csv' },
        })
        return { ok: true, blob }
      } catch (e) {
        return { ok: false, status: (e as { response?: { status?: number } }).response?.status ?? 0 }
      }
    },
  }
}