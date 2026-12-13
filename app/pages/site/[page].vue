<script setup lang="ts">
import { isPageKey } from '~/repositories/site'

// /site/terms، /site/privacy و /site/about؛ مسیر ثابت contact قبل از این می‌شینه
const route = useRoute()
const { at } = useAdminT()
const page = computed(() => String(route.params.page))
const valid = computed(() => isPageKey(page.value))
</script>

<template>
  <!-- key: با رفتن از یک صفحه به صفحه‌ی دیگه، فرم از نو ساخته می‌شه -->
  <SitePageEditor v-if="isPageKey(page)" :key="page" :page="page" />
  <UiAlert v-else-if="!valid" variant="warning" class="mx-auto max-w-3xl">{{ at('admin.errors.pages.notFound') }}</UiAlert>
</template>
