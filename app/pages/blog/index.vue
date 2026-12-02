<script setup lang="ts">
import { useBlogRepository } from '~/repositories/blog'

const { at, num, dateTime } = useAdminT()
const repo = useBlogRepository()
const NuxtLink = resolveComponent('NuxtLink')
const flash = useState<string>('admin:flash', () => '')
const { filters, page, items, meta, loading, error, load, hasFilters, clearFilters } = usePagedList({ q: '', status: '' }, (query) => repo.list(query))

useHead({ title: () => at('blog.title') })

// پیام یک‌بارمصرف از صفحه‌ی قبل (مثلاً «مقاله حذف شد»)
const notice = ref('')
onMounted(() => {
  notice.value = flash.value
  flash.value = ''
  void load()
})

const statusOptions = computed(() => [
  { value: '', label: at('blog.filters.all') },
  { value: 'published', label: at('blog.status.published') },
  { value: 'scheduled', label: at('blog.status.scheduled') },
  { value: 'draft', label: at('blog.status.draft') },
])

const LOCALE_NAMES: Record<string, string> = { fa: 'FA', en: 'EN', ar: 'AR', tr: 'TR' }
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

    <UiAlert v-if="notice" variant="success">{{ notice }}</UiAlert>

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
        <table class="w-full min-w-176 text-sm" :class="loading && items.length > 0 ? 'opacity-60' : ''" :aria-busy="loading">
          <thead class="border-b border-stone-700/40 text-xs text-stone-400">
            <tr>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('blog.columns.title') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('blog.columns.tag') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('blog.columns.status') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('blog.columns.languages') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('blog.columns.updated') }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading && !items.length">
              <tr v-for="i in 6" :key="i" class="border-b border-stone-700/20">
                <td v-for="c in 5" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
              </tr>
            </template>
            <tr v-for="p in items" :key="p.id" class="border-b border-stone-700/20 transition-colors last:border-0 hover:bg-stone-800/30">
              <td class="max-w-sm px-4 py-3">
                <NuxtLink :to="`/blog/${p.id}`" class="block">
                  <span class="block truncate font-medium text-stone-100">{{ p.title || at('blog.untitled') }}</span>
                  <span class="block truncate text-xs text-stone-400" dir="ltr">{{ p.slug }}</span>
                </NuxtLink>
              </td>
              <td class="px-4 py-3 text-stone-200">{{ at(`blog.tags.${p.tag}`) }}</td>
              <td class="px-4 py-3">
                <BlogStatusBadge :status="p.status" />
                <p v-if="p.publishedAt" class="mt-1 text-xs text-stone-400" dir="ltr">{{ p.publishedAt }}</p>
              </td>
              <td class="px-4 py-3">
                <div class="flex flex-wrap gap-1">
                  <UiBadge v-for="l in p.locales" :key="l">{{ LOCALE_NAMES[l] }}</UiBadge>
                </div>
              </td>
              <td class="px-4 py-3 text-xs text-stone-300">{{ dateTime(p.updatedAt) }}</td>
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