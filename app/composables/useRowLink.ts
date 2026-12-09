/**
 * کلیک روی هر جای ردیف جدول، صفحه‌ی جزئیات همون ردیف رو باز می‌کنه.
 * اگه کلیک روی دکمه، لینک یا فیلد داخل ردیف باشه، کاری نمی‌کنه تا همون عنصر کار خودش رو بکنه.
 * Ctrl/⌘ + کلیک توی تب جدید باز می‌کنه. اگه کاربر داره متنی رو انتخاب می‌کنه هم ردیف باز نمی‌شه.
 */
const INTERACTIVE = 'a, button, input, select, textarea, label, summary, [role="button"], [role="menuitem"], [data-row-ignore]'

export function useRowLink() {
  function openRow(event: MouseEvent, to: string) {
    const target = event.target as HTMLElement | null
    if (target?.closest(INTERACTIVE)) return
    if (window.getSelection()?.toString()) return
    if (event.ctrlKey || event.metaKey) {
      window.open(to, '_blank')
      return
    }
    void navigateTo(to)
  }

  return { openRow }
}
