<script setup lang="ts">
import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES } from '~/repositories/blog'
import { SONG_CATEGORIES } from '~/repositories/songs'

// فرم ساخت/ویرایش آهنگ تمرین. id = null یعنی آهنگ جدید.
const props = defineProps<{ id: string | null }>()

const { at, num } = useAdminT()
const { item, loading, error, notFound, busy, form, errors, rightCount, leftCount, filled, load, save, remove } = useSongForm(props.id)

useHead({ title: () => (props.id === null ? at('songs.form.newTitle') : item.value?.title || at('songs.form.editTitle')) })
onMounted(load)

const statusOptions = computed<{ value: 'published' | 'draft'; label: string }[]>(() => [
  { value: 'published', label: at('songs.status.published') },
  { value: 'draft', label: at('songs.status.draft') },
])
const statusModel = computed<'published' | 'draft'>({
  get: () => (form.isPublished ? 'published' : 'draft'),
  set: (v) => {
    form.isPublished = v === 'published'
  },
})
const levelOptions = computed(() => ['1', '2', '3'].map((v) => ({ value: v, label: at(`songs.levels.${v}`) })))
const categoryOptions = computed(() => SONG_CATEGORIES.map((c) => ({ value: c, label: at(`songs.categories.${c}`) })))

const activeLocale = ref<BlogLocale>('fa')
const activeMeta = computed(() => BLOG_LOCALES.find((l) => l.code === activeLocale.value)!)

const deleteOpen = ref(false)
const isNew = computed(() => props.id === null)
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <NuxtLink to="/songs" class="inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-stone-50">
      <svg viewBox="0 0 24 24" class="size-4 rtl:rotate-180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {{ at('songs.form.back') }}
    </NuxtLink>

    <div v-if="loading" class="h-80 animate-pulse rounded-[20px] bg-stone-950/40" :aria-label="at('common.loading')" aria-busy="true" />

    <UiAlert v-else-if="notFound" variant="warning">{{ at('admin.errors.songs.notFound') }}</UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <template v-else>
      <h1 class="text-2xl font-bold text-stone-50">{{ isNew ? at('songs.form.newTitle') : at('songs.form.editTitle') }}</h1>

      <form class="space-y-5" novalidate @submit.prevent="save">
        <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('songs.form.sectionInfo') }}</h2>

          <div class="mt-4 flex flex-wrap gap-2" role="tablist" :aria-label="at('songs.form.titles')">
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
              <span v-if="filled(l.code)" class="size-2 rounded-full bg-emerald-500" aria-hidden="true" />
              <span v-if="filled(l.code)" class="sr-only">{{ at('songs.form.langFilled') }}</span>
            </button>
          </div>
          <div :key="activeLocale" class="mt-4" role="tabpanel" :lang="activeLocale">
            <UiTextField v-model="form.titles[activeLocale]" :label="at('songs.form.titles')" :ltr="activeMeta.dir === 'ltr'" :error="errors.titles" autocomplete="off" />
            <p class="mt-1 text-xs text-stone-400">{{ at('songs.form.titlesHint') }}</p>
          </div>

          <div class="mt-5 grid gap-4 sm:grid-cols-2">
            <UiTextField v-model="form.composer" :label="at('songs.form.composer')" autocomplete="off" />
            <div>
              <p class="mb-1.5 text-sm font-medium">{{ at('songs.form.status') }}</p>
              <UiDropdown v-model="statusModel" :options="statusOptions" :label="at('songs.form.status')" />
              <p class="mt-1 text-xs text-stone-400">{{ at('songs.form.statusHint') }}</p>
            </div>
            <div>
              <p class="mb-1.5 text-sm font-medium">{{ at('songs.form.category') }}</p>
              <UiDropdown v-model="form.category" :options="categoryOptions" :label="at('songs.form.category')" />
            </div>
            <div>
              <p class="mb-1.5 text-sm font-medium">{{ at('songs.form.level') }}</p>
              <UiDropdown v-model="form.level" :options="levelOptions" :label="at('songs.form.level')" />
            </div>
          </div>
        </UiCard>

        <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('songs.form.sectionTempo') }}</h2>
          <div class="mt-4 grid gap-4 sm:grid-cols-3">
            <UiTextField v-model="form.bpm" :label="at('songs.form.bpm')" inputmode="numeric" ltr :error="errors.bpm" autocomplete="off" />
            <UiTextField v-model="form.beatsPerBar" :label="at('songs.form.beatsPerBar')" inputmode="numeric" ltr :error="errors.beatsPerBar" autocomplete="off" />
            <UiTextField v-model="form.pickup" :label="at('songs.form.pickup')" ltr :error="errors.pickup" autocomplete="off" />
          </div>
          <p class="mt-2 text-xs text-stone-400">{{ at('songs.form.tempoHint') }}</p>
        </UiCard>

        <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('songs.form.sectionNotes') }}</h2>
          <p class="mt-1 text-sm text-stone-400">{{ at('songs.form.notesHelp') }}</p>
          <pre class="mt-2 overflow-x-auto rounded-lg bg-stone-950/50 p-3 text-xs text-stone-300" dir="ltr">C4:1 C4:1 G4:1 G4:1 | A4:1 A4:1 G4:2 | r:1 C4+E4+G4:2</pre>

          <div class="mt-4 space-y-4">
            <div>
              <UiTextarea v-model="form.right" :label="at('songs.form.right')" :error="errors.right" dir="ltr" :rows="7" />
              <p v-if="rightCount !== null" class="mt-1 text-xs text-stone-400">{{ at('songs.form.noteCount', { count: num(rightCount) }) }}</p>
            </div>
            <div>
              <UiTextarea v-model="form.left" :label="at('songs.form.left')" :error="errors.left" dir="ltr" :rows="5" />
              <p v-if="leftCount !== null" class="mt-1 text-xs text-stone-400">{{ at('songs.form.noteCount', { count: num(leftCount) }) }}</p>
            </div>
            <UiAlert v-if="errors.notes" variant="warning">{{ errors.notes }}</UiAlert>
          </div>
        </UiCard>

        <div class="flex flex-wrap items-center gap-3">
          <UiButton type="submit" variant="primary" :disabled="busy">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
          <UiButton v-if="!isNew" variant="danger" class="ms-auto" :disabled="busy" @click="deleteOpen = true">{{ at('common.delete') }}</UiButton>
        </div>
      </form>

      <UiConfirmDialog
        v-model:open="deleteOpen"
        :title="at('songs.form.confirmTitle')"
        :message="at('songs.form.confirmMessage', { title: item?.title || '' })"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('common.delete')"
        @confirm="remove"
      />
    </template>
  </div>
</template>
