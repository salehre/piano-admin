import type { SmsGatewayResponse, SmsProvider } from '~/repositories/gateways'
import { useGatewaysRepository } from '~/repositories/gateways'
import { parseWholeNumber } from '~/utils/numberInput'
import { useNotify } from './useNotify'

const API_KEY_RE = /^[A-Za-z0-9_=+/-]{8,300}$/
const PARAMETER_RE = /^[A-Za-z][A-Za-z0-9_]{0,29}$/
const MAX_TEMPLATE_ID = 2_000_000_000

type Field = 'apiKey' | 'templateId' | 'parameterName' | 'testPhone'

/** فرم درگاه پیامکی (sms.ir): کلید API، شناسه‌ی قالب، نام پارامتر قالب؛ به‌اضافه‌ی تست اتصال و ارسال آزمایشی */
export function useSmsGatewayForm() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useGatewaysRepository()
  const notify = useNotify()

  const info = ref<SmsGatewayResponse | null>(null)
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)
  const checking = ref(false)
  const testing = ref(false)
  /** اعتبار باقی‌مانده‌ی آخرین بررسی؛ null یعنی هنوز بررسی نشده */
  const credit = ref<number | null>(null)

  const form = reactive({ provider: 'smsir' as SmsProvider, apiKey: '', templateId: '', parameterName: 'CODE', testPhone: '' })
  const errors = reactive<Record<Field, string>>({ apiKey: '', templateId: '', parameterName: '', testPhone: '' })

  function fill(data: SmsGatewayResponse) {
    const s = data.settings
    form.provider = s.provider
    form.apiKey = '' // خالی یعنی تغییر نده
    form.templateId = s.templateId > 0 ? String(s.templateId) : ''
    form.parameterName = s.parameterName
    for (const key of Object.keys(errors) as Field[]) errors[key] = ''
  }

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.getSms()
    loading.value = false
    if (res.ok && res.data) {
      info.value = res.data
      fill(res.data)
    } else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  function validate() {
    const data = info.value
    if (!data) return null
    for (const key of ['apiKey', 'templateId', 'parameterName'] as const) errors[key] = ''

    const apiKey = form.apiKey.trim()
    const parameterName = form.parameterName.trim()
    const templateRaw = form.templateId.trim()
    const templateId = templateRaw === '' ? 0 : parseWholeNumber(templateRaw)

    if (apiKey && !API_KEY_RE.test(apiKey)) errors.apiKey = at('admin.errors.gateways.smsKey')
    if (templateId === null || templateId > MAX_TEMPLATE_ID) errors.templateId = at('admin.errors.gateways.smsTemplate')
    if (!PARAMETER_RE.test(parameterName)) errors.parameterName = at('admin.errors.gateways.smsParameter')

    if (form.provider === 'smsir' && !Object.values(errors).some(Boolean)) {
      if (!apiKey && !data.settings.apiKey.configured) errors.apiKey = at('admin.errors.gateways.smsNeedsConfig')
      else if (!templateId) errors.templateId = at('admin.errors.gateways.smsNeedsConfig')
    }

    if (errors.apiKey || errors.templateId || errors.parameterName) return null
    return { apiKey, templateId: templateId ?? 0, parameterName }
  }

  async function save() {
    if (busy.value) return
    const v = validate()
    if (!v) return
    busy.value = true
    const res = await repo.updateSms({
      provider: form.provider,
      templateId: v.templateId,
      parameterName: v.parameterName,
      ...(v.apiKey ? { apiKey: v.apiKey } : {}),
    })
    busy.value = false
    if (res.ok && res.data) {
      info.value = res.data
      fill(res.data)
      credit.value = null
      notify.success(at('gateways.sms.saved'))
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  /** با تنظیمات ذخیره‌شده (نه آنچه توی فرمه) اعتبار پنل sms.ir رو می‌خونه */
  async function checkCredit() {
    if (checking.value) return
    checking.value = true
    const res = await repo.smsCredit()
    checking.value = false
    if (res.ok && res.data) credit.value = res.data.credit
    else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  async function sendTest() {
    if (testing.value) return
    errors.testPhone = ''
    const phone = form.testPhone.trim()
    if (!phone) {
      errors.testPhone = at('admin.errors.gateways.smsPhone')
      return
    }
    testing.value = true
    const res = await repo.smsTest(phone)
    testing.value = false
    if (res.ok && res.data) notify.success(at('gateways.sms.testSent', { phone: res.data.sentTo }))
    else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  const dirty = computed(() => {
    const s = info.value?.settings
    if (!s) return false
    return (
      form.provider !== s.provider ||
      !!form.apiKey.trim() ||
      form.templateId.trim() !== (s.templateId > 0 ? String(s.templateId) : '') ||
      form.parameterName.trim() !== s.parameterName
    )
  })

  return { info, loading, error, busy, checking, testing, credit, form, errors, dirty, load, save, checkCredit, sendTest }
}
