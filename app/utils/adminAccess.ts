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
  /** زیرمنو: اگه باشه، آیتم یک گروه بازشونده‌ست (خودش صفحه نیست) و نقش‌های بالا برای کل گروهه */
  children?: readonly { path: string; label: string }[]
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
    path: '/orders',
    label: 'nav.orders',
    icon: '<path d="M6 3h12l2 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7z"/><path d="M4 7h16M9 11a3 3 0 0 0 6 0"/>',
    roles: ['admin'],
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
    path: '/gateways',
    label: 'nav.gateways',
    icon: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>',
    roles: ['admin'],
    children: [
      { path: '/gateways/payment', label: 'nav.gatewayPayment' },
      { path: '/gateways/sms', label: 'nav.gatewaySms' },
    ],
  },
  {
    path: '/blog',
    label: 'nav.blog',
    icon: '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>',
    roles: ['admin'],
    children: [
      { path: '/blog', label: 'nav.blogPosts' },
      { path: '/blog/categories', label: 'nav.blogCategories' },
      { path: '/blog/tags', label: 'nav.blogTags' },
      { path: '/blog/comments', label: 'nav.blogComments' },
    ],
  },
  {
    path: '/faq',
    label: 'nav.faq',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7"/><path d="M12 17h.01"/>',
    roles: ['admin'],
  },
  {
    path: '/coupons',
    label: 'nav.coupons',
    icon: '<path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z"/><path d="M7 7h.01"/>',
    roles: ['admin'],
  },
  {
    path: '/site',
    label: 'nav.site',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    roles: ['admin'],
    children: [
      { path: '/site/contact', label: 'nav.siteContact' },
      { path: '/site/terms', label: 'nav.pageTerms' },
      { path: '/site/privacy', label: 'nav.pagePrivacy' },
      { path: '/site/about', label: 'nav.pageAbout' },
      { path: '/site/messages', label: 'nav.siteMessages' },
      { path: '/site/announcement', label: 'nav.siteAnnouncement' },
      { path: '/site/maintenance', label: 'nav.siteMaintenance' },
    ],
  },
  {
    path: '/songs',
    label: 'nav.songs',
    icon: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    roles: ['admin'],
  },
  {
    path: '/lessons',
    label: 'nav.lessons',
    icon: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21a2 2 0 0 1 2-2h13"/><path d="M9 8h6"/>',
    roles: ['admin'],
  },
  {
    path: '/analytics',
    label: 'nav.analytics',
    icon: '<path d="M3 3v18h18"/><path d="M7 15v3M12 9v9M17 12v6"/>',
    roles: ['admin'],
  },
  {
    path: '/settings',
    label: 'nav.settings',
    icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    roles: ['admin', 'support'],
  },
  {
    path: '/logs',
    label: 'nav.logs',
    icon: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    roles: ['admin'],
  },
  {
    path: '/gameplay',
    label: 'nav.gameplay',
    icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    roles: ['admin'],
  },
  {
    path: '/staff',
    label: 'nav.staff',
    icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
    roles: ['admin'],
  },
  {
    path: '/system',
    label: 'nav.system',
    icon: '<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 7h.01M7 17h.01"/>',
    roles: ['admin'],
  }
]

export function navFor(status: string | null | undefined): AdminNavItem[] {
  return ADMIN_NAV.filter((item) => isStaffStatus(status) && item.roles.includes(status))
}