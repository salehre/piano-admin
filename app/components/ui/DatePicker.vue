<script setup lang="ts">
import DatePicker from 'vue3-persian-datetime-picker'

// انتخابگر تاریخ پنل (پکیج vue3-persian-datetime-picker) با لیبل، راهنما و پیام خطا؛ هم‌ظاهر UiTextField.
// - مقدار (v-model) همیشه تاریخ میلادی به شکل YYYY-MM-DD است، چون بک‌اند همین رو می‌خواد.
// - وقتی زبان پنل فارسیه، تقویم شمسی و ارقام فارسی نشون داده می‌شه؛ برای انگلیسی و عربی تقویم میلادی.
// - پکیج رو به‌صورت inline توی پنجره‌ی خودمون استفاده می‌کنیم که با Teleport روی body میاد. نتیجه:
//   روی همه‌چیز میاد، با برگشتن به صفحه‌ی قبل (یا هر تغییر مسیر) خودکار بسته می‌شه و اسکرول صفحه آزاد می‌شه.
// - رنگ‌ها از متغیرهای تم پنل گرفته می‌شن (استایلش پایین همین فایله)، پس با عوض‌شدن تم خودکار عوض می‌شن.
// هر جای پنل که تاریخ لازم شد، از همین کامپوننت استفاده کن، نه از <input type="date">.
defineProps<{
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
const { at, lang } = useAdminT()

const isFa = computed(() => lang.value === 'fa')
const pickerLocale = computed(() => (isFa.value ? 'fa' : 'en'))

// متنی که توی فیلد نشون داده می‌شه: فارسی → تاریخ شمسی، بقیه → همون YYYY-MM-DD
const display = computed(() => {
  if (!model.value) return ''
  if (!isFa.value) return model.value
  const date = new Date(`${model.value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return model.value
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
})

// پکیج یه رنگ اصلی می‌خواد؛ از پالت تم فعلی می‌خونیمش و با عوض‌شدن تم (data-theme) به‌روز می‌شه
const color = ref('#7a5238')
let themeObserver: MutationObserver | undefined

function readThemeColor() {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--color-stone-700').trim()
  if (value) color.value = value
}

// ---- باز و بسته‌شدن پنجره
const open = ref(false)
const field = ref<HTMLInputElement | null>(null)
const panel = ref<HTMLElement | null>(null)
let previousOverflow = ''

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.stopPropagation()
    closePicker()
  }
}

function lockPage() {
  previousOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  document.addEventListener('keydown', onKeydown, true)
}

function unlockPage() {
  document.body.style.overflow = previousOverflow
  document.removeEventListener('keydown', onKeydown, true)
}

function openPicker() {
  if (open.value) return
  open.value = true
  lockPage()
  void nextTick(() => panel.value?.focus())
}

function closePicker() {
  if (!open.value) return
  open.value = false
  unlockPage()
  void nextTick(() => field.value?.focus())
}

// انتخاب یک روز مقدار رو عوض می‌کنه؛ همون لحظه پنجره بسته می‌شه
watch(model, () => closePicker())

onMounted(() => {
  readThemeColor()
  themeObserver = new MutationObserver(readThemeColor)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
})

// برگشتن به صفحه‌ی قبل وسط انتخاب: خود Teleport پنجره رو برمی‌داره، ما هم اسکرول و شنونده رو آزاد می‌کنیم
onBeforeUnmount(() => {
  themeObserver?.disconnect()
  if (open.value) unlockPage()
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
      <div v-if="open" class="ui-date-backdrop" @click.self="closePicker">
        <div ref="panel" class="ui-date-dialog" role="dialog" aria-modal="true" :aria-label="label" tabindex="-1">
          <DatePicker
            v-model="model"
            inline
            type="date"
            format="YYYY-MM-DD"
            :locale="pickerLocale"
            :color="color"
            :convert-numbers="isFa"
            :min="min"
            :max="max"
            auto-submit
          />
          <button type="button" class="ui-date-close" @click="closePicker">{{ at('common.close') }}</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<!-- عمداً بدون scoped: پنجره‌ی تقویم با Teleport بیرون از این کامپوننت (روی body) رندر می‌شه -->
<style>
/* رنگ‌ها از متغیرهای تم پنل (پالت stone و key-active) */
.ui-date-dialog,
.vpd-main,
.vpd-wrapper {
  --dp-bg: var(--color-stone-900, #24140e);
  --dp-header: var(--color-stone-800, #4a2c1d);
  --dp-border: var(--color-stone-700, #7a5238);
  --dp-text: var(--color-stone-100, #f4ebdd);
  --dp-muted: var(--color-stone-400, #c4a98a);
  --dp-faint: var(--color-stone-500, #8a6c52);
  --dp-accent: var(--color-key-active, #f5e6c8);
  --dp-on-accent: var(--color-stone-950, #170c07);
}

/* ---- پنجره‌ی انتخاب تاریخ (روی کل صفحه) ---- */
.ui-date-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgb(0 0 0 / 0.6);
  backdrop-filter: blur(4px);
}

.ui-date-dialog {
  width: min(22rem, 100%);
  max-height: calc(100dvh - 2rem);
  overflow: auto;
  border-radius: 0.75rem;
  background: var(--dp-bg);
  color: var(--dp-text);
  font-family: inherit;
  outline: none;
  /* کادر با box-shadow ساخته می‌شه، نه border: خونه‌های روز عرض ثابت دارن و border جا کم می‌کرد */
  box-shadow:
    0 0 0 1px var(--dp-border),
    0 24px 48px -16px rgb(0 0 0 / 0.7);
}

.ui-date-dialog .vpd-main,
.ui-date-dialog .vpd-content {
  width: 100%;
  max-width: none;
}

.ui-date-close {
  display: block;
  width: 100%;
  padding: 0.75rem 1rem;
  border-top: 1px solid var(--dp-border);
  background: transparent;
  color: var(--dp-accent);
  font: inherit;
  font-size: 0.875rem;
  cursor: pointer;
  transition: background-color 0.15s;
}

.ui-date-close:hover {
  background: color-mix(in srgb, var(--dp-accent) 10%, transparent);
}

/* ---- تم تقویم ---- */
.vpd-content {
  background: var(--dp-bg) !important;
  color: var(--dp-text);
  font-family: inherit;
}

.vpd-header {
  background: var(--dp-header) !important;
  color: var(--dp-text) !important;
}

.vpd-body {
  background: var(--dp-bg) !important;
  color: var(--dp-text);
}

.vpd-controls,
.vpd-controls * {
  color: var(--dp-text);
}

.vpd-controls .vpd-next:hover,
.vpd-controls .vpd-prev:hover {
  color: var(--dp-accent);
}

.vpd-weekday {
  color: var(--dp-muted) !important;
}

.vpd-day,
.vpd-day .vpd-day-text {
  color: var(--dp-text);
}

.vpd-day .vpd-day-effect {
  background: var(--dp-accent) !important;
}

.vpd-day.vpd-selected .vpd-day-text,
.vpd-day.vpd-selected {
  color: var(--dp-on-accent) !important;
}

.vpd-day.vpd-disabled,
.vpd-day.vpd-disabled .vpd-day-text {
  color: var(--dp-faint) !important;
  opacity: 0.5;
}

.vpd-addon-list,
.vpd-month,
.vpd-year {
  background: var(--dp-bg) !important;
  color: var(--dp-text);
}

.vpd-addon-list-item.vpd-selected,
.vpd-month.vpd-selected,
.vpd-year.vpd-selected {
  background: var(--dp-accent) !important;
  color: var(--dp-on-accent) !important;
}

.vpd-actions {
  background: var(--dp-bg) !important;
}

.vpd-actions button {
  color: var(--dp-accent) !important;
}

@media (prefers-reduced-motion: reduce) {
  .vpd-main *,
  .vpd-wrapper * {
    transition: none !important;
    animation: none !important;
  }
}
</style>