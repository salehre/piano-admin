<script setup lang="ts">
import type { BlogStatus } from '~/repositories/blog'

// وضعیت مقاله: منتشرشده / زمان‌بندی‌شده / پیش‌نویس
defineProps<{ status: BlogStatus }>()
const { at } = useAdminT()
const TONES = { published: 'success', scheduled: 'info', draft: 'neutral' } as const
</script>

<template>
  <UiBadge :tone="TONES[status]">{{ at(`blog.status.${status}`) }}</UiBadge>
</template>