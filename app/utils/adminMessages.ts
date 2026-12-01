// متن‌های پنل (فارسی و انگلیسی). پارامتر توی متن: {name}
// کلیدهای خطای بک‌اند (admin.errors.*، auth.errors.* و ...) هم این‌جان؛ کلید ناشناخته → پیام عمومی.

export type AdminLang = 'fa' | 'en'

const en = {
  'app.name': 'Piano admin',

  'nav.dashboard': 'Dashboard',
  'nav.menu': 'Menu',
  'nav.backToSite': 'Back to site',
  'nav.logout': 'Log out',
  'nav.language': 'Language',

  'status.user': 'User',
  'status.support': 'Support',
  'status.admin': 'Admin',

  'login.title': 'Sign in to the admin panel',
  'login.subtitle': 'Use your account phone number and password.',
  'login.phone': 'Phone number',
  'login.phonePlaceholder': '09123456789',
  'login.password': 'Password',
  'login.submit': 'Sign in',
  'login.submitting': 'Signing in…',

  'forbidden.title': 'No access to the panel',
  'forbidden.text': 'This account is not an admin or support account. Log out and sign in with another account.',

  'dashboard.title': 'Dashboard',
  'dashboard.subtitle': 'A quick look at how the site is doing.',
  'dashboard.updatedAt': 'Updated {time}',
  'dashboard.refresh': 'Refresh',
  'dashboard.stats.users': 'Total users',
  'dashboard.stats.newUsers': 'New users (7 days)',
  'dashboard.stats.premium': 'Active premium',
  'dashboard.stats.staff': 'Staff accounts',
  'dashboard.stats.contact': 'Contact messages',
  'dashboard.stats.club': 'Club members',
  'dashboard.stats.clubConfirmed': '{count} confirmed',

  'common.loading': 'Loading…',
  'common.retry': 'Try again',

  'admin.errors.forbidden': 'You do not have access to this section.',
  'admin.errors.unauthenticated': 'Please sign in again.',
  'auth.errors.incorrectPassword': 'Phone number or password is incorrect.',
  'auth.errors.login': 'Sign-in failed. Please try again.',
  'auth.validation.phoneRequired': 'Enter your phone number.',
  'auth.validation.phoneInvalid': 'Enter a valid phone number (like 09123456789).',
  'auth.validation.passwordRequired': 'Enter your password.',
  'errors.network': 'Could not reach the server. Check your connection and try again.',
  'errors.tooMany': 'Too many requests. Please wait a moment.',
  'errors.generic': 'Something went wrong. Please try again.',
} as const

export type AdminMessageKey = keyof typeof en

const fa: Record<AdminMessageKey, string> = {
  'app.name': 'پنل مدیریت پیانو',

  'nav.dashboard': 'داشبورد',
  'nav.menu': 'منو',
  'nav.backToSite': 'بازگشت به سایت',
  'nav.logout': 'خروج',
  'nav.language': 'زبان',

  'status.user': 'کاربر',
  'status.support': 'پشتیبان',
  'status.admin': 'ادمین',

  'login.title': 'ورود به پنل مدیریت',
  'login.subtitle': 'با شماره موبایل و رمز حساب خودت وارد شو.',
  'login.phone': 'شماره موبایل',
  'login.phonePlaceholder': '09123456789',
  'login.password': 'رمز عبور',
  'login.submit': 'ورود',
  'login.submitting': 'در حال ورود…',

  'forbidden.title': 'دسترسی به پنل ندارید',
  'forbidden.text': 'این حساب ادمین یا پشتیبان نیست. خارج شوید و با حساب دیگری وارد شوید.',

  'dashboard.title': 'داشبورد',
  'dashboard.subtitle': 'نگاه سریع به وضعیت سایت.',
  'dashboard.updatedAt': 'به‌روزرسانی: {time}',
  'dashboard.refresh': 'تازه‌سازی',
  'dashboard.stats.users': 'کل کاربران',
  'dashboard.stats.newUsers': 'کاربران جدید (۷ روز)',
  'dashboard.stats.premium': 'پریمیوم فعال',
  'dashboard.stats.staff': 'حساب‌های تیم (ادمین و پشتیبان)',
  'dashboard.stats.contact': 'پیام‌های تماس',
  'dashboard.stats.club': 'اعضای باشگاه',
  'dashboard.stats.clubConfirmed': '{count} تأییدشده',

  'common.loading': 'در حال بارگذاری…',
  'common.retry': 'تلاش دوباره',

  'admin.errors.forbidden': 'به این بخش دسترسی ندارید.',
  'admin.errors.unauthenticated': 'لطفاً دوباره وارد شوید.',
  'auth.errors.incorrectPassword': 'شماره موبایل یا رمز عبور درست نیست.',
  'auth.errors.login': 'ورود انجام نشد. دوباره تلاش کنید.',
  'auth.validation.phoneRequired': 'شماره موبایل را وارد کنید.',
  'auth.validation.phoneInvalid': 'شماره موبایل معتبر وارد کنید (مثل 09123456789).',
  'auth.validation.passwordRequired': 'رمز عبور را وارد کنید.',
  'errors.network': 'ارتباط با سرور برقرار نشد. اینترنت را بررسی و دوباره تلاش کنید.',
  'errors.tooMany': 'درخواست‌ها زیاد بود. کمی صبر کنید.',
  'errors.generic': 'مشکلی پیش آمد. دوباره تلاش کنید.',
}

export const ADMIN_MESSAGES: Record<AdminLang, Record<AdminMessageKey, string>> = { en, fa }
