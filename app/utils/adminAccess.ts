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
  /** کلید متن توی utils/adminMessages.ts */
  label: 'nav.dashboard'
  /** محتوای <svg> (فقط رشته‌ی ثابت، نه ورودی کاربر) */
  icon: string
  /** کدوم نقش‌ها این آیتم رو توی منو می‌بینن */
  roles: readonly ('support' | 'admin')[]
}

// بخش جدید = یک آیتم این‌جا + یک فایل توی app/pages + کلیدهای متنش توی adminMessages.ts
// (وقتی بخش اضافه شد، نوع label رو به union کلیدهای nav.* گسترش بده)
export const ADMIN_NAV: readonly AdminNavItem[] = [
  {
    path: '/',
    label: 'nav.dashboard',
    icon: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    roles: ['admin', 'support'],
  },
]

export function navFor(status: string | null | undefined): AdminNavItem[] {
  return ADMIN_NAV.filter((item) => isStaffStatus(status) && item.roles.includes(status))
}
