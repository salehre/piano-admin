import type { MessageTexts, MessagesResponse } from '~/repositories/messages'
import { useMessagesRepository } from '~/repositories/messages'
import { useNotify } from './useNotify'

/** فیلدهای هر قالب و ترتیب نمایششون؛ همون کلیدهای MessageTemplateRules بک‌اند */
export const MESSAGE_TEMPLATES = {
  clubConfirm: ['subject', 'heading', 'introFa', 'buttonFa', 'ignoreFa', 'introEn', 'buttonEn', 'ignoreEn', 'unsubscribeLabel'],
  clubCampaign: ['brand', 'unsubscribeLabel'],
  clubResult: ['confirmedFa', 'confirmedEn', 'unsubscribedFa', 'unsubscribedEn', 'invalidFa', 'invalidEn'],
} as const
export type MessageTemplate = keyof typeof MESSAGE_TEMPLATES

/** این فیلدها انگلیسی‌ان و چپ‌به‌راست نوشته می‌شن */
const LTR_FIELDS = new Set(['introEn', 'buttonEn', 'ignoreEn', 'confirmedEn', 'unsubscribedEn', 'invalidEn'])
/** این فیلدها چندخطی‌ان (جمله‌ی کامل)؛ بقیه یک‌خطی */
const LONG_FIELDS = new Set(['ignoreFa', 'ignoreEn', 'confirmedFa', 'confirmedEn', 'unsubscribedFa', 'unsubscribedEn', 'invalidFa', 'invalidEn'])

export const isLtrField = (field: string) => LTR_FIELDS.has(field)
export const isLongField = (field: string) => LONG_FIELDS.has(field)

/** فرم متن ایمیل‌ها و پیام‌های صفحه‌ی نتیجه‌ی باشگاه. فیلدِ خالی = متن پیش‌فرض (سرور فقط تغییرها رو نگه می‌داره) */
export function useMessagesForm() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useMessagesRepository()
  const notify = useNotify()

  const info = ref<MessagesResponse | null>(null)
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)
  const testing = ref(false)

  const form = reactive<MessageTexts>(Object.fromEntries(Object.entries(MESSAGE_TEMPLATES).map(([t, fields]) => [t, Object.fromEntries(fields.map((f) => [f, '']))])))

  function apply(data: MessagesResponse) {
    info.value = data
    for (const [template, fields] of Object.entries(MESSAGE_TEMPLATES)) {
      for (const field of fields) form[template]![field] = data.values[template]?.[field] ?? data.defaults[template]?.[field] ?? ''
    }
  }

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.get()
    loading.value = false
    if (res.ok && res.data) apply(res.data)
    else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  /** همه‌ی فیلدهای یک قالب برمی‌گرده به متن پیش‌فرض (بعد از «ذخیره» اعمال می‌شه) */
  function resetTemplate(template: MessageTemplate) {
    const defaults = info.value?.defaults[template]
    if (!defaults) return
    for (const field of MESSAGE_TEMPLATES[template]) form[template]![field] = defaults[field] ?? ''
  }

  /** این قالب با متن پیش‌فرض فرق داره؟ */
  const changed = (template: MessageTemplate) => {
    const defaults = info.value?.defaults[template]
    return !!defaults && MESSAGE_TEMPLATES[template].some((f) => (form[template]![f] ?? '').trim() !== (defaults[f] ?? ''))
  }

  const dirty = computed(() => {
    const saved = info.value?.values
    if (!saved) return false
    return (Object.keys(MESSAGE_TEMPLATES) as MessageTemplate[]).some((t) => MESSAGE_TEMPLATES[t].some((f) => (form[t]![f] ?? '').trim() !== (saved[t]?.[f] ?? '')))
  })

  async function save() {
    if (busy.value) return
    busy.value = true
    const res = await repo.update(JSON.parse(JSON.stringify(form)) as MessageTexts)
    busy.value = false
    if (res.ok && res.data) {
      apply(res.data)
      notify.success(at('messages.saved'))
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  /** ایمیل تأیید آزمایشی؛ اول تغییرهای ذخیره‌نشده ذخیره می‌شه تا همون متنی که می‌بینی برسه */
  async function sendTest() {
    if (testing.value || busy.value) return
    if (dirty.value) await save()
    if (dirty.value) return // ذخیره نشد (خطا اعلان داده شده)
    testing.value = true
    const res = await repo.test()
    testing.value = false
    if (res.ok && res.data) notify.success(at('messages.testSent', { email: res.data.sentTo }))
    else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  return { info, loading, error, busy, testing, form, dirty, changed, load, save, resetTemplate, sendTest }
}
