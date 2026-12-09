<script setup lang="ts">
const { at, num, rowId } = useAdminT()
const { openRow } = useRowLink()
const { isAdmin } = useAdminPermissions()
const NuxtLink = resolveComponent('NuxtLink')
const { items, loading, error, busy, load, move } = useLessonList()

useHead({ title: () => at('lessons.title') })
// پشتیبان این بخش رو نمی‌بینه (سرور هم ردش می‌کنه)؛ درخواستی هم نمی‌زنیم
onMounted(() => {
  if (isAdmin.value) void load()
})

const LOCALE_NAMES: Record<string, string> = { fa: 'FA', en: 'EN', ar: 'AR', tr: 'TR' }
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-stone-50">{{ at('lessons.title') }}</h1>
        <p class="mt-1 max-w-2xl text-sm text-stone-400">{{ at('lessons.hint') }}</p>
      </div>
      <UiButton v-if="isAdmin" :as="NuxtLink" to="/lessons/new" variant="primary">{{ at('lessons.new') }}</UiButton>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <UiCard v-else surface="panel" radius="1.25rem" class="overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full min-w-176 text-sm" :class="busy && 'opacity-60'" :aria-busy="loading || busy">
          <thead class="border-b border-stone-700/40 text-xs text-stone-400">
            <tr>
              <th scope="col" class="w-16 px-4 py-3 text-start font-medium">{{ at('lessons.columns.order') }}</th>
              <th scope="col" class="w-16 px-4 py-3 text-start font-medium">{{ at('common.id') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('lessons.columns.title') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('lessons.columns.steps') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('lessons.columns.languages') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('lessons.columns.status') }}</th>
              <th scope="col" class="px-4 py-3 text-end font-medium">{{ at('lessons.columns.move') }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading && !items.length">
              <tr v-for="i in 6" :key="i" class="border-b border-stone-700/20">
                <td v-for="c in 7" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
              </tr>
            </template>
            <tr v-for="(l, index) in items" :key="l.id" class="cursor-pointer border-b border-stone-700/20 transition-colors last:border-0 hover:bg-stone-800/30" @click="openRow($event, `/lessons/${l.id}`)">
              <td class="px-4 py-3 text-stone-400">{{ num(index + 1) }}</td>
              <td class="px-4 py-3 text-xs tabular-nums text-stone-400">{{ rowId(l.id) }}</td>
              <td class="max-w-sm px-4 py-3">
                <NuxtLink :to="`/lessons/${l.id}`" class="block truncate font-medium text-stone-100">{{ l.title }}</NuxtLink>
              </td>
              <td class="px-4 py-3 text-xs tabular-nums text-stone-300">{{ num(l.stepCount) }}</td>
              <td class="px-4 py-3">
                <div class="flex flex-wrap gap-1">
                  <UiBadge v-for="c in l.locales" :key="c">{{ LOCALE_NAMES[c] }}</UiBadge>
                </div>
              </td>
              <td class="px-4 py-3">
                <UiBadge :tone="l.isPublished ? 'success' : 'neutral'">{{ l.isPublished ? at('lessons.status.published') : at('lessons.status.draft') }}</UiBadge>
              </td>
              <td class="px-4 py-3">
                <div class="flex justify-end gap-2">
                  <UiButton size="sm" :disabled="busy || index === 0" :aria-label="at('lessons.moveUp')" @click="move(index, -1)">
                    <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6" /></svg>
                  </UiButton>
                  <UiButton size="sm" :disabled="busy || index === items.length - 1" :aria-label="at('lessons.moveDown')" @click="move(index, 1)">
                    <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                  </UiButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at('lessons.empty') }}</p>
    </UiCard>
  </div>
</template>
