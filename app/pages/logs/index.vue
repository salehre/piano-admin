<script setup lang="ts">
import { useOperationsRepository } from '~/repositories/operations'

const { at, num, rowId, dateTime } = useAdminT()
const { te } = useI18n()
const { isAdmin } = useAdminPermissions()
const repo = useOperationsRepository()
const { filters, page, result, items, meta, loading, error, load } = usePagedList({ q: '', method: '' }, (query) => repo.logs(query))

useHead({ title: () => at('adminLog.title') })
onMounted(() => {
  if (isAdmin.value) void load()
})

const METHODS = ['POST', 'PUT', 'PATCH', 'DELETE', 'GET'] as const
const methodOptions = computed(() => [{ value: '', label: at('adminLog.allMethods') }, ...METHODS.map((m) => ({ value: m, label: at(`adminLog.methods.${m}`) }))])

/** برچسب خوانا برای کد عملیات؛ برای کدی که ترجمه نداره خود کد نشون داده می‌شه */
const actionLabel = (action: string) => (te(`adminLog.actions.${action}`) ? at(`adminLog.actions.${action}`) : action)
const target = (params: Record<string, string>) => Object.entries(params).map(([k, v]) => `${k}: ${v}`).join(' · ') || '—'
</script>

<template>
  <div class="space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('adminLog.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('adminLog.hint', { days: num(result?.retentionDays ?? 180) }) }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <template v-else>
      <UiCard surface="panel" radius="1.25rem" class="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_14rem] sm:p-5">
        <UiTextField v-model="filters.q" type="search" :label="at('adminLog.searchLabel')" :placeholder="at('adminLog.searchPlaceholder')" />
        <div>
          <p class="mb-1.5 text-sm font-medium">{{ at('adminLog.method') }}</p>
          <UiDropdown v-model="filters.method" :options="methodOptions" :label="at('adminLog.method')" />
        </div>
      </UiCard>

      <UiAlert v-if="error">
        <p>{{ error }}</p>
        <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
      </UiAlert>

      <UiCard v-else surface="panel" radius="1.25rem" class="overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full min-w-208 text-sm" :aria-busy="loading">
            <thead class="border-b border-stone-700/40 text-xs text-stone-400">
              <tr>
                <th scope="col" class="w-16 px-4 py-3 text-start font-medium">{{ at('common.id') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('adminLog.columns.time') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('adminLog.columns.admin') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('adminLog.columns.action') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('adminLog.columns.target') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('adminLog.columns.ip') }}</th>
              </tr>
            </thead>
            <tbody :class="loading && items.length > 0 ? 'opacity-60' : undefined">
              <template v-if="loading && !items.length">
                <tr v-for="i in 6" :key="i" class="border-b border-stone-700/20">
                  <td v-for="c in 6" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
                </tr>
              </template>
              <tr v-for="row in items" :key="row.id" class="border-b border-stone-700/20 last:border-0">
                <td class="px-4 py-3 text-xs tabular-nums text-stone-400">{{ rowId(row.id) }}</td>
                <td class="whitespace-nowrap px-4 py-3 text-xs text-stone-300">{{ row.createdAt ? dateTime(row.createdAt) : '—' }}</td>
                <td class="px-4 py-3">
                  <template v-if="row.admin">
                    <span class="text-stone-100">{{ row.admin.displayName || row.admin.phone }}</span>
                    <span v-if="row.admin.displayName" class="block text-xs text-stone-400"><bdi dir="ltr">{{ row.admin.phone }}</bdi></span>
                  </template>
                  <span v-else class="text-stone-500">{{ at('adminLog.unknownAdmin') }}</span>
                </td>
                <td class="px-4 py-3 text-stone-100">
                  {{ actionLabel(row.action) }}
                  <span class="block text-xs text-stone-500"><bdi dir="ltr">{{ row.method }} · {{ row.action }}</bdi></span>
                </td>
                <td class="px-4 py-3 text-xs text-stone-300"><bdi dir="ltr">{{ target(row.params) }}</bdi></td>
                <td class="px-4 py-3 text-xs text-stone-400"><bdi dir="ltr">{{ row.ip || '—' }}</bdi></td>
              </tr>
            </tbody>
          </table>
        </div>

        <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at('adminLog.empty') }}</p>
        <div v-if="meta && meta.lastPage > 1" class="flex justify-center border-t border-stone-700/30 p-4">
          <UiPagination v-model:page="page" :last-page="meta.lastPage" :disabled="loading" />
        </div>
      </UiCard>
    </template>
  </div>
</template>
