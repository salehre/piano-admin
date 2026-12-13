<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <!-- key: با رفتن از یک کد به کد دیگه، فرم از نو ساخته می‌شه -->
  <CouponsEditForm :id="String(route.params.id)" :key="String(route.params.id)" />
</template>
