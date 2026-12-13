<script setup lang="ts">
import type { AboutContent } from '~/repositories/site'
import { ABOUT_FEATURES, ABOUT_VALUES } from '~/repositories/site'

// ویرایش متن یک زبان از صفحه‌ی «درباره‌ی ما». ساختار صفحه ثابته (آیکون‌ها و چیدمان توی سایت)؛ فقط متن‌ها عوض می‌شن.
const props = defineProps<{ dir: 'rtl' | 'ltr' }>()
const model = defineModel<AboutContent>({ required: true })

const { at, num } = useAdminT()
const ltr = computed(() => props.dir === 'ltr')
const card = 'rounded-2xl border border-stone-700/60 bg-stone-950/30 p-4 space-y-4'
</script>

<template>
  <div class="space-y-4" :dir="dir">
    <section :class="card">
      <h3 class="text-base font-semibold text-stone-50">{{ at('site.pages.aboutGroups.header') }}</h3>
      <UiTextField v-model="model.title" :label="at('site.pages.title')" :ltr="ltr" autocomplete="off" />
      <UiTextarea v-model="model.subtitle" :label="at('site.pages.subtitle')" :dir="dir" :rows="2" />
    </section>

    <section :class="card">
      <h3 class="text-base font-semibold text-stone-50">{{ at('site.pages.aboutGroups.story') }}</h3>
      <UiTextField v-model="model.story.title" :label="at('site.pages.title')" :ltr="ltr" autocomplete="off" />
      <UiTextarea v-model="model.story.p1" :label="at('site.pages.paragraph', { n: num(1) })" :dir="dir" :rows="3" />
      <UiTextarea v-model="model.story.p2" :label="at('site.pages.paragraph', { n: num(2) })" :dir="dir" :rows="3" />
    </section>

    <section :class="card">
      <h3 class="text-base font-semibold text-stone-50">{{ at('site.pages.aboutGroups.features') }}</h3>
      <UiTextField v-model="model.features.title" :label="at('site.pages.title')" :ltr="ltr" autocomplete="off" />
      <div v-for="(id, i) in ABOUT_FEATURES" :key="id" class="space-y-3 rounded-xl border border-stone-700/40 p-3">
        <p class="text-sm font-medium text-stone-300">{{ at('site.pages.feature', { n: num(i + 1) }) }}</p>
        <UiTextField v-model="model.features.items[id].title" :label="at('site.pages.itemTitle')" :ltr="ltr" autocomplete="off" />
        <UiTextarea v-model="model.features.items[id].text" :label="at('site.pages.itemText')" :dir="dir" :rows="2" />
      </div>
    </section>

    <section :class="card">
      <h3 class="text-base font-semibold text-stone-50">{{ at('site.pages.aboutGroups.values') }}</h3>
      <UiTextField v-model="model.values.title" :label="at('site.pages.title')" :ltr="ltr" autocomplete="off" />
      <div v-for="(id, i) in ABOUT_VALUES" :key="id" class="space-y-3 rounded-xl border border-stone-700/40 p-3">
        <p class="text-sm font-medium text-stone-300">{{ at('site.pages.value', { n: num(i + 1) }) }}</p>
        <UiTextField v-model="model.values.items[id].title" :label="at('site.pages.itemTitle')" :ltr="ltr" autocomplete="off" />
        <UiTextarea v-model="model.values.items[id].text" :label="at('site.pages.itemText')" :dir="dir" :rows="2" />
      </div>
    </section>

    <section :class="card">
      <h3 class="text-base font-semibold text-stone-50">{{ at('site.pages.aboutGroups.creator') }}</h3>
      <UiTextField v-model="model.creator.title" :label="at('site.pages.title')" :ltr="ltr" autocomplete="off" />
      <UiTextarea v-model="model.creator.text" :label="at('site.pages.itemText')" :dir="dir" :rows="3" />
    </section>

    <section :class="card">
      <h3 class="text-base font-semibold text-stone-50">{{ at('site.pages.aboutGroups.cta') }}</h3>
      <UiTextField v-model="model.cta.title" :label="at('site.pages.title')" :ltr="ltr" autocomplete="off" />
      <UiTextarea v-model="model.cta.text" :label="at('site.pages.itemText')" :dir="dir" :rows="2" />
    </section>
  </div>
</template>
