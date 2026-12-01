<script setup lang="ts">
// قاب صفحه‌های بدون منو (ورود، دسترسی ممنوع): کارت وسط صفحه + تم/زبان بالای کارت
</script>

<template>
  <div class="relative isolate grid min-h-dvh place-items-center overflow-clip p-4 text-stone-100">
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-47.5 -left-12 -z-10 h-10 w-[18rem] rotate-50 bg-linear-to-br from-primary-400/25 via-primary-400/8 to-transparent blur-lg"
    />
    <div class="w-full max-w-sm">
      <LayoutPreferences class="mb-4 justify-end" />
      <slot />
    </div>
  </div>
</template>