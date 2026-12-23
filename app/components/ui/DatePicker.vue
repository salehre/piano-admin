<script setup lang="ts">
// انتخابگر تاریخ پنل به‌صورت چرخشی (wheel) با سه ستون سال / ماه / روز؛ هم‌ظاهر UiTextField.
// - مقدار (v-model) همیشه تاریخ میلادی به شکل YYYY-MM-DD است، چون بک‌اند همین رو می‌خواد.
// - وقتی زبان پنل فارسیه، ستون‌ها شمسی و با ارقام فارسی‌اند؛ برای بقیه‌ی زبان‌ها میلادی.
// - بدون پکیج خارجی: تبدیل شمسی ↔ میلادی با Intl خود مرورگر انجام می‌شه.
// - تغییر ستون‌ها فقط پیش‌نویس (draft) رو عوض می‌کنه؛ با «تأیید» روی v-model نوشته می‌شه.
// - رنگ‌ها از متغیرهای تم پنل گرفته می‌شن (استایلش پایین همین فایله).
// هر جای پنل که تاریخ لازم شد، از همین کامپوننت استفاده کن، نه از <input type="date">.
const props = defineProps<{
  label: string
  placeholder?: string
  hint?: string
  error?: string
  /** کمترین/بیشترین تاریخ قابل انتخاب (YYYY-MM-DD) */
  min?: string
  max?: string
}>()

const model = defineModel<string>({ required: true })
const id = useId()
const { lang } = useAdminT()

const isFa = computed(() => lang.value === 'fa')
const isRtl = computed(() => lang.value === 'fa' || lang.value === 'ar')

// متن دکمه‌ها و عنوان ستون‌ها (اگه خواستی بذارشون توی فایل ترجمه‌ی پنل)
const texts = {
  fa: { year: 'سال', month: 'ماه', day: 'روز', today: 'امروز', cancel: 'انصراف', confirm: 'تأیید' },
  en: { year: 'Year', month: 'Month', day: 'Day', today: 'Today', cancel: 'Cancel', confirm: 'Confirm' },
  ar: { year: 'السنة', month: 'الشهر', day: 'اليوم', today: 'اليوم', cancel: 'إلغاء', confirm: 'تأكيد' },
  tr: { year: 'Yıl', month: 'Ay', day: 'Gün', today: 'Bugün', cancel: 'İptal', confirm: 'Onayla' },
} as const
const t = computed(() => texts[lang.value as keyof typeof texts] ?? texts.en)

// ---------------------------------------------------------------------------
// تبدیل تاریخ
// ---------------------------------------------------------------------------
type Key = 'y' | 'm' | 'd'
type Parts = Record<Key, number>

const DAY_MS = 86_400_000
const partsKey = (p: Parts) => p.y * 10_000 + p.m * 100 + p.d

const jalaliFormatter = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
})

function gregorianToJalali(date: Date): Parts {
  const p: Record<string, string> = {}
  for (const part of jalaliFormatter.formatToParts(date)) p[part.type] = part.value
  return { y: Number(p.year), m: Number(p.month), d: Number(p.day) }
}

// معکوسش: حدس اولیه (حدود ۲۱ مارس) بعد چند قدم یک‌روزه تا با Intl جور بشه
function jalaliToGregorian(p: Parts): Date {
  const target = partsKey(p)
  let date = new Date(Date.UTC(p.y + 621, 2, 21 + Math.round((p.m - 1) * 30.4) + p.d - 1))
  for (let i = 0; i < 10; i++) {
    const diff = partsKey(gregorianToJalali(date)) - target
    if (diff === 0) break
    date = new Date(date.getTime() + (diff < 0 ? DAY_MS : -DAY_MS))
  }
  return date
}

function isoToDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y!, m! - 1, d!))
}

function todayIso() {
  const n = new Date()
  return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())).toISOString().slice(0, 10)
}

function toParts(iso: string): Parts {
  const date = isoToDate(iso)
  if (isFa.value) return gregorianToJalali(date)
  return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() }
}

function toIso(p: Parts): string {
  const date = isFa.value ? jalaliToGregorian(p) : new Date(Date.UTC(p.y, p.m - 1, p.d))
  return date.toISOString().slice(0, 10)
}

function daysIn(y: number, m: number): number {
  if (isFa.value) {
    if (m <= 6) return 31
    if (m <= 11) return 30
    // اسفند: ۳۰ روزه فقط در سال کبیسه
    return partsKey(gregorianToJalali(jalaliToGregorian({ y, m: 12, d: 30 }))) === partsKey({ y, m: 12, d: 30 }) ? 30 : 29
  }
  return new Date(Date.UTC(y, m, 0)).getUTCDate()
}

// ---------------------------------------------------------------------------
// متنی که توی فیلد نشون داده می‌شه: فارسی → تاریخ شمسی، بقیه → همون YYYY-MM-DD
// ---------------------------------------------------------------------------
const display = computed(() => {
  if (!model.value) return ''
  if (!isFa.value) return model.value
  const date = isoToDate(model.value)
  if (Number.isNaN(date.getTime())) return model.value
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { timeZone: 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
})

// ---------------------------------------------------------------------------
// ستون‌های چرخشی
// ---------------------------------------------------------------------------
const ITEM_H = 40 // باید با --wheel-item توی CSS یکی باشه

const faDigits = new Intl.NumberFormat('fa-IR', { useGrouping: false })
const num = (n: number) => (isFa.value ? faDigits.format(n) : String(n))

const faMonths = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']

function monthName(m: number) {
  if (isFa.value) return faMonths[m - 1]
  return new Intl.DateTimeFormat(lang.value, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, m - 1, 1)))
}

const draft = reactive<Parts>({ y: 0, m: 1, d: 1 })

const years = computed(() => {
  const current = toParts(todayIso()).y
  const maxY = props.max ? toParts(props.max).y : current + 10
  const minY = props.min ? toParts(props.min).y : current - 100
  return Array.from({ length: Math.max(maxY - minY + 1, 1) }, (_, i) => maxY - i)
})

const canSelectToday = computed(() => {
  const today = todayIso()
  return (!props.min || today >= props.min) && (!props.max || today <= props.max)
})

const itemsByKey = computed(() => ({
  y: { key: 'y' as Key, title: t.value.year, items: years.value.map((v) => ({ value: v, label: num(v) })) },
  m: { key: 'm' as Key, title: t.value.month, items: Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: monthName(i + 1) })) },
  d: { key: 'd' as Key, title: t.value.day, items: Array.from({ length: daysIn(draft.y, draft.m) }, (_, i) => ({ value: i + 1, label: num(i + 1) })) },
}))

// فارسی/عربی (راست‌به‌چپ): روز | ماه | سال از راست؛ انگلیسی: سال | ماه | روز از چپ
const columns = computed(() => {
  const { y, m, d } = itemsByKey.value
  return isRtl.value ? [d, m, y] : [y, m, d]
})

const lists: Partial<Record<Key, HTMLElement | null>> = {}
const timers: Partial<Record<Key, ReturnType<typeof setTimeout>>> = {}

function setList(key: Key, el: unknown) {
  lists[key] = el as HTMLElement | null
}

function syncAll(smooth: boolean) {
  for (const key of ['y', 'm', 'd'] as Key[]) {
    const idx = itemsByKey.value[key].items.findIndex((i) => i.value === draft[key])
    lists[key]?.scrollTo({ top: Math.max(idx, 0) * ITEM_H, behavior: smooth ? 'smooth' : 'auto' })
  }
}

// تاریخ پیش‌نویس رو توی بازه‌ی min/max نگه می‌داره
function clampDraft() {
  const iso = toIso(draft)
  const bounded = props.min && iso < props.min ? props.min : props.max && iso > props.max ? props.max : null
  if (bounded) Object.assign(draft, toParts(bounded))
}

function setValue(key: Key, value: number, smooth = false) {
  if (draft[key] !== value) {
    draft[key] = value
    draft.d = Math.min(draft.d, daysIn(draft.y, draft.m)) // مثلاً ۳۱ → ۳۰ وقتی ماه عوض شد
    clampDraft()
  }
  void nextTick(() => syncAll(smooth))
}

// وقتی اسکرول تموم شد، نزدیک‌ترین آیتم به مرکز انتخاب می‌شه
function onScroll(key: Key) {
  clearTimeout(timers[key])
  timers[key] = setTimeout(() => {
    const el = lists[key]
    if (!el) return
    const items = itemsByKey.value[key].items
    const idx = Math.min(items.length - 1, Math.max(0, Math.round(el.scrollTop / ITEM_H)))
    const item = items[idx]
    if (item) setValue(key, item.value)
  }, 90)
}

function onKey(event: KeyboardEvent, key: Key) {
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
  event.preventDefault()
  const items = itemsByKey.value[key].items
  const current = items.findIndex((i) => i.value === draft[key])
  const next = Math.min(items.length - 1, Math.max(0, current + (event.key === 'ArrowDown' ? 1 : -1)))
  const item = items[next]
  if (item) setValue(key, item.value, true)
}

// ---------------------------------------------------------------------------
// باز و بسته‌شدن پنجره
// ---------------------------------------------------------------------------
const open = ref(false)
const field = ref<HTMLInputElement | null>(null)
const panel = ref<HTMLDialogElement | null>(null)

async function openPicker() {
  if (open.value) return
  Object.assign(draft, toParts(model.value || todayIso()))
  clampDraft()
  open.value = true
  await nextTick()
  panel.value?.showModal()
  panel.value?.focus()
  await nextTick()
  syncAll(false)
}

function closePicker() {
  if (!open.value) return
  for (const key of ['y', 'm', 'd'] as Key[]) clearTimeout(timers[key])
  if (panel.value?.open) panel.value.close()
  open.value = false
  void nextTick(() => field.value?.focus())
}

function confirm() {
  model.value = toIso(draft)
  closePicker()
}

function selectToday() {
  if (!canSelectToday.value) return
  Object.assign(draft, toParts(todayIso()))
  void nextTick(() => syncAll(false))
}

function onDialogCancel(event: Event) {
  event.preventDefault()
  closePicker()
}

onBeforeUnmount(() => {
  for (const key of ['y', 'm', 'd'] as Key[]) clearTimeout(timers[key])
})
</script>

<template>
  <div class="ui-date-picker">
    <label :for="id" class="mb-1.5 block text-sm font-medium">{{ label }}</label>

    <div class="relative">
      <input
        :id="id"
        ref="field"
        type="text"
        readonly
        :value="display"
        :placeholder="placeholder"
        :dir="isFa ? undefined : 'ltr'"
        :aria-invalid="!!error"
        aria-haspopup="dialog"
        :aria-expanded="open"
        class="w-full cursor-pointer rounded-md border bg-stone-900 px-3 py-2 pe-10 text-start text-sm placeholder:text-stone-500 focus:ring-2 focus:outline-none"
        :class="error ? 'border-red-400 focus:ring-red-400/40' : 'border-stone-700 focus:border-key-active focus:ring-key-active/40'"
        @click="openPicker"
        @keydown.enter.prevent="openPicker"
        @keydown.space.prevent="openPicker"
      />
      <span class="pointer-events-none absolute inset-e-3 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true">
        <svg viewBox="0 0 24 24" class="size-4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M8 3v4M16 3v4M3 10h18" />
        </svg>
      </span>
    </div>

    <p v-if="hint" class="mt-1 text-xs text-stone-400">{{ hint }}</p>
    <p v-if="error" class="mt-1 text-sm text-red-400" role="alert">{{ error }}</p>

    <Teleport to="body">
      <dialog
        v-if="open"
        ref="panel"
        class="ui-date-dialog"
        :dir="isRtl ? 'rtl' : 'ltr'"
        :aria-label="label"
        tabindex="-1"
        @cancel="onDialogCancel"
        @click.self="closePicker"
      >
        <UiCard surface="panel" radius="1.25rem" class="ui-date-card p-4 shadow-2xl shadow-black/40">
          <div class="ui-wheels">
            <div v-for="col in columns" :key="col.key" class="ui-wheel-col">
              <div class="ui-wheel-title">{{ col.title }}</div>
              <div class="ui-wheel">
                <div class="ui-wheel-pill" aria-hidden="true" />
                <ul
                  :ref="(el) => setList(col.key, el)"
                  class="ui-wheel-list"
                  role="listbox"
                  tabindex="0"
                  :aria-label="col.title"
                  @scroll.passive="onScroll(col.key)"
                  @keydown="onKey($event, col.key)"
                >
                  <li
                    v-for="item in col.items"
                    :key="item.value"
                    role="option"
                    class="ui-wheel-item"
                    :class="{ 'is-selected': item.value === draft[col.key] }"
                    :aria-selected="item.value === draft[col.key]"
                    @click="setValue(col.key, item.value, true)"
                  >
                    {{ item.label }}
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div class="ui-date-actions">
            <UiButton variant="outline" @click="closePicker">{{ t.cancel }}</UiButton>
            <UiButton variant="outline" :disabled="!canSelectToday" @click="selectToday">{{ t.today }}</UiButton>
            <UiButton variant="primary" @click="confirm">{{ t.confirm }}</UiButton>
          </div>
        </UiCard>
      </dialog>
    </Teleport>
  </div>
</template>

<!-- عمداً بدون scoped: دیالوگ با Teleport بیرون از این کامپوننت (روی body) رندر می‌شه -->
<style>
/* رنگ‌ها از متغیرهای تم پنل (پالت stone و key-active) */
.ui-date-dialog {
  --dp-border: var(--color-stone-700, #7a5238);
  --dp-text: var(--color-stone-100, #f4ebdd);
  --dp-muted: var(--color-stone-400, #c4a98a);
  --dp-accent: var(--color-key-active, #f5e6c8);
  --wheel-item: 40px; /* باید با ITEM_H توی اسکریپت یکی باشه */
  --wheel-rows: 5;
}

/* ---- دیالوگ ---- */
.ui-date-dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  width: min(24rem, calc(100vw - 2rem));
  max-width: none;
  max-height: calc(100dvh - 2rem);
  overflow: visible;
  padding: 0;
  border: 0;
  color: inherit;
  background: transparent;
}

.ui-date-dialog::backdrop {
  background: rgb(0 0 0 / 65%);
  backdrop-filter: blur(4px);
}

.ui-date-card {
  box-sizing: border-box;
  width: 100%;
  max-height: calc(100dvh - 2rem);
  overflow: auto;
  color: var(--dp-text);
}

/* ---- ستون‌ها ---- */
.ui-wheels {
  display: grid;
  grid-template-columns: minmax(3.5rem, 0.85fr) minmax(5.75rem, 1.3fr) minmax(3.5rem, 0.85fr);
  align-items: start;
  gap: 0.5rem;
}

.ui-wheel-col {
  min-width: 0;
}

.ui-wheel-title {
  margin-bottom: 0.5rem;
  text-align: center;
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--dp-text);
}

.ui-wheel {
  position: relative;
  min-width: 0;
  height: calc(var(--wheel-item) * var(--wheel-rows));
}

/* نوار هایلایت وسط */
.ui-wheel-pill {
  position: absolute;
  inset-inline-start: 0.125rem;
  inset-inline-end: 0.75rem;
  top: calc(var(--wheel-item) * 2);
  height: var(--wheel-item);
  border-radius: 0.625rem;
  background: color-mix(in srgb, var(--dp-accent) 16%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dp-accent) 30%, transparent);
  pointer-events: none;
}

.ui-wheel-list {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: calc(var(--wheel-item) * 2) 0;
  list-style: none;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  scroll-snap-type: y mandatory;
  scrollbar-gutter: stable;
  scrollbar-width: thin;
  scrollbar-color: var(--dp-accent) color-mix(in srgb, var(--dp-accent) 12%, transparent);
  outline: none;
  /* آیتم‌های بالا و پایین کم‌رنگ می‌شن */
  mask-image: linear-gradient(to bottom, transparent, #000 28%, #000 72%, transparent);
}

.ui-wheel-list::-webkit-scrollbar {
  width: 8px;
}

.ui-wheel-list::-webkit-scrollbar-track {
  background: color-mix(in srgb, var(--dp-accent) 12%, transparent);
  border-radius: 999px;
}

.ui-wheel-list::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 999px;
  background: var(--dp-accent);
  background-clip: content-box;
}

.ui-wheel-list:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--dp-accent) 50%, transparent);
  outline-offset: 2px;
  border-radius: 0.5rem;
}

.ui-wheel-item {
  display: flex;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  align-items: center;
  justify-content: center;
  height: var(--wheel-item);
  scroll-snap-align: center;
  font-size: 0.9375rem;
  color: var(--dp-muted);
  cursor: pointer;
  user-select: none;
  transition: color 0.15s;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ui-wheel-item.is-selected {
  color: var(--dp-accent);
  font-weight: 700;
}

/* ---- دکمه‌ها ---- */
.ui-date-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid color-mix(in srgb, var(--dp-border) 50%, transparent);
}

.ui-date-dialog[dir='rtl'] .ui-date-actions {
  flex-direction: row-reverse;
}

@media (prefers-reduced-motion: reduce) {
  .ui-wheel-item {
    transition: none;
  }
}
</style>