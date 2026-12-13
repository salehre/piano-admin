<script setup lang="ts">
import type { LegalForm } from '~/composables/useSitePageForm'

// ویرایش متن یک زبان از صفحه‌ی قوانین یا حریم خصوصی: عنوان، مقدمه و بخش‌ها (عنوان + متن + لیست اختیاری)
const props = defineProps<{ dir: 'rtl' | 'ltr'; maxSections: number }>()
const model = defineModel<LegalForm>({ required: true })
defineEmits<{ add: []; remove: [index: number]; move: [index: number, delta: -1 | 1] }>()

const { at, num } = useAdminT()
const ltr = computed(() => props.dir === 'ltr')
</script>

<template>
  <div class="space-y-4" :dir="dir">
    <UiTextField v-model="model.title" :label="at('site.pages.title')" :ltr="ltr" autocomplete="off" />
    <UiTextarea v-model="model.intro" :label="at('site.pages.intro')" :hint="at('site.pages.introHint')" :dir="dir" :rows="3" />

    <div class="flex items-center justify-between gap-3 pt-2">
      <h3 class="text-base font-semibold text-stone-50">{{ at('site.pages.sections') }}</h3>
      <span class="text-xs text-stone-400">{{ num(model.sections.length) }} / {{ num(maxSections) }}</span>
    </div>
    <p v-if="!model.sections.length" class="rounded-xl border border-dashed border-stone-700/60 p-4 text-sm text-stone-400">{{ at('site.pages.noSections') }}</p>

    <ol class="space-y-4">
      <li v-for="(s, i) in model.sections" :key="s.key" class="rounded-2xl border border-stone-700/60 bg-stone-950/30 p-4">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p class="text-sm font-medium text-stone-200">{{ at('site.pages.section', { n: num(i + 1) }) }}</p>
          <div class="flex items-center gap-2">
            <UiButton size="sm" :disabled="i === 0" :aria-label="at('site.pages.moveUp')" :title="at('site.pages.moveUp')" @click="$emit('move', i, -1)">↑</UiButton>
            <UiButton size="sm" :disabled="i === model.sections.length - 1" :aria-label="at('site.pages.moveDown')" :title="at('site.pages.moveDown')" @click="$emit('move', i, 1)">↓</UiButton>
            <UiButton size="sm" variant="danger" @click="$emit('remove', i)">{{ at('common.delete') }}</UiButton>
          </div>
        </div>
        <div class="space-y-4">
          <UiTextField v-model="s.title" :label="at('site.pages.sectionTitle')" :ltr="ltr" autocomplete="off" />
          <UiTextarea v-model="s.text" :label="at('site.pages.sectionText')" :dir="dir" :rows="4" />
          <UiTextarea v-model="s.items" :label="at('site.pages.sectionItems')" :hint="at('site.pages.sectionItemsHint')" :dir="dir" :rows="3" />
        </div>
      </li>
    </ol>

    <UiButton :disabled="model.sections.length >= maxSections" @click="$emit('add')">{{ at('site.pages.addSection') }}</UiButton>
  </div>
</template>
