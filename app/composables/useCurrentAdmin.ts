/** اطلاعات نمایشی کاربر واردشده (نام، نقش، حرف اول آواتار) */
export function useCurrentAdmin() {
  const { at } = useAdminT()
  const auth = useAdminAuth()

  const who = computed(() => auth.user.value?.profile?.displayName?.trim() || auth.user.value?.phone || '')
  const statusLabel = computed(() => {
    const s = auth.user.value?.status
    return s === 'admin' || s === 'support' ? at(`status.${s}`) : ''
  })
  const initial = computed(() => who.value.charAt(0) || at('app.name').charAt(0))

  return { who, statusLabel, initial }
}