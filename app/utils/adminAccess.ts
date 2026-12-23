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

export type StaffRole = 'support' | 'admin'

export interface AdminNavChild {
  path: string
  label: string
  /** اگه نباشه، همون نقش‌های گروه */
  roles?: readonly StaffRole[]
}

export interface AdminNavItem {
  /** مسیر صفحه (pages/users.vue → '/users'). برای گروه‌هایی که زیرصفحه‌هاشون مسیر مشترک ندارن، فقط یک شناسه‌ی یکتاست (مثل 'users-group') */
  path: string
  /** کلید i18n (nav.*) */
  label: string
  /** محتوای <svg> (فقط رشته‌ی ثابت، نه ورودی کاربر) */
  icon: string
  /** کدوم نقش‌ها این آیتم رو توی منو می‌بینن */
  roles: readonly StaffRole[]
  /** شماره‌ی دسته؛ توی منو بین دسته‌های مختلف خط جداکننده می‌افته */
  section: number
  /** زیرمنو: اگه باشه، آیتم یک گروه بازشونده‌ست (خودش صفحه نیست) و نقش‌های بالا برای کل گروهه */
  children?: readonly AdminNavChild[]
}

// بخش جدید = یک آیتم این‌جا + یک پوشه توی app/pages + کلیدهای متنش توی i18n/locales (جزئیات: ARCHITECTURE.md)
export const ADMIN_NAV: readonly AdminNavItem[] = [
  {
    path: '/',
    label: 'nav.dashboard',
    icon: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    roles: ['admin', 'support'],
    section: 1,
  },
  {
    path: 'users-group',
    label: 'nav.groupUsers',
    icon: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M21.5 20a6.5 6.5 0 0 0-4-6"/>',
    roles: ['admin', 'support'],
    section: 1,
    children: [
      { path: '/users', label: 'nav.users' },
      { path: '/staff', label: 'nav.staff', roles: ['admin'] },
      { path: '/messages', label: 'nav.messages' },
      { path: '/club', label: 'nav.club' },
    ],
  },
  {
    path: 'sales-group',
    label: 'nav.groupSales',
    icon: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6.5 15h4"/>',
    roles: ['admin', 'support'],
    section: 1,
    children: [
      { path: '/orders', label: 'nav.orders', roles: ['admin'] },
      { path: '/subscriptions', label: 'nav.subscriptions' },
      { path: '/coupons', label: 'nav.coupons', roles: ['admin'] },
    ],
  },
  {
    path: '/gateways',
    label: 'nav.gateways',
    icon: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>',
    roles: ['admin'],
    section: 4,
    children: [
      { path: '/gateways/payment', label: 'nav.gatewayPayment' },
      { path: '/gateways/sms', label: 'nav.gatewaySms' },
    ],
  },
  {
    path: '/site',
    label: 'nav.site',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    roles: ['admin'],
    section: 2,
    children: [
      { path: '/site/contact', label: 'nav.siteContact' },
      { path: '/site/terms', label: 'nav.pageTerms' },
      { path: '/site/privacy', label: 'nav.pagePrivacy' },
      { path: '/site/about', label: 'nav.pageAbout' },
      { path: '/site/messages', label: 'nav.siteMessages' },
      { path: '/site/announcement', label: 'nav.siteAnnouncement' },
    ],
  },
  {
    path: '/blog',
    label: 'nav.blog',
    icon: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>',
    roles: ['admin'],
    section: 2,
    children: [
      { path: '/blog', label: 'nav.blogPosts' },
      { path: '/blog/categories', label: 'nav.blogCategories' },
      { path: '/blog/tags', label: 'nav.blogTags' },
      { path: '/blog/comments', label: 'nav.blogComments' },
    ],
  },
  {
    path: '/songs',
    label: 'nav.songs',
    icon: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    roles: ['admin'],
    section: 3,
  },
  {
    path: '/lessons',
    label: 'nav.lessons',
    icon: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 1 2-2h13"/><path d="M9 8h6"/>',
    roles: ['admin'],
    section: 3,
  },
  {
    path: '/gameplay',
    label: 'nav.gameplay',
    icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    roles: ['admin'],
    section: 3,
  },
  {
    path: '/analytics',
    label: 'nav.analytics',
    icon: '<path d="M3 3v18h18"/><path d="M7 15v3M12 9v9M17 12v6"/>',
    roles: ['admin'],
    section: 4,
  },
  {
    path: '/faq',
    label: 'nav.faq',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7"/><path d="M12 17h.01"/>',
    roles: ['admin'],
    section: 2,
  },
  {
    path: 'settings-group',
    label: 'nav.settings',
    icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    roles: ['admin', 'support'],
    section: 4,
    children: [
      { path: '/settings', label: 'nav.appearance' },
      { path: '/logs', label: 'nav.logs', roles: ['admin'] },
      { path: '/system', label: 'nav.system', roles: ['admin'] },
      { path: '/site/maintenance', label: 'nav.siteMaintenance', roles: ['admin'] },
    ],
  },
]

/** منوی مخصوص هر نقش. گروهی که فقط یک زیرصفحه‌ی قابل دیدن داره، به یک لینک ساده تبدیل می‌شه */
export function navFor(status: string | null | undefined): AdminNavItem[] {
  if (!isStaffStatus(status)) return []
  return ADMIN_NAV.filter((item) => item.roles.includes(status)).flatMap((item) => {
    if (!item.children) return [item]
    const children = item.children.filter((child) => !child.roles || child.roles.includes(status))
    const [first] = children
    if (!first) return []
    if (children.length === 1) return [{ ...item, path: first.path, label: first.label, children: undefined }]
    return [{ ...item, children }]
  })
}
