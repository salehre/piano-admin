<script setup lang="ts">
import { THEMES, THEME_SWATCH } from '~/composables/useAdminTheme'
import type { AdminLang } from '~/composables/useAdminLocale'

const { at } = useAdminT()
const { theme, setTheme } = useAdminTheme()
const { lang, setLang } = useAdminLocale()

useHead({ title: () => at('settings.title') })

// اسم هر زبان به خود همون زبان نوشته می‌شه، پس ترجمه نمی‌خواد
const LANGS: readonly { value: AdminLang; label: string; code: string }[] = [
  { value: 'fa', label: 'فارسی', code: 'FA' },
  { value: 'en', label: 'English', code: 'EN' },
  { value: 'ar', label: 'العربية', code: 'AR' },
  { value: 'tr', label: 'Türkçe', code: 'TR' },
]

const themes = computed(() => THEMES.map((value) => ({ value, label: at(`themes.${value}`), swatch: THEME_SWATCH[value] })))
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('settings.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('settings.hint') }}</p>
    </div>

    <UiCard surface="panel" radius="1.25rem" class="p-5">
      <h2 id="settings-theme" class="text-base font-semibold text-stone-50">{{ at('settings.theme.title') }}</h2>
      <p class="mt-1 text-sm text-stone-400">{{ at('settings.theme.hint') }}</p>
      <div role="radiogroup" aria-labelledby="settings-theme" class="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          v-for="t in themes"
          :key="t.value"
          type="button"
          role="radio"
          :aria-checked="theme === t.value"
          class="flex flex-col gap-3 rounded-2xl border p-3 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
          :class="theme === t.value ? 'border-primary-400 bg-stone-800/60' : 'border-stone-700/40 hover:bg-stone-800/30'"
          @click="setTheme(t.value)"
        >
          <span class="block h-16 w-full rounded-xl border border-stone-700/40" :style="{ background: t.swatch }" aria-hidden="true" />
          <span class="flex items-center justify-between gap-2 text-sm font-medium text-stone-100">
            {{ t.label }}
            <svg v-if="theme === t.value" viewBox="0 0 24 24" class="size-4 shrink-0 text-primary-400" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
          </span>
        </button>
      </div>
    </UiCard>

    <UiCard surface="panel" radius="1.25rem" class="p-5">
      <h2 id="settings-lang" class="text-base font-semibold text-stone-50">{{ at('settings.language.title') }}</h2>
      <p class="mt-1 text-sm text-stone-400">{{ at('settings.language.hint') }}</p>
      <div role="radiogroup" aria-labelledby="settings-lang" class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          v-for="l in LANGS"
          :key="l.value"
          type="button"
          role="radio"
          :aria-checked="lang === l.value"
          class="flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
          :class="lang === l.value ? 'border-primary-400 bg-stone-800/60' : 'border-stone-700/40 hover:bg-stone-800/30'"
          @click="setLang(l.value)"
        >
          <span class="text-sm font-medium text-stone-100">{{ l.label }}</span>
          <span class="flex items-center gap-2 text-xs text-stone-400">
            <bdi dir="ltr">{{ l.code }}</bdi>
            <svg v-if="lang === l.value" viewBox="0 0 24 24" class="size-4 text-primary-400" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
          </span>
        </button>
      </div>
    </UiCard>
  </div>
</template>
