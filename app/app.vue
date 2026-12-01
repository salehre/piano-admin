<script setup lang="ts">
const { lang, dir } = useAdminLocale()
const { at } = useAdminT()

useHead({
  htmlAttrs: { lang, dir },
  titleTemplate: (title) => (title ? `${title} | ${at('app.name')}` : at('app.name')),
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
