<script setup lang="ts">
import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES } from '~/repositories/blog'
import { STEP_KINDS } from '~/repositories/lessons'

// فرم ساخت/ویرایش درس. id = null یعنی درس جدید.
const props = defineProps<{ id: string | null }>()

const { at, num } = useAdminT()
const {
  item, loading, error, notFound, busy, form, errors, stepErrors, missing,
  load, save, remove, addStep, removeStep, moveStep, duplicateStep, addOption, removeOption, setSame,
} = useLessonForm(props.id)

useHead({ title: () => (props.id === null ? at('lessons.form.newTitle') : item.value?.title || at('lessons.form.editTitle')) })
onMounted(load)

const statusOptions = computed<{ value: 'published' | 'draft'; label: string }[]>(() => [
  { value: 'published', label: at('lessons.status.published') },
  { value: 'draft', label: at('lessons.status.draft') },
])
const statusModel = computed<'published' | 'draft'>({
  get: () => (form.isPublished ? 'published' : 'draft'),
  set: (v) => {
    form.isPublished = v === 'published'
  },
})

/** زبان فعال برای کل صفحه: عنوان، توضیح و متن همه‌ی مرحله‌ها به همین زبان نوشته می‌شن */
const activeLocale = ref<BlogLocale>('fa')
const activeMeta = computed(() => BLOG_LOCALES.find((l) => l.code === activeLocale.value)!)

const deleteOpen = ref(false)
const isNew = computed(() => props.id === null)
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <NuxtLink to="/lessons" class="inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-stone-50">
      <svg viewBox="0 0 24 24" class="size-4 rtl:rotate-180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {{ at('lessons.form.back') }}
    </NuxtLink>

    <div v-if="loading" class="h-80 animate-pulse rounded-[20px] bg-stone-950/40" :aria-label="at('common.loading')" aria-busy="true" />

    <UiAlert v-else-if="notFound" variant="warning">{{ at('admin.errors.lessons.notFound') }}</UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <template v-else>
      <h1 class="text-2xl font-bold text-stone-50">{{ isNew ? at('lessons.form.newTitle') : at('lessons.form.editTitle') }}</h1>

      <form class="space-y-5" novalidate @submit.prevent="save">
        <!-- زبان فعال: بالای صفحه می‌مونه تا هنگام اسکرول هم در دسترس باشه -->
        <div class="sticky top-2 z-10 rounded-2xl border border-stone-700/50 bg-stone-900/90 p-3 backdrop-blur">
          <p class="mb-2 text-xs text-stone-400">{{ at('lessons.form.langHint') }}</p>
          <div class="flex flex-wrap gap-2" role="tablist" :aria-label="at('lessons.form.language')">
            <button
              v-for="l in BLOG_LOCALES"
              :key="l.code"
              type="button"
              role="tab"
              :aria-selected="activeLocale === l.code"
              class="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition-colors"
              :class="activeLocale === l.code ? 'border-key-active/60 bg-key-active/10 text-stone-50' : 'border-stone-700/60 text-stone-300 hover:bg-stone-800/60'"
              @click="activeLocale = l.code"
            >
              {{ l.name }}
              <span v-if="missing(l.code) === 0" class="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
              <span v-else class="rounded-full bg-amber-500/20 px-1.5 text-xs text-amber-300">{{ at('lessons.form.missing', { count: num(missing(l.code)) }) }}</span>
            </button>
          </div>
        </div>

        <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('lessons.form.sectionInfo') }}</h2>
          <div :key="activeLocale" class="mt-4 space-y-4" :lang="activeLocale">
            <UiTextField v-model="form.titles[activeLocale]" :label="at('lessons.form.lessonTitle')" :ltr="activeMeta.dir === 'ltr'" :error="errors.titles" autocomplete="off" />
            <UiTextField v-model="form.descs[activeLocale]" :label="at('lessons.form.lessonDesc')" :ltr="activeMeta.dir === 'ltr'" autocomplete="off" />
          </div>
          <div class="mt-4 max-w-xs">
            <p class="mb-1.5 text-sm font-medium">{{ at('lessons.form.status') }}</p>
            <UiDropdown v-model="statusModel" :options="statusOptions" :label="at('lessons.form.status')" />
            <p class="mt-1 text-xs text-stone-400">{{ at('lessons.form.statusHint') }}</p>
          </div>
        </UiCard>

        <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('lessons.form.sectionSteps') }}</h2>
          <p class="mt-1 text-sm text-stone-400">{{ at('lessons.form.stepsHint') }}</p>
          <UiAlert v-if="errors.steps" variant="warning" class="mt-3">{{ errors.steps }}</UiAlert>

          <div class="mt-4 space-y-4">
            <LessonsStepEditor
              v-for="(s, i) in form.steps"
              :key="s.key"
              :step="s"
              :index="i"
              :total="form.steps.length"
              :locale="activeLocale"
              :error="stepErrors[i] ?? ''"
              @move="moveStep(i, $event)"
              @duplicate="duplicateStep(i)"
              @remove="removeStep(i)"
              @add-option="addOption(s)"
              @remove-option="removeOption(s, $event)"
              @set-same="setSame(s, $event)"
            />
          </div>

          <div class="mt-5">
            <p class="mb-2 text-sm font-medium">{{ at('lessons.form.addStep') }}</p>
            <div class="flex flex-wrap gap-2">
              <UiButton v-for="k in STEP_KINDS" :key="k" size="sm" :disabled="form.steps.length >= 40" @click="addStep(k)">+ {{ at(`lessons.kinds.${k}`) }}</UiButton>
            </div>
          </div>
        </UiCard>

        <div class="flex flex-wrap items-center gap-3">
          <UiButton type="submit" variant="primary" :disabled="busy">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
          <UiButton v-if="!isNew" variant="danger" class="ms-auto" :disabled="busy" @click="deleteOpen = true">{{ at('common.delete') }}</UiButton>
        </div>
      </form>

      <UiConfirmDialog
        v-model:open="deleteOpen"
        :title="at('lessons.form.confirmTitle')"
        :message="at('lessons.form.confirmMessage', { title: item?.title || '' })"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('common.delete')"
        @confirm="remove"
      />
    </template>
  </div>
</template>
