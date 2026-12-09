// خوندن نت‌ها و طول نت‌ها از فیلدهای متنی فرم درس (همون قوانین سرور؛ سرور هم دوباره چک می‌کنه)
const NOTE_RE = /^[A-G]#?-?\d$/
const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** نت‌هایی که کاربر باید بزنه بین C3 و C5 باشن تا روی کوچک‌ترین پیانوی سایت (۲۵ کلید) هم جواب بدن */
export const PLAY_MIDI = { min: 48, max: 72 }
export const BEATS_MAX = 16

export function midiOf(note: string): number {
  const m = /^([A-G])(#?)(-?\d)$/.exec(note)!
  return SEMITONES[m[1]!]! + (m[2] ? 1 : 0) + (Number(m[3]) + 1) * 12
}

const PERSIAN_ZERO = 0x06f0
const ARABIC_ZERO = 0x0660
const latinDigits = (raw: string) =>
  raw.replace(/[۰-۹٠-٩]/g, (ch) => String(ch.charCodeAt(0) >= PERSIAN_ZERO ? ch.charCodeAt(0) - PERSIAN_ZERO : ch.charCodeAt(0) - ARABIC_ZERO)).replace('٫', '.')

/** «c4 e4, G4» → ['C4','E4','G4']؛ هر توکن نامعتبر یعنی null. خالی = [] */
export function parseNotes(raw: string): string[] | null {
  const tokens = latinDigits(raw).split(/[\s,،]+/).filter(Boolean).map((t) => t.charAt(0).toUpperCase() + t.slice(1))
  return tokens.every((t) => NOTE_RE.test(t)) ? tokens : null
}

/** «1 1 2 0.5» → [1,1,2,0.5]؛ هر مقدار نامعتبر (غیرعدد، صفر، بیشتر از ۱۶) یعنی null. خالی = [] */
export function parseBeats(raw: string): number[] | null {
  const tokens = latinDigits(raw).split(/[\s,،]+/).filter(Boolean)
  const out = tokens.map((t) => (/^\d{1,2}(\.\d{1,2})?$|^\.\d{1,2}$/.test(t) ? Number(t) : NaN))
  return out.every((b) => b > 0 && b <= BEATS_MAX) ? out : null
}

export const inPlayRange = (note: string) => {
  const midi = midiOf(note)
  return midi >= PLAY_MIDI.min && midi <= PLAY_MIDI.max
}
