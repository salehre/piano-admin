<script setup lang="ts">
import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES } from '~/repositories/blog'
import type { StepKind } from '~/repositories/lessons'
import { STEP_KINDS } from '~/repositories/lessons'
import type { StepForm } from '~/composables/useLessonForm'
import { PLAYABLE } from '~/composables/useLessonForm'

// ویرایشگر یک مرحله‌ی درس. زبان فعال از فرم بالاتر میاد (تب زبان‌ها)؛ همه‌ی متن‌ها به همون زبان نوشته می‌شن.
const props = defineProps<{
  step: StepForm
  index: number
  total: number
  locale: BlogLocale
  error: string
}>()
const emit = defineEmits<{
  move: [delta: -1 | 1]
  duplicate: []
  remove: []
  'add-option': []
  'remove-option': [index: number]
  'set-same': [on: boolean]
}>()

const { at } = useAdminT()
const meta = computed(() => BLOG_LOCALES.find((l) => l.code === props.locale)!)
const kindOptions = computed(() => STEP_KINDS.map((k) => ({ value: k, label: at(`lessons.kinds.${k}`) })))
const clefOptions = computed(() => (['treble', 'bass'] as const).map((c) => ({ value: c, label: at(`lessons.clefs.${c}`) })))
const playable = computed(() => PLAYABLE.includes(props.step.kind))
const isQuiz = computed(() => props.step.kind === 'quiz')
const staffForced = computed(() => props.step.kind === 'read')
const staffShown = computed(() => props.step.showStaff || staffForced.value)
const kind = computed<StepKind>({
  get: () => props.step.kind,
  set: (v) => {
    props.step.kind = v
    if (v === 'quiz' && props.step.options.length < 2) {
      props.step.options = [0, 1, 2].map(() => ({ texts: { fa: '', en: '', ar: '', tr: '' }, shared: '' }))
    }
  },
})
</script>

<template>
  <section class="rounded-2xl border p-4 sm:p-5" :class="error ? 'border-red-400/60' : 'border-stone-700/50'" :data-invalid="error ? 'true' : undefined">
    <div class="flex flex-wrap items-center gap-2">
      <span class="grid size-7 place-items-center rounded-full bg-key-active/15 text-sm font-semibold text-key-active">{{ index + 1 }}</span>
      <div class="w-56 max-w-full">
        <UiDropdown v-model="kind" :options="kindOptions" :label="at('lessons.form.stepKind')" />
      </div>
      <div class="ms-auto flex gap-1.5">
        <UiButton size="sm" :disabled="index === 0" :aria-label="at('lessons.form.stepUp')" @click="emit('move', -1)">
          <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6" /></svg>
        </UiButton>
        <UiButton size="sm" :disabled="index === total - 1" :aria-label="at('lessons.form.stepDown')" @click="emit('move', 1)">
          <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </UiButton>
        <UiButton size="sm" :aria-label="at('lessons.form.stepCopy')" @click="emit('duplicate')">
          <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
        </UiButton>
        <UiButton size="sm" variant="danger" :disabled="total <= 1" :aria-label="at('lessons.form.stepDelete')" @click="emit('remove')">
          <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
        </UiButton>
      </div>
    </div>
    <p class="mt-2 text-xs text-stone-400">{{ at(`lessons.kindHints.${step.kind}`) }}</p>

    <div :lang="locale" class="mt-4 space-y-4">
      <UiTextarea v-model="step.text[locale]" :label="isQuiz ? at('lessons.form.question') : at('lessons.form.stepText')" :dir="meta.dir" :rows="isQuiz ? 2 : 4" />

      <UiTextField
        v-if="playable"
        v-model="step.notes"
        :label="at('lessons.form.notes')"
        :placeholder="step.kind === 'chord' ? 'C4 E4 G4' : 'C4 D4 E4'"
        ltr
        autocomplete="off"
      />
      <p v-if="playable" class="-mt-2 text-xs text-stone-400">{{ at('lessons.form.notesHint') }}</p>

      <!-- گزینه‌های آزمون: اولی جواب درسته -->
      <div v-if="isQuiz" class="space-y-3">
        <UiCheckbox :model-value="step.same" :label="at('lessons.form.sameAll')" :description="at('lessons.form.sameAllHint')" @update:model-value="emit('set-same', $event)" />
        <div v-for="(o, k) in step.options" :key="k" class="flex items-end gap-2">
          <div class="min-w-0 flex-1">
            <UiTextField v-if="step.same" v-model="o.shared" :label="k === 0 ? at('lessons.form.correct') : at('lessons.form.wrong', { n: k })" autocomplete="off" />
            <UiTextField v-else v-model="o.texts[locale]" :label="k === 0 ? at('lessons.form.correct') : at('lessons.form.wrong', { n: k })" :ltr="meta.dir === 'ltr'" autocomplete="off" />
          </div>
          <UiButton v-if="k > 0 && step.options.length > 2" size="sm" variant="danger" :aria-label="at('lessons.form.removeOption')" @click="emit('remove-option', k)">
            <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </UiButton>
        </div>
        <UiButton v-if="step.options.length < 6" size="sm" @click="emit('add-option')">{{ at('lessons.form.addOption') }}</UiButton>
        <p class="text-xs text-stone-400">{{ at('lessons.form.optionsHint') }}</p>
      </div>

      <!-- حامل (نت‌خوانی همیشه حامل داره) -->
      <div class="space-y-3 rounded-xl bg-stone-950/30 p-3">
        <UiCheckbox v-if="!staffForced" v-model="step.showStaff" :label="at('lessons.form.showStaff')" :description="at('lessons.form.showStaffHint')" />
        <p v-else class="text-sm font-medium">{{ at('lessons.form.staffTitle') }}</p>
        <div v-if="staffShown" class="grid gap-3 sm:grid-cols-3">
          <div>
            <p class="mb-1.5 text-sm font-medium">{{ at('lessons.form.clef') }}</p>
            <UiDropdown v-model="step.clef" :options="clefOptions" :label="at('lessons.form.clef')" />
          </div>
          <UiTextField v-model="step.staffNotes" :label="at(playable ? 'lessons.form.staffNotesOptional' : 'lessons.form.staffNotes')" ltr autocomplete="off" />
          <UiTextField v-model="step.beats" :label="at('lessons.form.beats')" placeholder="1 1 2" ltr autocomplete="off" />
        </div>
        <p v-if="staffShown" class="text-xs text-stone-400">{{ at('lessons.form.staffHint') }}</p>
      </div>
    </div>

    <UiAlert v-if="error" variant="warning" class="mt-4">{{ error }}</UiAlert>
  </section>
</template>
