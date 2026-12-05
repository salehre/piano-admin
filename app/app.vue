<script setup lang="ts">
const { lang, dir } = useAdminLocale()
const { at } = useAdminT()
const { theme } = useAdminTheme()

const THEME_COLORS: Record<string, string> = { dark: '#170701', navy: '#070d1a', wine: '#14040a', light: '#F5E6C8' }

useHead({
  htmlAttrs: { lang, dir, 'data-theme': computed(() => theme.value) },
  meta: [{ name: 'theme-color', content: computed(() => THEME_COLORS[theme.value] ?? '#170701') }],
  titleTemplate: (title) => (title ? `${at('app.name')} | ${title}` : at('app.name')),
})
</script>

<template>
  <NuxtPwaManifest />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <AppToaster />
</template>