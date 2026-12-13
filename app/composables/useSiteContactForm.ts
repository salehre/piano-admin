import type { SiteSettingsResponse, SocialId } from '~/repositories/site'
import { SOCIAL_IDS, useSiteRepository } from '~/repositories/site'
import { useNotify } from './useNotify'

// همون قوانین بک‌اند (SiteRules)؛ سرور مرجعه و دوباره چک می‌کنه
const EMAIL_MAX = 120
const URL_MAX = 200
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[0-9][0-9 ()-]{3,22}[0-9]$/
const URL_RE = /^https:\/\/[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+(:[0-9]{1,5})?(\/[^\s<>"'\\]*)?$/

const PERSIAN_ZERO = 0x06f0
const ARABIC_ZERO = 0x0660

/** ارقام فارسی و عربی → لاتین (بقیه‌ی کاراکترها دست نمی‌خورن) */
function latinDigits(raw: string): string {
  return raw.replace(/[۰-۹٠-٩]/g, (ch) => {
    const code = ch.charCodeAt(0)
    return String(code >= PERSIAN_ZERO && code <= PERSIAN_ZERO + 9 ? code - PERSIAN_ZERO : code - ARABIC_ZERO)
  })
}

/** مختصات از فیلد متنی؛ null یعنی نامعتبر یا بیرون از بازه */
function parseCoordinate(raw: string, max: number): number | null {
  // ممیز فارسی/عربی و ویرگول هم به‌جای نقطه قبول می‌شه
  const latin = latinDigits(raw).replace(/[٫،,]/g, '.').trim()
  if (!/^-?\d{1,3}(\.\d{1,8})?$/.test(latin)) return null
  const value = Number(latin)
  return Math.abs(value) <= max ? value : null
}

/** فرم اطلاعات تماس و شبکه‌های اجتماعی سایت (ایمیل، تلفن، مختصات نقشه، لینک‌ها) */
export function useSiteContactForm() {
  const { at, errorText } = useAdminT()
  const auth = useAdminAuth()
  const repo = useSiteRepository()
  const notify = useNotify()

  const info = ref<SiteSettingsResponse | null>(null)
  const loading = ref(true)
  const error = ref('')
  const busy = ref(false)

  const form = reactive({
    email: '',
    phone: '',
    mapLat: '',
    mapLng: '',
    socials: Object.fromEntries(SOCIAL_IDS.map((id) => [id, ''])) as Record<SocialId, string>,
  })
  const errors = reactive<Record<string, string>>({})

  const clearErrors = () => {
    for (const key of Object.keys(errors)) delete errors[key]
  }

  function fill(data: SiteSettingsResponse) {
    const s = data.settings
    form.email = s.email
    form.phone = s.phone
    form.mapLat = String(s.mapLat)
    form.mapLng = String(s.mapLng)
    for (const id of SOCIAL_IDS) form.socials[id] = s.socials[id] ?? ''
    clearErrors()
  }

  async function load() {
    loading.value = true
    error.value = ''
    const res = await repo.getSettings()
    loading.value = false
    if (res.ok && res.data) {
      info.value = res.data
      fill(res.data)
    } else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  }

  function validate() {
    clearErrors()
    const email = form.email.trim()
    const phone = latinDigits(form.phone).trim()
    const lat = parseCoordinate(form.mapLat, 90)
    const lng = parseCoordinate(form.mapLng, 180)

    if (email && (email.length > EMAIL_MAX || !EMAIL_RE.test(email))) errors.email = at('admin.errors.site.email', { max: EMAIL_MAX })
    if (phone && !PHONE_RE.test(phone)) errors.phone = at('admin.errors.site.phone')
    if (lat === null || lng === null) errors.map = at('admin.errors.site.map')

    const socials = {} as Record<SocialId, string>
    for (const id of SOCIAL_IDS) {
      const url = form.socials[id].trim()
      if (url && (url.length > URL_MAX || !URL_RE.test(url))) errors[`social:${id}`] = at('admin.errors.site.socialUrl', { name: at(`site.contact.socials.${id}`), max: URL_MAX })
      socials[id] = url
    }

    if (Object.keys(errors).length > 0 || lat === null || lng === null) return null
    return { email, phone, mapLat: lat, mapLng: lng, socials }
  }

  async function save() {
    if (busy.value) return
    const body = validate()
    if (!body) return
    busy.value = true
    const res = await repo.updateSettings(body)
    busy.value = false
    if (res.ok && res.data) {
      info.value = res.data
      fill(res.data)
      notify.success(at('site.contact.saved'))
    } else if (!auth.onUnauthorized(res.status)) notify.error(errorText(res))
  }

  const dirty = computed(() => {
    const s = info.value?.settings
    if (!s) return false
    return (
      form.email.trim() !== s.email ||
      latinDigits(form.phone).trim() !== s.phone ||
      parseCoordinate(form.mapLat, 90) !== s.mapLat ||
      parseCoordinate(form.mapLng, 180) !== s.mapLng ||
      SOCIAL_IDS.some((id) => form.socials[id].trim() !== (s.socials[id] ?? ''))
    )
  })

  /** پیش‌نمایش مختصات روی نقشه (OpenStreetMap)؛ null اگه مختصات هنوز معتبر نیست */
  const mapPreview = computed(() => {
    const lat = parseCoordinate(form.mapLat, 90)
    const lng = parseCoordinate(form.mapLng, 180)
    return lat === null || lng === null ? null : `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`
  })

  return { info, loading, error, busy, form, errors, dirty, mapPreview, load, save }
}
