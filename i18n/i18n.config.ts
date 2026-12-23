const dateLong = { year: 'numeric', month: 'long', day: 'numeric' } as const
const dateTimeShort = { dateStyle: 'medium', timeStyle: 'short' } as const
const numbers = {
  /** عدد ساده بدون جداکننده‌ی هزارگان (مثلاً سال) */
  plain: { useGrouping: false },
  percent: { style: 'percent', maximumFractionDigits: 0 },
} as const

// برای عربی ارقام لاتین (0-9) استفاده می‌شه تا با متن‌های ترجمه‌شده یکدست باشه؛
// اگه ارقام عربی-هندی (٠-٩) می‌خوای، numberingSystem رو بردار.
const latn = { numberingSystem: 'latn' } as const
const arNumbers = {
  plain: { ...numbers.plain, ...latn },
  percent: { ...numbers.percent, ...latn },
} as const

export default defineI18nConfig(() => ({
  // متن گم‌شده توی هر زبان از انگلیسی برداشته می‌شه
  fallbackLocale: 'en',
  datetimeFormats: {
    en: { long: dateLong, short: dateTimeShort },
    tr: { long: dateLong, short: dateTimeShort },
    ar: { long: { ...dateLong, ...latn }, short: { ...dateTimeShort, ...latn } },
    fa: {
      long: { ...dateLong, calendar: 'persian' },
      short: { ...dateTimeShort, calendar: 'persian' },
    },
  },
  numberFormats: { en: numbers, fa: numbers, ar: arNumbers, tr: numbers },
}))
