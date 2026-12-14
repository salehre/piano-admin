<script setup lang="ts">
import { useBlogRepository } from '~/repositories/blog'
import { termLabel, useBlogTermsRepository } from '~/repositories/blogTerms'

const { at, num, rowId, dateTime, date, lang } = useAdminT()
const { openRow } = useRowLink()
const repo = useBlogRepository()
const NuxtLink = resolveComponent('NuxtLink')
const { filters, page, items, meta, loading, error, load, hasFilters, clearFilters } = usePagedList({ q: '', status: '' }, (query) => repo.list(query))

useHead({ title: () => at('blog.title') })

// نام دسته‌بندی‌ها برای ستون «دسته‌بندی» (اسلاگ → نام به زبان پنل)
const categoryNames = ref<Record<string, string>>({})
async function loadCategories() {
  const res = await useBlogTermsRepository().list('category')
  if (res.ok && res.data) categoryNames.value = Object.fromEntries(res.data.data.map((c) => [c.slug, termLabel(c.names, lang.value, c.slug)]))
}

onMounted(() => {
  void load()
  void loadCategories()
})

const statusOptions = computed(() => [
  { value: '', label: at('blog.filters.all') },
  { value: 'published', label: at('blog.status.published') },
  { value: 'scheduled', label: at('blog.status.scheduled') },
  { value: 'draft', label: at('blog.status.draft') },
])

const LOCALE_NAMES: Record<string, string> = { fa: 'FA', en: 'EN', ar: 'AR', tr: 'TR' }

// ستون‌های جدول به ترتیب نمایش؛ برچسب‌ها از blog.columns.* میان. عرض ثابته (table-fixed) و فقط عنوان باقی‌مونده‌ی فضا رو می‌گیره، تا اسکرول افقی نداشته باشیم
const COLUMNS = [
  { key: 'id', width: 'w-16' },
  { key: 'title', width: '' },
  { key: 'slug', width: 'w-36' },
  { key: 'tag', width: 'w-28' },
  { key: 'status', width: 'w-32' },
  { key: 'publishedAt', width: 'w-32' },
  { key: 'readMinutes', width: 'w-24' },
  { key: 'languages', width: 'w-28' },
  { key: 'updated', width: 'w-36' },
] as const
const columns = computed(() => COLUMNS.map((c) => ({ ...c, label: c.key === 'id' ? at('common.id') : at(`blog.columns.${c.key}`) })))
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-stone-50">{{ at('blog.title') }}</h1>
        <p v-if="meta" class="mt-1 text-sm text-stone-400">{{ at('blog.total', { count: num(meta.total) }) }}</p>
      </div>
      <UiButton :as="NuxtLink" to="/blog/new" variant="primary">{{ at('blog.new') }}</UiButton>
    </div>

    <UiCard surface="panel" radius="1.25rem" class="p-4 sm:p-5">
      <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
        <UiTextField v-model="filters.q" type="search" :label="at('blog.searchLabel')" :placeholder="at('blog.searchPlaceholder')" />
        <div>
          <p class="mb-1.5 text-sm font-medium">{{ at('blog.filters.status') }}</p>
          <UiDropdown v-model="filters.status" :options="statusOptions" :label="at('blog.filters.status')" />
        </div>
        <UiButton v-if="hasFilters" @click="clearFilters">{{ at('common.clearFilters') }}</UiButton>
      </div>
    </UiCard>

    <UiAlert v-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <UiCard v-else surface="panel" radius="1.25rem" class="overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full table-fixed text-sm" :class="loading && items.length > 0 ? 'opacity-60' : undefined" :aria-busy="loading">
          <thead class="border-b border-stone-700/40 text-xs text-stone-400">
            <tr>
              <th v-for="col in columns" :key="col.key" scope="col" class="px-3 py-3 text-start font-medium" :class="col.width">{{ col.label }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading && !items.length">
              <tr v-for="i in 6" :key="i" class="border-b border-stone-700/20">
                <td v-for="c in columns.length" :key="c" class="px-3 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
              </tr>
            </template>
            <tr v-for="p in items" :key="p.id" class="cursor-pointer border-b border-stone-700/20 transition-colors last:border-0 hover:bg-stone-800/30" @click="openRow($event, `/blog/${p.id}`)">
              <td class="px-3 py-3 text-xs tabular-nums text-stone-400">{{ rowId(p.id) }}</td>
              <td class="px-3 py-3">
                <NuxtLink :to="`/blog/${p.id}`" class="block truncate font-medium text-stone-100 hover:text-white" :title="p.title">
                  {{ p.title || at('blog.untitled') }}
                </NuxtLink>
              </td>
              <td class="px-3 py-3">
                <span class="block truncate text-start text-xs text-stone-400" :title="p.slug"><bdi dir="ltr">{{ p.slug }}</bdi></span>
              </td>
              <td class="px-3 py-3 text-stone-200">{{ categoryNames[p.tag] ?? p.tag }}</td>
              <td class="px-3 py-3">
                <BlogStatusBadge :status="p.status" />
              </td>
              <td class="px-3 py-3 text-xs text-stone-300">
                <template v-if="p.publishedAt">{{ date(p.publishedAt) }}</template>
                <span v-else class="text-stone-500">—</span>
              </td>
              <td class="px-3 py-3 text-xs text-stone-300">{{ at('blog.minutes', { count: num(p.readMinutes) }) }}</td>
              <td class="px-3 py-3">
                <div class="flex flex-wrap gap-1">
                  <UiBadge v-for="l in p.locales" :key="l">{{ LOCALE_NAMES[l] }}</UiBadge>
                </div>
              </td>
              <td class="px-3 py-3 text-xs text-stone-300">{{ dateTime(p.updatedAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at('blog.empty') }}</p>

      <div v-if="meta && meta.lastPage > 1" class="flex justify-center border-t border-stone-700/30 p-4">
        <UiPagination v-model:page="page" :last-page="meta.lastPage" :disabled="loading" />
      </div>
    </UiCard>
  </div>
</template>