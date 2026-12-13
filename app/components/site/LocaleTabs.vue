<script setup lang="ts">
import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES } from '~/repositories/blog'

// تب‌های زبان محتوا (فارسی، English، العربية، Türkçe)؛ نقطه‌ی سبز یعنی توی اون زبان متن نوشته شده
defineProps<{ filled: (code: BlogLocale) => boolean; label: string }>()
const model = defineModel<BlogLocale>({ required: true })
const { at } = useAdminT()
</script>

<template>
  <div class="flex flex-wrap gap-2" role="tablist" :aria-label="label">
    <button
      v-for="l in BLOG_LOCALES"
      :key="l.code"
      type="button"
      role="tab"
      :aria-selected="model === l.code"
      class="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition-colors"
      :class="model === l.code ? 'border-key-active/60 bg-key-active/10 text-stone-50' : 'border-stone-700/60 text-stone-300 hover:bg-stone-800/60'"
      @click="model = l.code"
    >
      {{ l.name }}
      <span v-if="filled(l.code)" class="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
      <span v-if="filled(l.code)" class="sr-only">{{ at('site.pages.langFilled') }}</span>
    </button>
  </div>
</template>
