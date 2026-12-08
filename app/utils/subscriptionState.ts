// وضعیت یک اشتراک برای نمایش توی پنل. هیچ وابستگی به Nuxt/Vue نداره.
// EXPIRING_DAYS همون EXPIRING_DAYS کنترلر SubscriptionController توی بک‌اند ـه (فیلتر «رو به پایان»).

export const EXPIRING_DAYS = 7

export type SubscriptionState = 'active' | 'expiring' | 'expired'

const DAY_MS = 24 * 60 * 60 * 1000

/** روزهای باقی‌مانده (رو به بالا گرد می‌شه)؛ برای اشتراک تموم‌شده ۰ */
export function daysLeftOf(expiresAt: string, now: number): number {
  const end = Date.parse(expiresAt)
  return Number.isNaN(end) ? 0 : Math.max(0, Math.ceil((end - now) / DAY_MS))
}

export function stateOf(active: boolean, expiresAt: string, now: number): SubscriptionState {
  if (!active) return 'expired'
  return daysLeftOf(expiresAt, now) <= EXPIRING_DAYS ? 'expiring' : 'active'
}
