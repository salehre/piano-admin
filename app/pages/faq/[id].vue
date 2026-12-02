<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <!-- key: با رفتن از یک سؤال به سؤال دیگه، فرم از نو ساخته می‌شه -->
  <FaqItemForm :id="String(route.params.id)" :key="String(route.params.id)" />
</template>