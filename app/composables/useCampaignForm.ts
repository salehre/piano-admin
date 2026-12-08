import { useClubCampaignsRepository } from '~/repositories/clubCampaigns'
import { useClubMembersRepository } from '~/repositories/clubMembers'
import { useNotify } from './useNotify'

// همون SUBJECT_MAX و BODY_MAX کنترلر ClubCampaignController توی بک‌اند
export const CAMPAIGN_SUBJECT_MAX = 150
export const CAMPAIGN_BODY_MAX = 10000

/** فرم ساخت ایمیل برای اعضای باشگاه: ارسال آزمایشی به خود ادمین و ارسال نهایی به همه‌ی اعضای تأییدشده */
export function useCampaignForm() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const notify = useNotify()
  const repo = useClubCampaignsRepository()
  const members = useClubMembersRepository()

  const form = reactive({ subject: '', body: '' })
  const errors = reactive({ subject: '', body: '' })
  /** تعداد اعضای تأییدشده؛ null تا وقتی که خونده نشده */
  const confirmed = ref<number | null>(null)
  const sending = ref(false)
  const testing = ref(false)
  const confirmOpen = ref(false)

  const busy = computed(() => sending.value || testing.value)

  async function loadAudience() {
    const res = await members.list({ status: 'confirmed' })
    if (res.ok && res.data) confirmed.value = res.data.summary.confirmed
    else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  function validate(): { subject: string; body: string } | null {
    const subject = form.subject.trim()
    const body = form.body.trim()
    errors.subject = !subject || subject.length > CAMPAIGN_SUBJECT_MAX ? at('admin.errors.campaign.subject', { max: CAMPAIGN_SUBJECT_MAX }) : ''
    errors.body = !body || body.length > CAMPAIGN_BODY_MAX ? at('admin.errors.campaign.body', { max: CAMPAIGN_BODY_MAX }) : ''
    return errors.subject || errors.body ? null : { subject, body }
  }

  async function sendTest() {
    if (busy.value) return
    const content = validate()
    if (!content) return
    testing.value = true
    const res = await repo.sendTest(content)
    testing.value = false
    if (res.ok && res.data) notify.success(at('club.campaigns.form.testSent', { email: res.data.sentTo }))
    else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  /** بعد از اعتبارسنجی، پنجره‌ی تأیید رو باز می‌کنه؛ ارسال واقعی فقط با تأیید کاربر انجام می‌شه */
  function askSend() {
    if (busy.value || !validate()) return
    confirmOpen.value = true
  }

  async function send() {
    if (busy.value) return
    const content = validate()
    if (!content) return
    sending.value = true
    const res = await repo.create(content)
    if (res.ok && res.data) {
      notify.success(at('club.campaigns.form.queued'))
      await navigateTo(`/club/campaigns/${res.data.campaign.id}`)
      return
    }
    sending.value = false
    if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  return { form, errors, confirmed, sending, testing, busy, confirmOpen, loadAudience, sendTest, askSend, send }
}
