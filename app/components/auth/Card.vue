<script setup lang="ts">
// کارت صفحه‌های ورود/دسترسی ممنوع: لوگو + عنوان + توضیح، و محتوا توی اسلات
defineProps<{ title: string; hint?: string }>()
</script>

<template>
  <UiCard as="section" surface="panel" class="border border-stone-700/50 p-6 shadow-2xl shadow-black/40 sm:p-8">
    <header class="text-center">
      <BrandMark class="mx-auto size-10 text-key-active" />
      <h1 class="mt-4 text-2xl font-semibold text-key-active">{{ title }}</h1>
      <p v-if="hint" class="mt-1.5 text-sm text-stone-400">{{ hint }}</p>
    </header>
    <slot />
  </UiCard>
</template>