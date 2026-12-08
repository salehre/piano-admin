// خوندن عدد صحیح از فیلد متنی: ارقام فارسی و عربی هم قبول می‌شن؛ هر چیز دیگه (اعشار، منفی، حروف، خالی) null.
const PERSIAN_ZERO = 0x06f0
const ARABIC_ZERO = 0x0660

export function parseWholeNumber(raw: string): number | null {
  const latin = raw.replace(/[۰-۹٠-٩]/g, (ch) => {
    const code = ch.charCodeAt(0)
    return String(code >= PERSIAN_ZERO && code <= PERSIAN_ZERO + 9 ? code - PERSIAN_ZERO : code - ARABIC_ZERO)
  }).trim()
  if (!/^\d{1,9}$/.test(latin)) return null
  return Number(latin)
}
