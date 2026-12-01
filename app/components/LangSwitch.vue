<script setup lang="ts">
// تغییر زبان پنل بین فارسی و انگلیسی
const { lang, setLang } = useAdminLocale()
const { at } = useAdminT()

const languages = [
  { code: 'fa', label: 'فارسی' },
  { code: 'en', label: 'English' },
] as const
</script>

<template>
  <div class="flex items-center gap-2 text-xs text-stone-500">
    <span>{{ at('nav.language') }}</span>
    <button
      v-for="l in languages"
      :key="l.code"
      type="button"
      class="rounded-lg px-2 py-1 text-sm"
      :class="lang === l.code ? 'bg-stone-800 text-stone-50' : 'text-stone-400 hover:text-stone-100'"
      :aria-pressed="lang === l.code"
      @click="setLang(l.code)"
    >
      {{ l.label }}
    </button>
  </div>
</template>
