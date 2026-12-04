<script setup lang="ts">
// قاب اصلی پنل: منوی کناری + هدر + محتوای صفحه. منطق هر بخش توی components/layout/ هست.
const route = useRoute()
const menuOpen = ref(false)
watch(() => route.fullPath, () => (menuOpen.value = false))
</script>

<template>
  <div class="relative isolate min-h-dvh overflow-clip">
    <!-- پرتوی نور مورب پس‌زمینه (مثل سایت) -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-47.5 -left-12 -z-10 h-10 w-[18rem] rotate-50 bg-linear-to-br from-primary-400/25 via-primary-400/8 to-transparent blur-lg"
    />

    <div v-if="menuOpen" class="fixed inset-0 z-30 bg-black/60 lg:hidden" aria-hidden="true" @click="menuOpen = false" />
    <LayoutSidebar v-model:open="menuOpen" />

    <main class="flex min-h-dvh min-w-0 flex-col gap-3 lg:ms-76 lg:pt-3">
      <LayoutHeader :menu-open="menuOpen" @toggle-menu="menuOpen = !menuOpen" />
      <div class="flex-1 px-3 pb-3 sm:px-4 sm:pb-4 lg:px-5 lg:pb-5">
        <slot />
      </div>
    </main>
  </div>
</template>