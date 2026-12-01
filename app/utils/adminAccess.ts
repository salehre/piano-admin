// نقش‌ها و منوی پنل. هیچ وابستگی به Nuxt/Vue نداره.
// دسترسی واقعی سمت سرور چک می‌شه (middleware status:admin,support روی /api/admin)؛ این‌جا فقط تعیین می‌کنیم UI چی رو نشون بده.

export type UserStatus = 'user' | 'support' | 'admin'

export function isStaffStatus(status: string | null | undefined): status is 'support' | 'admin' {
  return status === 'support' || status === 'admin'
}

export interface AuthUser {
  id: string
  phone: string
  status?: UserStatus
  profile: { displayName: string }
}

export interface AdminNavItem {
  /** مسیر صفحه (pages/users.vue → '/users') */
  path: string
  /** کلید i18n (nav.*) */
  label: string
  /** محتوای <svg> (فقط رشته‌ی ثابت، نه ورودی کاربر) */
  icon: string
  /** کدوم نقش‌ها این آیتم رو توی منو می‌بینن */
  roles: readonly ('support' | 'admin')[]
}

// بخش جدید = یک آیتم این‌جا + یک پوشه توی app/pages + کلیدهای متنش توی i18n/locales (جزئیات: ARCHITECTURE.md)
export const ADMIN_NAV: readonly AdminNavItem[] = [
  {
    path: '/',
    label: 'nav.dashboard',
    icon: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    roles: ['admin', 'support'],
  },
  {
    path: '/users',
    label: 'nav.users',
    icon: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M21.5 20a6.5 6.5 0 0 0-4-6"/>',
    roles: ['admin', 'support'],
  },
]

export function navFor(status: string | null | undefined): AdminNavItem[] {
  return ADMIN_NAV.filter((item) => isStaffStatus(status) && item.roles.includes(status))
}