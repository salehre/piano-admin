import type { PaymentGatewayResponse, PaymentProvider } from '~/repositories/gateways'
import { useGatewaysRepository } from '~/repositories/gateways'
import { parseWholeNumber } from '~/utils/numberInput'
import { useNotify } from './useNotify'

const MERCHANT_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const API_KEY_RE = /^[A-Za-z0-9_-]{8,100}$/

type Field = 'priceMonthly' | 'priceYearly' | 'merchantId' | 'apiKey' | 'enabled'

/** فرم درگاه بانکی: ارائه‌دهنده، روشن/خاموش، sandbox، قیمت‌ها و کلیدها. کلید خالی یعنی «همون قبلی» */
export function usePaymentGatewayForm() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useGatewaysRepository()
  const notify = useNotify()

  const info = ref<PaymentGatewayResponse | null>(null)
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)

  const form = reactive({
    enabled: false,
    provider: 'zarinpal' as PaymentProvider,
    sandbox: false,
    priceMonthly: '',
    priceYearly: '',
    merchantId: '',
    apiKey: '',
  })
  const errors = reactive<Record<Field, string>>({ priceMonthly: '', priceYearly: '', merchantId: '', apiKey: '', enabled: '' })

  function fill(data: PaymentGatewayResponse) {
    const s = data.settings
    form.enabled = s.enabled
    form.provider = s.provider
    form.sandbox = s.sandbox
    form.priceMonthly = String(s.priceMonthly)
    form.priceYearly = String(s.priceYearly)
    // کلیدها همیشه خالی می‌مونن؛ خالی یعنی تغییر نده
    form.merchantId = ''
    form.apiKey = ''
    for (const key of Object.keys(errors) as Field[]) errors[key] = ''
  }

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.getPayment()
    loading.value = false
    if (res.ok && res.data) {
      info.value = res.data
      fill(res.data)
    } else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  function validate() {
    const data = info.value
    if (!data) return null
    for (const key of Object.keys(errors) as Field[]) errors[key] = ''

    const { min, max } = data.limits.price
    const monthly = parseWholeNumber(form.priceMonthly)
    const yearly = parseWholeNumber(form.priceYearly)
    const priceMsg = at('admin.errors.gateways.prices', { min, max })
    if (monthly === null || monthly < min || monthly > max) errors.priceMonthly = priceMsg
    if (yearly === null || yearly < min || yearly > max) errors.priceYearly = priceMsg
    else if (monthly !== null && yearly < monthly) errors.priceYearly = priceMsg

    const merchant = form.merchantId.trim()
    const apiKey = form.apiKey.trim()
    if (merchant && !MERCHANT_RE.test(merchant)) errors.merchantId = at('admin.errors.gateways.merchant')
    if (apiKey && !API_KEY_RE.test(apiKey)) errors.apiKey = at('admin.errors.gateways.idpayKey')

    const hasKey = form.provider === 'zarinpal' ? !!merchant || data.settings.zarinpal.configured : !!apiKey || data.settings.idpay.configured
    if (form.enabled && !hasKey) errors.enabled = at('admin.errors.gateways.needsCredentials')

    if (Object.values(errors).some(Boolean)) return null
    return { monthly: monthly!, yearly: yearly!, merchant, apiKey }
  }

  async function save() {
    if (busy.value) return
    const v = validate()
    if (!v) return
    busy.value = true
    const res = await repo.updatePayment({
      enabled: form.enabled,
      provider: form.provider,
      sandbox: form.sandbox,
      priceMonthly: v.monthly,
      priceYearly: v.yearly,
      ...(v.merchant ? { zarinpalMerchantId: v.merchant } : {}),
      ...(v.apiKey ? { idpayApiKey: v.apiKey } : {}),
    })
    busy.value = false
    if (res.ok && res.data) {
      info.value = res.data
      fill(res.data)
      notify.success(at('gateways.payment.saved'))
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  function resetPrices() {
    if (!info.value) return
    form.priceMonthly = String(info.value.defaults.priceMonthly)
    form.priceYearly = String(info.value.defaults.priceYearly)
  }

  const dirty = computed(() => {
    const s = info.value?.settings
    if (!s) return false
    return (
      form.enabled !== s.enabled ||
      form.provider !== s.provider ||
      form.sandbox !== s.sandbox ||
      form.priceMonthly.trim() !== String(s.priceMonthly) ||
      form.priceYearly.trim() !== String(s.priceYearly) ||
      !!form.merchantId.trim() ||
      !!form.apiKey.trim()
    )
  })

  return { info, loading, error, busy, form, errors, dirty, load, save, resetPrices }
}
