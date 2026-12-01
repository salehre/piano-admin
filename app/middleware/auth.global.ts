// گارد همه‌ی صفحه‌ها (پنل SPA هست، پس فقط روی کلاینت اجرا می‌شه):
//   ورودنکرده → /login | وارد ولی نه ادمین/پشتیبان → /forbidden | ادمین/پشتیبان → آزاد
// حتی اگه کسی این گارد رو دور بزنه، همه‌ی داده‌ها از /api/admin میان و اون‌جا نقش سمت سرور چک می‌شه.
export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAdminAuth()
  await auth.init()

  const loggedIn = !!auth.user.value
  const staff = auth.isStaff.value

  if (to.path === '/login') return staff ? navigateTo('/') : undefined
  if (!loggedIn) {
    return navigateTo({ path: '/login', query: to.fullPath !== '/' ? { redirect: to.fullPath } : undefined })
  }
  if (to.path === '/forbidden') return staff ? navigateTo('/') : undefined
  if (!staff) return navigateTo('/forbidden')
})
