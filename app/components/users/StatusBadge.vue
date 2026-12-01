<script setup lang="ts">
// نقش کاربر (user | support | admin) به‌صورت برچسب رنگی
defineProps<{ status: string }>()
const { at } = useAdminT()
const TONES = { admin: 'warning', support: 'info' } as const
</script>

<template>
  <UiBadge :tone="TONES[status as keyof typeof TONES] ?? 'neutral'">{{ at(`status.${status}`) }}</UiBadge>
</template>