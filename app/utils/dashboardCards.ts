import type { DashboardStats } from '~/repositories/stats'

// تعریف کارت‌های داشبورد به‌صورت داده؛ کارت جدید = یک آیتم این‌جا + کلیدهای متنش توی i18n.
export interface DashboardCardDef {
  key: string
  /** کلید i18n */
  label: string
  /** محتوای <svg>؛ فقط رشته‌ی ثابت */
  icon: string
  value: (s: DashboardStats) => number
  hint?: { key: string; count: (s: DashboardStats) => number }
}

export const DASHBOARD_CARDS: readonly DashboardCardDef[] = [
  {
    key: 'users',
    label: 'dashboard.stats.users',
    icon: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M21.5 20a6.5 6.5 0 0 0-4-6"/>',
    value: (s) => s.users.total,
  },
  {
    key: 'new',
    label: 'dashboard.stats.newUsers',
    icon: '<circle cx="10" cy="8" r="3.5"/><path d="M3 20a7 7 0 0 1 14 0"/><path d="M19 8v6M16 11h6"/>',
    value: (s) => s.users.new7d,
  },
  {
    key: 'premium',
    label: 'dashboard.stats.premium',
    icon: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    value: (s) => s.premiumActive,
  },
  {
    key: 'staff',
    label: 'dashboard.stats.staff',
    icon: '<path d="M12 3 4 6v6c0 4.5 3.2 7.8 8 9 4.8-1.2 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    value: (s) => s.users.staff,
  },
  {
    key: 'contact',
    label: 'dashboard.stats.contact',
    icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    value: (s) => s.contactMessages,
    hint: { key: 'dashboard.stats.contactUnread', count: (s) => s.contactUnread },
  },
  {
    key: 'club',
    label: 'dashboard.stats.club',
    icon: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    value: (s) => s.club.total,
    hint: { key: 'dashboard.stats.clubConfirmed', count: (s) => s.club.confirmed },
  },
]