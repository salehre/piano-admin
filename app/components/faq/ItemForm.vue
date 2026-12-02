<script setup lang="ts">
import { useFaqForm } from '~/composables/useFaqForm';
import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES } from '~/repositories/blog'

// فرم ساخت/ویرایش سؤال متداول. id = null یعنی سؤال جدید.
const props = defineProps<{ id: string | null }>()

const { at } = useAdminT()
const { item, loading, error, notFound, busy, notice, actionError, form, filled, load, save, remove } = useFaqForm(props.id)

useHead({ title: () => (props.id === null ? at('faq.form.newTitle') : item.value?.question || at('faq.form.editTitle')) })
onMounted(load)

const statusOptions = computed<{ value: 'published' | 'hidden'; label: string }[]>(() => [
  { value: 'published', label: at('faq.status.published') },
  { value: 'hidden', label: at('faq.status.hidden') },
])
// UiDropdown رشته می‌خواد؛ بین مقدار بولین فرم و گزینه‌ها تبدیل می‌کنیم
const statusModel = computed<'published' | 'hidden'>({
  get: () => (form.isPublished ? 'published' : 'hidden'),
  set: (v) => {
    form.isPublished = v === 'published'
  },
})

const activeLocale = ref<BlogLocale>('fa')
const activeMeta = computed(() => BLOG_LOCALES.find((l) => l.code === activeLocale.value)!)

const deleteOpen = ref(false)
const isNew = computed(() => props.id === null)
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <NuxtLink to="/faq" class="inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-stone-50">
      <svg viewBox="0 0 24 24" class="size-4 rtl:rotate-180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {{ at('faq.form.back') }}
    </NuxtLink>

    <div v-if="loading" class="h-80 animate-pulse rounded-[20px] bg-stone-950/40" :aria-label="at('common.loading')" aria-busy="true" />

    <UiAlert v-else-if="notFound" variant="warning">{{ at('admin.errors.faq.notFound') }}</UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <template v-else>
      <h1 class="text-2xl font-bold text-stone-50">{{ isNew ? at('faq.form.newTitle') : at('faq.form.editTitle') }}</h1>

      <UiAlert v-if="actionError">{{ actionError }}</UiAlert>
      <UiAlert v-if="notice" variant="success">{{ notice }}</UiAlert>

      <form class="space-y-5" novalidate @submit.prevent="save">
        <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('faq.form.sectionSettings') }}</h2>
          <div class="mt-4 max-w-xs">
            <p class="mb-1.5 text-sm font-medium">{{ at('faq.form.status') }}</p>
            <UiDropdown v-model="statusModel" :options="statusOptions" :label="at('faq.form.status')" />
            <p class="mt-1 text-xs text-stone-400">{{ at('faq.form.statusHint') }}</p>
          </div>
        </UiCard>

        <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('faq.form.contentTitle') }}</h2>
          <p class="mt-1 text-sm text-stone-400">{{ at('faq.form.contentHint') }}</p>

          <div class="mt-4 flex flex-wrap gap-2" role="tablist" :aria-label="at('faq.form.contentTitle')">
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
              <span v-if="filled(l.code)" class="sr-only">{{ at('faq.form.langFilled') }}</span>
            </button>
          </div>

          <div :key="activeLocale" class="mt-5 space-y-4" role="tabpanel" :lang="activeLocale">
            <UiTextField v-model="form.translations[activeLocale].question" :label="at('faq.form.question')" :ltr="activeMeta.dir === 'ltr'" autocomplete="off" />
            <UiTextarea
              v-model="form.translations[activeLocale].answer"
              :label="at('faq.form.answer')"
              :hint="at('faq.form.answerHint')"
              :dir="activeMeta.dir"
              :rows="8"
            />
          </div>
        </UiCard>

        <div class="flex flex-wrap items-center gap-3">
          <UiButton type="submit" variant="primary" :disabled="busy">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
          <UiButton v-if="!isNew" variant="danger" class="ms-auto" :disabled="busy" @click="deleteOpen = true">{{ at('common.delete') }}</UiButton>
        </div>
      </form>

      <UiConfirmDialog
        v-model:open="deleteOpen"
        :title="at('faq.form.confirmTitle')"
        :message="at('faq.form.confirmMessage', { question: item?.question || '' })"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('common.delete')"
        @confirm="remove"
      />
    </template>
  </div>
</template>