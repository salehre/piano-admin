<script setup lang="ts">
const { at, num, rowId } = useAdminT()
const { openRow } = useRowLink()
const NuxtLink = resolveComponent('NuxtLink')
const { items, loading, error, busy, load, move } = useFaqList()

useHead({ title: () => at('faq.title') })
onMounted(load)

const LOCALE_NAMES: Record<string, string> = { fa: 'FA', en: 'EN', ar: 'AR', tr: 'TR' }
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-stone-50">{{ at('faq.title') }}</h1>
        <p class="mt-1 text-sm text-stone-400">{{ at('faq.hint') }}</p>
      </div>
      <UiButton :as="NuxtLink" to="/faq/new" variant="primary">{{ at('faq.new') }}</UiButton>
    </div>

    <UiAlert v-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <UiCard v-else surface="panel" radius="1.25rem" class="overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full min-w-176 text-sm" :class="busy && 'opacity-60'" :aria-busy="loading || busy">
          <thead class="border-b border-stone-700/40 text-xs text-stone-400">
            <tr>
              <th scope="col" class="w-16 px-4 py-3 text-start font-medium">{{ at('common.id') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('faq.columns.question') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('faq.columns.languages') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('faq.columns.status') }}</th>
              <th scope="col" class="w-16 px-4 py-3 text-start font-medium">{{ at('faq.columns.order') }}</th>
              <th scope="col" class="px-4 py-3 text-end font-medium">{{ at('faq.columns.move') }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading && !items.length">
              <tr v-for="i in 6" :key="i" class="border-b border-stone-700/20">
                <td v-for="c in 6" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
              </tr>
            </template>
            <tr v-for="(f, index) in items" :key="f.id" class="cursor-pointer border-b border-stone-700/20 transition-colors last:border-0 hover:bg-stone-800/30" @click="openRow($event, `/faq/${f.id}`)">
              <td class="px-4 py-3 text-xs tabular-nums text-stone-400">{{ rowId(f.id) }}</td>
              <td class="max-w-md px-4 py-3">
                <NuxtLink :to="`/faq/${f.id}`" class="block truncate font-medium text-stone-100">{{ f.question || at('faq.untitled') }}</NuxtLink>
              </td>
              <td class="px-4 py-3">
                <div class="flex flex-wrap gap-1">
                  <UiBadge v-for="l in f.locales" :key="l">{{ LOCALE_NAMES[l] }}</UiBadge>
                </div>
              </td>
              <td class="px-4 py-3">
                <UiBadge :tone="f.isPublished ? 'success' : 'neutral'">{{ f.isPublished ? at('faq.status.published') : at('faq.status.hidden') }}</UiBadge>
              </td>
              <td class="px-4 py-3 text-stone-400">{{ num(index + 1) }}</td>
              <td class="px-4 py-3">
                <div class="flex justify-end gap-2">
                  <UiButton size="sm" :disabled="busy || index === 0" :aria-label="at('faq.moveUp')" @click="move(index, -1)">
                    <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6" /></svg>
                  </UiButton>
                  <UiButton size="sm" :disabled="busy || index === items.length - 1" :aria-label="at('faq.moveDown')" @click="move(index, 1)">
                    <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                  </UiButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at('faq.empty') }}</p>
    </UiCard>
  </div>
</template>