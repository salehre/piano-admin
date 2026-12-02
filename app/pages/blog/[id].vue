<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <!-- key: با رفتن از یک مقاله به مقاله‌ی دیگه، فرم از نو ساخته می‌شه -->
  <BlogPostForm :id="String(route.params.id)" :key="String(route.params.id)" />
</template>