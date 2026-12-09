<script setup lang="ts">
const { at, num, rowId } = useAdminT()
const { openRow } = useRowLink()
const { isAdmin } = useAdminPermissions()
const NuxtLink = resolveComponent('NuxtLink')
const { items, loading, error, busy, load, move } = useSongList()

useHead({ title: () => at('songs.title') })
// پشتیبان این بخش رو نمی‌بینه (سرور هم ردش می‌کنه)؛ درخواستی هم نمی‌زنیم
onMounted(() => {
  if (isAdmin.value) void load()
})

const LEVEL_TONES = { 1: 'success', 2: 'warning', 3: 'neutral' } as const
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-stone-50">{{ at('songs.title') }}</h1>
        <p class="mt-1 text-sm text-stone-400">{{ at('songs.hint') }}</p>
      </div>
      <UiButton v-if="isAdmin" :as="NuxtLink" to="/songs/new" variant="primary">{{ at('songs.new') }}</UiButton>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <UiCard v-else surface="panel" radius="1.25rem" class="overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full min-w-208 text-sm" :class="busy && 'opacity-60'" :aria-busy="loading || busy">
          <thead class="border-b border-stone-700/40 text-xs text-stone-400">
            <tr>
              <th scope="col" class="w-16 px-4 py-3 text-start font-medium">{{ at('songs.columns.order') }}</th>
              <th scope="col" class="w-16 px-4 py-3 text-start font-medium">{{ at('common.id') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('songs.columns.title') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('songs.columns.category') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('songs.columns.level') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('songs.columns.notes') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('songs.columns.status') }}</th>
              <th scope="col" class="px-4 py-3 text-end font-medium">{{ at('songs.columns.move') }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading && !items.length">
              <tr v-for="i in 6" :key="i" class="border-b border-stone-700/20">
                <td v-for="c in 8" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
              </tr>
            </template>
            <tr v-for="(s, index) in items" :key="s.id" class="cursor-pointer border-b border-stone-700/20 transition-colors last:border-0 hover:bg-stone-800/30" @click="openRow($event, `/songs/${s.id}`)">
              <td class="px-4 py-3 text-stone-400">{{ num(index + 1) }}</td>
              <td class="px-4 py-3 text-xs tabular-nums text-stone-400">{{ rowId(s.id) }}</td>
              <td class="max-w-xs px-4 py-3">
                <NuxtLink :to="`/songs/${s.id}`" class="block truncate font-medium text-stone-100">{{ s.title }}</NuxtLink>
                <span v-if="s.composer" class="block truncate text-xs text-stone-400">{{ s.composer }}</span>
              </td>
              <td class="px-4 py-3 text-xs text-stone-300">{{ at(`songs.categories.${s.category}`) }}</td>
              <td class="px-4 py-3"><UiBadge :tone="LEVEL_TONES[s.level]">{{ at(`songs.levels.${s.level}`) }}</UiBadge></td>
              <td class="px-4 py-3 text-xs tabular-nums text-stone-300">{{ num(s.noteCount) }} · {{ num(s.bpm) }} BPM</td>
              <td class="px-4 py-3">
                <UiBadge :tone="s.isPublished ? 'success' : 'neutral'">{{ s.isPublished ? at('songs.status.published') : at('songs.status.draft') }}</UiBadge>
              </td>
              <td class="px-4 py-3">
                <div class="flex justify-end gap-2">
                  <UiButton size="sm" :disabled="busy || index === 0" :aria-label="at('songs.moveUp')" @click="move(index, -1)">
                    <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6" /></svg>
                  </UiButton>
                  <UiButton size="sm" :disabled="busy || index === items.length - 1" :aria-label="at('songs.moveDown')" @click="move(index, 1)">
                    <svg viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                  </UiButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at('songs.empty') }}</p>
    </UiCard>
  </div>
</template>
