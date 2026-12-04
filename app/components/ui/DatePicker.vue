<script setup lang="ts">
import DatePicker from 'vue3-persian-datetime-picker'

// انتخابگر تاریخ پنل (پکیج vue3-persian-datetime-picker) با لیبل، راهنما و پیام خطا؛ هم‌ظاهر UiTextField.
// - مقدار (v-model) همیشه تاریخ میلادی به شکل YYYY-MM-DD است، چون بک‌اند همین رو می‌خواد.
// - وقتی زبان پنل فارسیه، تقویم شمسی و ارقام فارسی نشون داده می‌شه؛ برای انگلیسی و عربی تقویم میلادی.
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
const { lang } = useAdminLocale()

const isFa = computed(() => lang.value === 'fa')
const pickerLocale = computed(() => (isFa.value ? 'fa' : 'en'))
const displayFormat = computed(() => (isFa.value ? 'jYYYY/jMM/jDD' : 'YYYY-MM-DD'))

// پکیج یه رنگ اصلی می‌خواد؛ از پالت تم فعلی می‌خونیمش و با عوض‌شدن تم (data-theme) به‌روز می‌شه
const color = ref('#7a5238')
let observer: MutationObserver | undefined

function readThemeColor() {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--color-stone-700').trim()
  if (value) color.value = value
}

onMounted(() => {
  readThemeColor()
  observer = new MutationObserver(readThemeColor)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="ui-date-picker" :class="{ 'is-invalid': !!error, 'is-ltr': !isFa }">
    <label :for="id" class="mb-1.5 block text-sm font-medium">{{ label }}</label>
    <DatePicker
      :id="id"
      v-model="model"
      type="date"
      format="YYYY-MM-DD"
      :display-format="displayFormat"
      :locale="pickerLocale"
      :color="color"
      :convert-numbers="isFa"
      :placeholder="placeholder"
      :min="min"
      :max="max"
      input-class="ui-date-picker-input"
      append-to="body"
      auto-submit
    />
    <p v-if="hint" class="mt-1 text-xs text-stone-400">{{ hint }}</p>
    <p v-if="error" class="mt-1 text-sm text-red-400" role="alert">{{ error }}</p>
  </div>
</template>

<!-- عمداً بدون scoped: پنجره‌ی تقویم ممکنه بیرون از این کامپوننت (روی صفحه) رندر بشه -->
<style>
/* رنگ‌های انتخابگر از متغیرهای تم پنل (پالت stone و key-active) */
.ui-date-picker,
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

/* ---- فیلد ورودی (مثل UiTextField) ---- */
.ui-date-picker .vpd-main {
  width: 100%;
  font-family: inherit;
}

.ui-date-picker .vpd-input-group {
  display: flex;
  width: 100%;
}

.ui-date-picker .vpd-input-group input,
.ui-date-picker input.ui-date-picker-input {
  width: 100%;
  min-width: 0;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--dp-border);
  border-radius: 0.375rem;
  background: var(--dp-bg);
  color: var(--dp-text);
  font: inherit;
  font-size: 0.875rem;
  text-align: start;
  cursor: pointer;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.ui-date-picker.is-ltr .vpd-input-group input {
  direction: ltr;
}

.ui-date-picker .vpd-input-group input::placeholder {
  color: var(--dp-faint);
}

.ui-date-picker .vpd-input-group input:focus {
  border-color: var(--dp-accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dp-accent) 40%, transparent);
}

.ui-date-picker.is-invalid .vpd-input-group input {
  border-color: #f87171;
}

.ui-date-picker .vpd-icon-btn {
  color: var(--dp-muted);
}

/* ---- پنجره‌ی تقویم ---- */
.vpd-wrapper {
  z-index: 100;
}

.vpd-container {
  background: rgb(0 0 0 / 0.55);
  backdrop-filter: blur(4px);
}

.vpd-content {
  overflow: hidden;
  /* کادر با box-shadow ساخته می‌شه، نه border: border عرض داخلی رو کم می‌کرد و ستون هفتم (جمعه) می‌افتاد خط بعد */
  border-radius: 0.75rem;
  background: var(--dp-bg) !important;
  color: var(--dp-text);
  font-family: inherit;
  box-shadow:
    0 0 0 1px var(--dp-border),
    0 24px 48px -16px rgb(0 0 0 / 0.7);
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
  border-top: 1px solid var(--dp-border);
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