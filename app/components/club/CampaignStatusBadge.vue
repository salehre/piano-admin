<script setup lang="ts">
import type { CampaignStatus } from '~/repositories/clubCampaigns'

// وضعیت ارسال ایمیل باشگاه: در صف / در حال ارسال / ارسال شد / ناموفق
defineProps<{ status: CampaignStatus }>()
const { at } = useAdminT()

const TONES = { queued: 'neutral', sending: 'info', sent: 'success', failed: 'warning' } as const
</script>

<template>
  <UiBadge :tone="TONES[status] ?? 'neutral'">{{ at(`club.campaigns.status.${status}`) }}</UiBadge>
</template>
