import type { CouponRow } from '~/repositories/coupons'
import { useCouponRepository } from '~/repositories/coupons'

/** فهرست کدهای تخفیف (همه با هم؛ تعدادشون کمه و صفحه‌بندی لازم نیست) */
export function useCouponList() {
  const { errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useCouponRepository()

  const items = ref<CouponRow[]>([])
  const loading = ref(true)
  const error = ref('')

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.list()
    loading.value = false
    if (res.ok && res.data) items.value = res.data.data
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  return { items, loading, error, load }
}
