<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <!-- key: با رفتن از یک درس به درس دیگه، فرم از نو ساخته می‌شه -->
  <LessonsForm :id="String(route.params.id)" :key="String(route.params.id)" />
</template>
