// نوشتار نت‌های آهنگ (همون چیزی که سایت و سرور می‌خونن): توکن‌هایی با فاصله، «نت:ضرب»، آکورد با +، سکوت با r، و | فقط برای خوانایی.
// مثال: C4:1 E4:1 G4+C5:2 r:1 | ...
const NOTE_RE = /^[A-G]#?-?\d$/
export const TOKEN_BEATS_MAX = 16

/** تعداد نت‌های یک دست؛ اگه نوشتار نامعتبر باشه null (سکوت نت حساب نمی‌شه) */
export function countNotes(src: string): number | null {
  let count = 0
  for (const token of src.trim().split(/\s+/)) {
    if (token === '' || token === '|') continue
    const parts = token.split(':')
    if (parts.length !== 2) return null
    const [names = '', len = ''] = parts
    const beats = Number(len)
    if (len.trim() === '' || !Number.isFinite(beats) || beats <= 0 || beats > TOKEN_BEATS_MAX) return null
    if (names === 'r') continue
    for (const note of names.split('+')) {
      if (!NOTE_RE.test(note)) return null
      count++
    }
  }
  return count
}
