<script setup lang="ts">
import type { UserSubscription } from '~/repositories/users'

// پلن کاربر: پریمیوم (با تاریخ پایان) یا رایگان
defineProps<{ subscription: UserSubscription }>()
const { at } = useAdminT()
const { d } = useI18n()
</script>

<template>
  <div>
    <UiBadge :tone="subscription.plan === 'premium' ? 'success' : 'neutral'">
      {{ subscription.plan === 'premium' ? at('users.plan.premium') : at('users.plan.free') }}
    </UiBadge>
    <p v-if="subscription.plan === 'premium' && subscription.expiresAt" class="mt-1 text-xs text-stone-400">
      {{ at('users.plan.until', { date: d(new Date(subscription.expiresAt), 'long') }) }}
    </p>
  </div>
</template>