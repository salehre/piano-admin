<script setup lang="ts">
import { useClubCampaignsRepository } from '~/repositories/clubCampaigns'

const { at, num, rowId, dateTime } = useAdminT()
const { openRow } = useRowLink()
const { isAdmin } = useAdminPermissions()
const NuxtLink = resolveComponent('NuxtLink')
const repo = useClubCampaignsRepository()
const { page, items, meta, loading, error, load } = usePagedList({}, (query) => repo.list(query))

useHead({ title: () => at('club.campaigns.title') })
onMounted(() => {
  if (isAdmin.value) void load()
})
</script>

<template>
  <div class="space-y-5">
    <NuxtLink to="/club" class="inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-stone-50">
      <svg viewBox="0 0 24 24" class="size-4 rtl:rotate-180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {{ at('club.campaigns.back') }}
    </NuxtLink>

    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-stone-50">{{ at('club.campaigns.title') }}</h1>
        <p class="mt-1 text-sm text-stone-400">{{ at('club.campaigns.hint') }}</p>
      </div>
      <div v-if="isAdmin" class="flex flex-wrap gap-2">
        <UiButton :disabled="loading" @click="load">{{ at('dashboard.refresh') }}</UiButton>
        <UiButton :as="NuxtLink" to="/club/campaigns/new" variant="primary">{{ at('club.campaigns.new') }}</UiButton>
      </div>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <UiCard v-else surface="panel" radius="1.25rem" class="overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full min-w-176 text-sm" :class="loading && items.length > 0 ? 'opacity-60' : ''" :aria-busy="loading">
          <thead class="border-b border-stone-700/40 text-xs text-stone-400">
            <tr>
              <th scope="col" class="w-16 px-4 py-3 text-start font-medium">{{ at('common.id') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('club.campaigns.columns.subject') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('club.campaigns.columns.status') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('club.campaigns.columns.recipients') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('club.campaigns.columns.sent') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('club.campaigns.columns.failed') }}</th>
              <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('club.campaigns.columns.created') }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="loading && !items.length">
              <tr v-for="i in 6" :key="i" class="border-b border-stone-700/20">
                <td v-for="c in 7" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
              </tr>
            </template>
            <tr v-for="c in items" :key="c.id" class="cursor-pointer border-b border-stone-700/20 transition-colors last:border-0 hover:bg-stone-800/30" @click="openRow($event, `/club/campaigns/${c.id}`)">
              <td class="px-4 py-3 text-xs tabular-nums text-stone-400">{{ rowId(c.id) }}</td>
              <td class="max-w-md px-4 py-3">
                <NuxtLink :to="`/club/campaigns/${c.id}`" class="block truncate font-medium text-stone-100">{{ c.subject }}</NuxtLink>
              </td>
              <td class="px-4 py-3"><ClubCampaignStatusBadge :status="c.status" /></td>
              <td class="px-4 py-3 tabular-nums text-stone-300">{{ num(c.recipients) }}</td>
              <td class="px-4 py-3 tabular-nums text-stone-300">{{ num(c.sent) }}</td>
              <td class="px-4 py-3 tabular-nums" :class="c.failed > 0 ? 'text-amber-500' : 'text-stone-300'">{{ num(c.failed) }}</td>
              <td class="px-4 py-3 text-xs text-stone-300">{{ dateTime(c.createdAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at('club.campaigns.empty') }}</p>

      <div v-if="meta && meta.lastPage > 1" class="flex justify-center border-t border-stone-700/30 p-4">
        <UiPagination v-model:page="page" :last-page="meta.lastPage" :disabled="loading" />
      </div>
    </UiCard>
  </div>
</template>
