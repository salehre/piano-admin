<script setup lang="ts">
import type { AdminLang } from '~/composables/useAdminLocale'

const { lang, setLang } = useAdminLocale()
const { at } = useAdminT()

// اسم هر زبان به خود همون زبان نوشته می‌شه، پس ترجمه نمی‌خواد
const options = [
  { value: 'fa', label: 'فارسی' },
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'العربية' },
  { value: 'tr', label: 'Türkçe' },
] as const

const selected = computed<AdminLang>({ get: () => lang.value, set: (value) => void setLang(value) })
</script>

<template>
  <UiDropdown v-model="selected" :options="options" :label="at('nav.language')" />
</template>