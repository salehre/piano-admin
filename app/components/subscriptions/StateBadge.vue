<script setup lang="ts">
import { daysLeftOf, stateOf } from '~/utils/subscriptionState'

// وضعیت اشتراک: فعال / رو به پایان / منقضی‌شده، با تعداد روزهای مانده. now میلی‌ثانیه‌ست (از صفحه میاد تا همه‌ی ردیف‌ها یک «الان» داشته باشن)
const props = defineProps<{ active: boolean; expiresAt: string; now: number }>()
const { at, num } = useAdminT()

const state = computed(() => stateOf(props.active, props.expiresAt, props.now))
const TONES = { active: 'success', expiring: 'warning', expired: 'neutral' } as const
</script>

<template>
  <div>
    <UiBadge :tone="TONES[state]">{{ at(`subscriptions.state.${state}`) }}</UiBadge>
    <p v-if="state !== 'expired'" class="mt-1 text-xs text-stone-400">{{ at('subscriptions.daysLeft', { count: num(daysLeftOf(expiresAt, now)) }) }}</p>
  </div>
</template>
