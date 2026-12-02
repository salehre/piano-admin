// تبدیل متن ساده‌ی ادیتور بلاگ ⇄ بلوک‌های ذخیره‌شده. وابسته به Vue/Nuxt نیست.
//
// قاعده‌ی نوشتن (همون که زیر ادیتور به ادمین نشون داده می‌شه):
//   • پاراگراف‌ها با یک خط خالی از هم جدا می‌شن (خط‌های پشت‌سرهم یک پاراگرافن)
//   • خطی که با «## » شروع بشه، تیتر می‌شه
//   • خط‌هایی که با «- » شروع بشن، یک لیست می‌شن
// بعداً که ادیتور بهتری گذاشتیم، فقط همین فایل و کامپوننت فرم عوض می‌شه؛ فرمت ذخیره‌شده (بلوک‌ها) همونه.

export type BlogBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'ul'; items: string[] }

export function parseBlocks(source: string): BlogBlock[] {
  const blocks: BlogBlock[] = []
  let paragraph: string[] = []
  let list: string[] = []

  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: 'p', text: paragraph.join(' ') })
    paragraph = []
  }
  const flushList = () => {
    if (list.length) blocks.push({ type: 'ul', items: list })
    list = []
  }

  for (const rawLine of source.replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim()
    if (!line) {
      flushParagraph()
      flushList()
    } else if (line.startsWith('## ')) {
      flushParagraph()
      flushList()
      const text = line.slice(3).trim()
      if (text) blocks.push({ type: 'h2', text })
    } else if (line.startsWith('- ')) {
      flushParagraph()
      const item = line.slice(2).trim()
      if (item) list.push(item)
    } else {
      flushList()
      paragraph.push(line)
    }
  }
  flushParagraph()
  flushList()
  return blocks
}

export function serializeBlocks(blocks: readonly BlogBlock[]): string {
  return blocks
    .map((b) => (b.type === 'h2' ? `## ${b.text}` : b.type === 'ul' ? b.items.map((i) => `- ${i}`).join('\n') : b.text))
    .join('\n\n')
}