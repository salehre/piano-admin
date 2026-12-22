// دسترسی به API متن ایمیل‌ها و صفحه‌های باشگاه (/api/admin/messages). فقط ادمین.
/** قالب → فیلد → متن */
export type MessageTexts = Record<string, Record<string, string>>

export interface MessagesResponse {
  /** متن‌های مؤثر (پیش‌فرض + تغییرهای ادمین) */
  values: MessageTexts
  /** متن پیش‌فرض هر فیلد (برای «برگرداندن به پیش‌فرض») */
  defaults: MessageTexts
  limits: { subject: number; text: number }
}

export function useMessagesRepository() {
  const api = useAdminApi()
  return {
    get: () => api.get<MessagesResponse>('/messages'),
    update: (body: MessageTexts) => api.put<MessagesResponse>('/messages', body),
    /** ایمیل تأیید آزمایشی به ایمیل خود ادمین */
    test: () => api.post<{ sentTo: string }>('/messages/test', {}),
  }
}
