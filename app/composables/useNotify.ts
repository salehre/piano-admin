import { toast } from 'vue-sonner'

/**
 * اعلان‌های کوتاه پنل (toast با vue-sonner). همه‌ی پیام‌های موفقیت و خطای عملیات (ذخیره، حذف، ...) از همین‌جا می‌گذرن.
 * <AppToaster /> توی app.vue هست، پس اعلان بعد از رفتن به صفحه‌ی دیگه هم می‌مونه.
 */
export function useNotify() {
  return {
    success: (message: string) => toast.success(message),
    // خطا بیشتر نشون داده می‌شه تا خونده بشه
    error: (message: string) => toast.error(message, { duration: 8000 }),
  }
}