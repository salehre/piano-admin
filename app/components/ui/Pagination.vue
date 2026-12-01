<script setup lang="ts">
// صفحه‌بندی ساده: قبلی / صفحه x از y / بعدی. v-model:page عدد صفحه (از ۱) است.
defineProps<{ lastPage: number; disabled?: boolean }>()
const page = defineModel<number>('page', { required: true })
const { at, num } = useAdminT()
</script>

<template>
  <div class="flex items-center gap-3">
    <UiButton size="sm" :disabled="disabled || page <= 1" @click="page -= 1">{{ at('common.previous') }}</UiButton>
    <span class="text-sm text-stone-300">{{ at('common.pageOf', { page: num(page), last: num(lastPage) }) }}</span>
    <UiButton size="sm" :disabled="disabled || page >= lastPage" @click="page += 1">{{ at('common.next') }}</UiButton>
  </div>
</template>