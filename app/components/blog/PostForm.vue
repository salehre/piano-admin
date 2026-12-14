<script setup lang="ts">
import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES, useBlogImageUrl } from '~/repositories/blog'
import { termLabel } from '~/repositories/blogTerms'

// فرم ساخت/ویرایش مقاله. id = null یعنی مقاله‌ی جدید.
const props = defineProps<{ id: string | null }>()

const { at, num, lang } = useAdminT()
const siteUrl = String(useRuntimeConfig().public.siteUrl).replace(/\/+$/, '')
const imageUrl = useBlogImageUrl()
const { post, loading, error, notFound, busy, form, categories, tagTerms, loadTerms, toggleTag, file, preview, chooseFile, filled, load, save, removeImage, remove } = useBlogForm(props.id)

useHead({ title: () => (props.id === null ? at('blog.form.newTitle') : post.value?.title || at('blog.form.editTitle')) })
onMounted(() => {
  void loadTerms()
  void load()
})

const tagOptions = computed(() => categories.value.map((c) => ({ value: c.slug, label: termLabel(c.names, lang.value, c.slug) })))
const TAGS_MAX = 8
const statusOptions = computed<{ value: 'draft' | 'published'; label: string }[]>(() => [
  { value: 'draft', label: at('blog.status.draft') },
  { value: 'published', label: at('blog.status.published') },
])

const activeLocale = ref<BlogLocale>('fa')
const activeMeta = computed(() => BLOG_LOCALES.find((l) => l.code === activeLocale.value)!)

// عکس: پیش‌نمایش فایل تازه‌انتخاب‌شده، وگرنه عکس فعلی مقاله
const imageFailed = ref(false)
const shownImage = computed(() => preview.value || imageUrl(post.value?.image ?? null))
watch(shownImage, () => (imageFailed.value = false))
const isLegacyImage = computed(() => !preview.value && !!post.value?.image?.includes('/'))
const canRemoveImage = computed(() => !preview.value && !!post.value?.image && !isLegacyImage.value)

const fileKey = ref(0)
const fileInput = ref<HTMLInputElement | null>(null)
watch(file, (v) => {
  if (!v) fileKey.value++ // خالی‌کردن خود input بعد از آپلود
})
function onFile(e: Event) {
  chooseFile((e.target as HTMLInputElement).files?.[0] ?? null)
}
function openFilePicker() {
  fileInput.value?.click()
}

const deleteOpen = ref(false)
const isNew = computed(() => props.id === null)
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <NuxtLink to="/blog" class="inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-stone-50">
      <svg viewBox="0 0 24 24" class="size-4 rtl:rotate-180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {{ at('blog.form.back') }}
    </NuxtLink>

    <div v-if="loading" class="h-96 animate-pulse rounded-[20px] bg-stone-950/40" :aria-label="at('common.loading')" aria-busy="true" />

    <UiAlert v-else-if="notFound" variant="warning">{{ at('admin.errors.blog.notFound') }}</UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <template v-else>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-bold text-stone-50">{{ isNew ? at('blog.form.newTitle') : at('blog.form.editTitle') }}</h1>
        <BlogStatusBadge v-if="post" :status="post.status" />
      </div>

      <form class="space-y-5" novalidate @submit.prevent="save">
        <!-- مشخصات مقاله -->
        <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('blog.form.sectionDetails') }}</h2>
          <div class="mt-4 space-y-4">
            <div>
              <UiTextField v-model="form.slug" :label="at('blog.form.slug')" ltr autocomplete="off" placeholder="my-first-post" />
              <p class="mt-1 text-xs text-stone-400">{{ at('blog.form.slugHint') }}</p>
            </div>
            <div class="grid grid-cols-2 items-start gap-4">
              <div class="min-w-0">
                <UiTextField v-model="form.readMinutes" :label="at('blog.form.readMinutes')" inputmode="numeric" ltr autocomplete="off" />
              </div>
              <div v-if="form.status === 'published'" class="min-w-0">
                <UiDatePicker v-model="form.publishedAt" :label="at('blog.form.publishedAt')" />
                <p class="mt-1 text-xs text-stone-400">{{ at('blog.form.publishedAtHint') }}</p>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="min-w-0">
                <p class="mb-1.5 text-sm font-medium">{{ at('blog.form.tag') }}</p>
                <UiDropdown v-model="form.tag" :options="tagOptions" :label="at('blog.form.tag')" />
              </div>
              <div class="min-w-0">
                <p class="mb-1.5 text-sm font-medium">{{ at('blog.form.status') }}</p>
                <UiDropdown v-model="form.status" :options="statusOptions" :label="at('blog.form.status')" />
              </div>
            </div>

            <!-- برچسب‌ها (تا ۸ تا؛ از «برچسب‌ها» توی پنل ساخته می‌شن) -->
            <fieldset class="space-y-2">
              <legend class="text-sm font-medium">{{ at('blog.form.tags') }}</legend>
              <div v-if="tagTerms.length" class="flex flex-wrap gap-2">
                <button
                  v-for="t in tagTerms"
                  :key="t.id"
                  type="button"
                  :aria-pressed="form.tags.includes(t.slug)"
                  :disabled="!form.tags.includes(t.slug) && form.tags.length >= TAGS_MAX"
                  class="rounded-full border px-3 py-1 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                  :class="form.tags.includes(t.slug) ? 'border-key-active/60 bg-key-active/10 text-stone-50' : 'border-stone-700/60 text-stone-300 hover:bg-stone-800/60'"
                  @click="toggleTag(t.slug, !form.tags.includes(t.slug))"
                >
                  {{ termLabel(t.names, lang, t.slug) }}
                </button>
              </div>
              <p v-else class="text-xs text-stone-400">{{ at('blog.form.tagsEmpty') }}</p>
              <p class="text-xs text-stone-400">{{ at('blog.form.tagsHint', { max: num(TAGS_MAX) }) }}</p>
            </fieldset>

            <UiCheckbox v-model="form.commentsEnabled" :label="at('blog.form.commentsEnabled')" :description="at('blog.form.commentsEnabledHint')" />
          </div>
        </UiCard>

        <!-- عکس شاخص -->
        <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('blog.form.imageTitle') }}</h2>
          <div class="mt-4 flex flex-wrap items-start gap-5">
            <div class="grid h-32 w-52 shrink-0 place-items-center overflow-hidden rounded-2xl bg-stone-900/60 text-xs text-stone-400">
              <img v-if="shownImage && !imageFailed" :src="shownImage" alt="" class="size-full object-cover" @error="imageFailed = true">
              <span v-else class="px-3 text-center">{{ isLegacyImage ? at('blog.form.imageLegacy') : at('blog.form.imageNone') }}</span>
            </div>
            <div class="min-w-0 flex-1 space-y-3">
              <input
                :key="fileKey"
                ref="fileInput"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                class="hidden"
                @change="onFile"
              >
              <p class="text-xs text-stone-400">{{ at('blog.form.imageHint') }}</p>
              <div class="flex flex-wrap items-center gap-3">
                <UiButton size="sm" @click="openFilePicker">{{ at('blog.form.imageChoose') }}</UiButton>
                <UiButton v-if="canRemoveImage" variant="danger" size="sm" :disabled="busy" @click="removeImage">{{ at('blog.form.imageRemove') }}</UiButton>
              </div>
            </div>
          </div>
        </UiCard>

        <!-- محتوا به تفکیک زبان -->
        <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('blog.form.contentTitle') }}</h2>
          <p class="mt-1 text-sm text-stone-400">{{ at('blog.form.contentHint') }}</p>

          <div class="mt-4 flex flex-wrap gap-2" role="tablist" :aria-label="at('blog.form.contentTitle')">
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
              <span v-if="filled(l.code)" class="sr-only">{{ at('blog.form.langFilled') }}</span>
            </button>
          </div>

          <div :key="activeLocale" class="mt-5 space-y-4" role="tabpanel" :lang="activeLocale">
            <UiTextField v-model="form.translations[activeLocale].title" :label="at('blog.form.fieldTitle')" :ltr="activeMeta.dir === 'ltr'" autocomplete="off" />
            <UiTextField v-model="form.translations[activeLocale].excerpt" :label="at('blog.form.fieldExcerpt')" :ltr="activeMeta.dir === 'ltr'" autocomplete="off" />
            <UiTextarea
              v-model="form.translations[activeLocale].content"
              :label="at('blog.form.fieldContent')"
              :hint="at('blog.form.contentHelp')"
              :dir="activeMeta.dir"
              :rows="10"
            />
          </div>
        </UiCard>

        <div class="flex flex-wrap items-center gap-3">
          <UiButton type="submit" variant="primary" :disabled="busy">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
          <UiButton v-if="post && post.status === 'published'" as="a" :href="`${siteUrl}/blog/${post.slug}`" target="_blank" rel="noopener">{{ at('blog.form.viewOnSite') }}</UiButton>
          <UiButton v-if="!isNew" variant="danger" class="ms-auto" :disabled="busy" @click="deleteOpen = true">{{ at('common.delete') }}</UiButton>
        </div>
      </form>

      <UiConfirmDialog
        v-model:open="deleteOpen"
        :title="at('blog.form.confirmTitle')"
        :message="at('blog.form.confirmMessage', { title: post?.title || post?.slug || '' })"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('common.delete')"
        @confirm="remove"
      />
    </template>
  </div>
</template>