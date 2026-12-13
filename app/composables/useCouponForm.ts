import type { CouponLimits, CouponPeriod, CouponRow, CouponSaveBody, CouponType } from '~/repositories/coupons'
import { useCouponRepository } from '~/repositories/coupons'
import { parseWholeNumber } from '~/utils/numberInput'
import { useNotify } from './useNotify'

// مقدارهای پیش‌فرضِ صفحه (تا وقتی سرور محدوده‌ها رو بفرسته)؛ همون CouponRules بک‌اند
const FALLBACK_LIMITS: CouponLimits = {
  code: { min: 3, max: 30 },
  percent: { min: 1, max: 99 },
  fixed: { min: 1000, max: 100_000_000 },
  maxUses: 1_000_000,
  perUser: 100,
  note: 200,
}

const PERSIAN_ZERO = 0x06f0
const ARABIC_ZERO = 0x0660
const latinDigits = (raw: string) =>
  raw.replace(/[۰-۹٠-٩]/g, (ch) => {
    const code = ch.charCodeAt(0)
    return String(code >= PERSIAN_ZERO && code <= PERSIAN_ZERO + 9 ? code - PERSIAN_ZERO : code - ARABIC_ZERO)
  })

/** کد وارد‌شده → حروف بزرگ و ارقام لاتین (همون normalizeCode بک‌اند) */
const normalizeCode = (raw: string) => latinDigits(raw).trim().toUpperCase()

type Field = 'code' | 'value' | 'maxUses' | 'perUser' | 'dates' | 'note'

/** فرم ساخت و ویرایش کد تخفیف. id = null یعنی کد جدید. بعد از ذخیره یا حذف: اعلان و برگشت به فهرست */
export function useCouponForm(id: string | null) {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useCouponRepository()
  const notify = useNotify()

  const item = ref<CouponRow | null>(null)
  const limits = ref<CouponLimits>(FALLBACK_LIMITS)
  const loading = ref(id !== null)
  const error = ref('')
  const notFound = ref(false)
  const busy = ref(false)

  const form = reactive({
    code: '',
    type: 'percent' as CouponType,
    value: '',
    period: 'any' as CouponPeriod,
    maxUses: '', // خالی = نامحدود
    perUser: '1',
    startsOn: '', // خالی = از همین الان
    expiresOn: '', // خالی = بدون انقضا
    isActive: true,
    note: '',
  })
  const errors = reactive<Record<Field, string>>({ code: '', value: '', maxUses: '', perUser: '', dates: '', note: '' })
  const clearErrors = () => {
    for (const key of Object.keys(errors) as Field[]) errors[key] = ''
  }

  function apply(next: CouponRow) {
    item.value = next
    form.code = next.code
    form.type = next.type
    form.value = String(next.value)
    form.period = next.period
    form.maxUses = next.maxUses === null ? '' : String(next.maxUses)
    form.perUser = String(next.perUser)
    form.startsOn = next.startsOn ?? ''
    form.expiresOn = next.expiresOn ?? ''
    form.isActive = next.isActive
    form.note = next.note ?? ''
    clearErrors()
  }

  async function load() {
    if (id === null) return
    loading.value = true
    error.value = ''
    notFound.value = false
    const res = await repo.get(id)
    loading.value = false
    if (res.ok && res.data) {
      limits.value = res.data.limits
      apply(res.data.item)
    } else if (res.status === 404) notFound.value = true
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  /** کد تصادفی ۸ حرفی (بدون حرف و رقم‌های شبیه هم مثل O/0 و I/1) */
  function generateCode() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    const bytes = crypto.getRandomValues(new Uint8Array(8))
    form.code = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
  }

  function validate(): CouponSaveBody | null {
    clearErrors()
    const l = limits.value

    const code = normalizeCode(form.code)
    if (!new RegExp(`^[A-Z0-9_-]{${l.code.min},${l.code.max}}$`).test(code)) errors.code = at('admin.errors.coupons.code', { min: l.code.min, max: l.code.max })

    const value = parseWholeNumber(form.value)
    const range = form.type === 'percent' ? l.percent : l.fixed
    if (value === null || value < range.min || value > range.max) {
      errors.value = at(form.type === 'percent' ? 'admin.errors.coupons.valuePercent' : 'admin.errors.coupons.valueFixed', { min: range.min, max: range.max })
    }

    const maxUses = form.maxUses.trim() === '' ? null : parseWholeNumber(form.maxUses)
    if (form.maxUses.trim() !== '' && (maxUses === null || maxUses < 1 || maxUses > l.maxUses)) errors.maxUses = at('admin.errors.coupons.maxUses', { max: l.maxUses })

    const perUser = parseWholeNumber(form.perUser)
    if (perUser === null || perUser < 1 || perUser > l.perUser) errors.perUser = at('admin.errors.coupons.perUser', { max: l.perUser })

    if (form.startsOn && form.expiresOn && form.expiresOn < form.startsOn) errors.dates = at('admin.errors.coupons.dates')

    const note = form.note.trim()
    if (note.length > l.note) errors.note = at('admin.errors.coupons.note', { max: l.note })

    if (Object.values(errors).some(Boolean) || value === null || perUser === null) return null
    return {
      code,
      type: form.type,
      value,
      period: form.period,
      maxUses,
      perUser,
      startsOn: form.startsOn || null,
      expiresOn: form.expiresOn || null,
      isActive: form.isActive,
      note: note || null,
    }
  }

  async function save() {
    if (busy.value) return
    const body = validate()
    if (!body) return
    busy.value = true
    const res = id === null ? await repo.create(body) : await repo.update(id, body)
    busy.value = false
    if (!res.ok || !res.data) {
      if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
      return
    }
    notify.success(id === null ? at('coupons.form.created') : at('coupons.form.saved'))
    await navigateTo('/coupons')
  }

  async function remove() {
    if (busy.value || id === null) return
    busy.value = true
    const res = await repo.remove(id)
    busy.value = false
    if (res.ok) {
      notify.success(at('coupons.form.deleted'))
      await navigateTo('/coupons')
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  return { item, limits, loading, error, notFound, busy, form, errors, load, save, remove, generateCode }
}
