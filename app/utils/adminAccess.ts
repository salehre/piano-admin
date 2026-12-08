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
  {
    path: '/subscriptions',
    label: 'nav.subscriptions',
    icon: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6.5 15h4"/>',
    roles: ['admin', 'support'],
  },
  {
    path: '/messages',
    label: 'nav.messages',
    icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    roles: ['admin', 'support'],
  },
  {
    path: '/club',
    label: 'nav.club',
    icon: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    roles: ['admin', 'support'],
  },
  {
    path: '/blog',
    label: 'nav.blog',
    icon: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>',
    roles: ['admin'],
  },
  {
    path: '/faq',
    label: 'nav.faq',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7"/><path d="M12 17h.01"/>',
    roles: ['admin'],
  },
]

export function navFor(status: string | null | undefined): AdminNavItem[] {
  return ADMIN_NAV.filter((item) => isStaffStatus(status) && item.roles.includes(status))
}