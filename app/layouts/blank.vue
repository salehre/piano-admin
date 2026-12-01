<script setup lang="ts">
// قاب صفحه‌های بدون منو (ورود، دسترسی ممنوع) با انتخاب‌گر زبان شناور.
</script>

<template>
  <div class="relative isolate flex min-h-dvh flex-col overflow-clip text-stone-100">
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-47.5 -left-12 -z-10 h-10 w-[18rem] rotate-50 bg-linear-to-br from-primary-400/25 via-primary-400/8 to-transparent blur-lg"
    />

    <div class="absolute inset-e-6 top-6 z-10">
      <LayoutLangSwitch />
    </div>

    <main class="grid flex-1 place-items-center p-4">
      <div class="w-full max-w-sm">
        <slot />
      </div>
    </main>
  </div>
</template>