<script setup lang="ts">
import type { FailedJob } from '~/repositories/system'

const { at, num, dateTime } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { info, jobs, loading, error, busy, load, clearCache, retry, retryAll, forget, flush } = useSystemTools()

useHead({ title: () => at('system.title') })
onMounted(() => {
  if (isAdmin.value) void load()
})

const cacheOpen = ref(false)
const flushOpen = ref(false)
const jobTarget = ref<FailedJob | null>(null)
const jobOpen = computed({
  get: () => jobTarget.value !== null,
  set: (open: boolean) => {
    if (!open) jobTarget.value = null
  },
})

/** خطر: محیط production با debug روشن، خطاها (و گاهی داده‌ی حساس) رو به بازدیدکننده نشون می‌ده */
const debugWarning = computed(() => !!info.value && info.value.app.env === 'production' && info.value.app.debug)
const megabytes = (bytes: number | null) => (bytes === null ? '—' : `${num(Math.round(bytes / 1048576))} MB`)
const rows = computed(() => {
  const i = info.value
  if (!i) return []
  return [
    ['env', i.app.env],
    ['debug', i.app.debug ? at('system.status.on') : at('system.status.off')],
    ['timezone', i.app.timezone],
    ['url', i.app.url],
    ['php', i.versions.php],
    ['laravel', i.versions.laravel],
    ['database', i.drivers.database],
    ['cache', i.drivers.cache],
    ['queue', i.drivers.queue],
    ['session', i.drivers.session],
    ['mail', i.drivers.mail],
    ['diskFree', megabytes(i.storage.freeBytes)],
    ['diskTotal', megabytes(i.storage.totalBytes)],
  ] as const
})
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('system.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('system.hint') }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <div v-else-if="loading && !info" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div class="h-64 animate-pulse rounded-[20px] bg-stone-950/40" />
      <div class="h-40 animate-pulse rounded-[20px] bg-stone-950/40" />
    </div>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <template v-else-if="info">
      <UiAlert v-if="debugWarning" variant="warning">{{ at('system.debugWarning') }}</UiAlert>

      <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
        <h2 class="text-lg font-semibold text-stone-50">{{ at('system.status.title') }}</h2>
        <dl class="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 text-sm sm:grid-cols-3">
          <div v-for="[key, value] in rows" :key="key">
            <dt class="text-xs text-stone-400">{{ at(`system.status.${key}`) }}</dt>
            <dd class="mt-1 break-all text-stone-100"><bdi dir="ltr">{{ value }}</bdi></dd>
          </div>
        </dl>
      </UiCard>

      <UiCard surface="panel" radius="1.25rem" class="space-y-3 p-5 sm:p-6">
        <h2 class="text-lg font-semibold text-stone-50">{{ at('system.cache.title') }}</h2>
        <p class="text-sm text-stone-300">{{ at('system.cache.hint') }}</p>
        <UiButton :disabled="busy" @click="cacheOpen = true">{{ at('system.cache.clear') }}</UiButton>
      </UiCard>

      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <div>
          <h2 class="text-lg font-semibold text-stone-50">{{ at('system.queue.title') }}</h2>
          <p class="mt-1 text-sm text-stone-300">{{ at('system.queue.hint') }}</p>
        </div>
        <dl class="grid grid-cols-2 gap-4 text-sm sm:max-w-md">
          <div>
            <dt class="text-xs text-stone-400">{{ at('system.queue.pending') }}</dt>
            <dd class="mt-1 tabular-nums text-stone-100">{{ info.queue.pending === null ? '—' : num(info.queue.pending) }}</dd>
          </div>
          <div>
            <dt class="text-xs text-stone-400">{{ at('system.queue.failed') }}</dt>
            <dd class="mt-1 tabular-nums" :class="info.queue.failed ? 'text-red-400' : 'text-stone-100'">{{ info.queue.failed === null ? '—' : num(info.queue.failed) }}</dd>
          </div>
        </dl>
        <p class="text-xs text-stone-400">{{ at('system.queue.workerNote') }}</p>

        <template v-if="jobs?.available">
          <p v-if="!jobs.data.length" class="text-sm text-stone-400">{{ at('system.queue.noFailed') }}</p>
          <template v-else>
            <div class="flex flex-wrap gap-2">
              <UiButton size="sm" :disabled="busy" @click="retryAll">{{ at('system.queue.retryAll') }}</UiButton>
              <UiButton size="sm" variant="danger" :disabled="busy" @click="flushOpen = true">{{ at('system.queue.deleteAll') }}</UiButton>
            </div>
            <ul class="space-y-3">
              <li v-for="job in jobs.data" :key="job.uuid" class="rounded-2xl border border-stone-700/40 bg-stone-950/30 p-4">
                <div class="flex flex-wrap items-start justify-between gap-3">
                  <div class="min-w-0">
                    <p class="break-all text-sm font-medium text-stone-100"><bdi dir="ltr">{{ job.name || '—' }}</bdi></p>
                    <p class="mt-0.5 text-xs text-stone-400">{{ at('system.queue.queueName', { name: job.queue }) }} · {{ job.failedAt ? dateTime(job.failedAt) : '—' }}</p>
                    <p class="mt-2 break-words text-xs text-red-300"><bdi dir="ltr">{{ job.error || '—' }}</bdi></p>
                  </div>
                  <div class="flex gap-2">
                    <UiButton size="sm" :disabled="busy" @click="retry(job.uuid)">{{ at('system.queue.retry') }}</UiButton>
                    <UiButton size="sm" variant="danger" :disabled="busy" @click="jobTarget = job">{{ at('common.delete') }}</UiButton>
                  </div>
                </div>
              </li>
            </ul>
            <p v-if="jobs.total > jobs.data.length" class="text-xs text-stone-400">{{ at('system.queue.more', { shown: num(jobs.data.length), total: num(jobs.total) }) }}</p>
          </template>
        </template>
      </UiCard>
    </template>

    <UiConfirmDialog v-model:open="cacheOpen" :title="at('system.cache.title')" :message="at('system.cache.confirm')" :cancel-label="at('common.cancel')" :confirm-label="at('system.cache.clear')" @confirm="clearCache" />
    <UiConfirmDialog v-model:open="flushOpen" :title="at('system.queue.deleteAll')" :message="at('system.queue.deleteAllConfirm')" :cancel-label="at('common.cancel')" :confirm-label="at('common.delete')" @confirm="flush" />
    <UiConfirmDialog v-model:open="jobOpen" :title="at('system.queue.deleteTitle')" :message="at('system.queue.deleteConfirm')" :cancel-label="at('common.cancel')" :confirm-label="at('common.delete')" @confirm="jobTarget && forget(jobTarget.uuid)" />
  </div>
</template>
