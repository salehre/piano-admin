<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <!-- key: با رفتن از یک آهنگ به آهنگ دیگه، فرم از نو ساخته می‌شه -->
  <SongsForm :id="String(route.params.id)" :key="String(route.params.id)" />
</template>
