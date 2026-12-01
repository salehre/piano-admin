/** سطح دسترسی کاربر واردشده؛ ادمین همه‌چیز، پشتیبان فقط مشاهده. (سمت سرور هم چک می‌شه) */
export function useAdminPermissions() {
  const auth = useAdminAuth()
  const isAdmin = computed(() => auth.user.value?.status === 'admin')
  return { isAdmin }
}