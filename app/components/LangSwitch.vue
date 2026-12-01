<script setup lang="ts">
import type { AdminLang } from '~/composables/useAdminLocale'

const { lang, setLang } = useAdminLocale()
const { at } = useAdminT()

const languages = [
  { code: 'fa', label: 'فارسی' },
  { code: 'en', label: 'English' },
  { code: 'ar', label: 'العربية' },
] as const

const selectedLang = computed({
  get: () => lang.value,
  set: (value: AdminLang) => setLang(value),
})
</script>

<template>
  <label class="relative inline-flex items-center">
    <span class="sr-only">{{ at('nav.language') }}</span>
    <select
      v-model="selectedLang"
      class="min-w-28 cursor-pointer appearance-none rounded-xl border border-stone-700/60 bg-stone-950/40 py-2 ps-3 pe-9 text-sm text-stone-200 outline-none transition hover:bg-stone-800/60 focus-visible:ring-2 focus-visible:ring-key-active/60"
      :aria-label="at('nav.language')"
    >
      <option v-for="language in languages" :key="language.code" :value="language.code" class="bg-stone-900">
        {{ language.label }}
      </option>
    </select>
    <svg class="pointer-events-none absolute inset-e-3 size-4 text-stone-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m7 10 5 5 5-5" />
    </svg>
  </label>
</template>