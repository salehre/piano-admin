<script setup lang="ts">
import type { CampaignDetail } from '~/repositories/clubCampaigns'
import { useClubCampaignsRepository } from '~/repositories/clubCampaigns'

const POLL_MS = 4000
/** بعد از این مدت ماندن «در صف»، احتمالاً پردازشگر صف سرور اجرا نیست */
const STUCK_MS = 60_000

const route = useRoute()
const { at, num, dateTime, errorText } = useAdminT()
const { isAdmin } = useAdminPermissions()
const auth = useAdminAuth()
const repo = useClubCampaignsRepository()
const id = String(route.params.id)

const campaign = ref<CampaignDetail | null>(null)
const loading = ref(true)
const error = ref('')
const notFound = ref(false)
const now = ref(Date.now())

let inFlight = false
/** silent = بدون لودینگ و بدون پاک‌کردن صفحه (برای به‌روزرسانی خودکار) */
async function load(silent = false) {
  if (inFlight) return
  inFlight = true
  if (!silent) {
    loading.value = true
    error.value = ''
  }
  const res = await repo.get(id)
  inFlight = false
  now.value = Date.now()
  if (!silent) loading.value = false
  if (res.ok && res.data) {
    campaign.value = res.data.campaign
    notFound.value = false
    error.value = ''
  } else if (res.status === 404) notFound.value = true
  else if (!auth.onUnauthorized(res.status) && !silent) error.value = errorText(res)
}

// تا وقتی ارسال تموم نشده، هر چند ثانیه وضعیت رو دوباره می‌خونیم
const inProgress = computed(() => campaign.value?.status === 'queued' || campaign.value?.status === 'sending')
let timer: ReturnType<typeof setInterval> | undefined
watch(
  inProgress,
  (active) => {
    clearInterval(timer)
    if (active) timer = setInterval(() => void load(true), POLL_MS)
  },
  { immediate: true },
)
onBeforeUnmount(() => clearInterval(timer))

useHead({ title: () => campaign.value?.subject || at('club.campaigns.title') })
onMounted(() => {
  if (isAdmin.value) void load()
  else loading.value = false
})

const percent = computed(() => {
  const c = campaign.value
  if (!c || c.recipients <= 0) return 0
  return Math.min(100, Math.round(((c.sent + c.failed) / c.recipients) * 100))
})
const stuck = computed(() => {
  const c = campaign.value
  return !!c && c.status === 'queued' && now.value - Date.parse(c.createdAt) > STUCK_MS
})
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-5">
    <NuxtLink to="/club/campaigns" class="inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-stone-50">
      <svg viewBox="0 0 24 24" class="size-4 rtl:rotate-180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {{ at('club.campaigns.back') }}
    </NuxtLink>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <div v-else-if="loading" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div class="h-32 animate-pulse rounded-[20px] bg-stone-950/40" />
      <div class="h-64 animate-pulse rounded-[20px] bg-stone-950/40" />
    </div>

    <UiAlert v-else-if="notFound" variant="warning">{{ at('admin.errors.campaign.notFound') }}</UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load()">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <template v-else-if="campaign">
      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="min-w-0 flex-1 text-xl font-bold text-stone-50">{{ campaign.subject }}</h1>
          <ClubCampaignStatusBadge :status="campaign.status" />
        </div>

        <div>
          <div class="h-2 overflow-hidden rounded-full bg-stone-800/70" role="progressbar" :aria-valuenow="percent" aria-valuemin="0" aria-valuemax="100">
            <div class="h-full rounded-full bg-key-active transition-all duration-500" :style="{ width: `${percent}%` }" />
          </div>
          <p class="mt-1.5 text-xs text-stone-400">{{ at('club.campaigns.detail.progress', { done: num(campaign.sent + campaign.failed), total: num(campaign.recipients) }) }}</p>
        </div>

        <dl class="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div>
            <dt class="text-xs text-stone-400">{{ at('club.campaigns.columns.recipients') }}</dt>
            <dd class="mt-0.5 tabular-nums text-stone-100">{{ num(campaign.recipients) }}</dd>
          </div>
          <div>
            <dt class="text-xs text-stone-400">{{ at('club.campaigns.columns.sent') }}</dt>
            <dd class="mt-0.5 tabular-nums text-stone-100">{{ num(campaign.sent) }}</dd>
          </div>
          <div>
            <dt class="text-xs text-stone-400">{{ at('club.campaigns.columns.failed') }}</dt>
            <dd class="mt-0.5 tabular-nums" :class="campaign.failed > 0 ? 'text-amber-500' : 'text-stone-100'">{{ num(campaign.failed) }}</dd>
          </div>
          <div>
            <dt class="text-xs text-stone-400">{{ at('club.campaigns.columns.created') }}</dt>
            <dd class="mt-0.5 text-xs text-stone-100">{{ dateTime(campaign.createdAt) }}</dd>
          </div>
          <div v-if="campaign.startedAt">
            <dt class="text-xs text-stone-400">{{ at('club.campaigns.detail.startedAt') }}</dt>
            <dd class="mt-0.5 text-xs text-stone-100">{{ dateTime(campaign.startedAt) }}</dd>
          </div>
          <div v-if="campaign.finishedAt">
            <dt class="text-xs text-stone-400">{{ at('club.campaigns.detail.finishedAt') }}</dt>
            <dd class="mt-0.5 text-xs text-stone-100">{{ dateTime(campaign.finishedAt) }}</dd>
          </div>
        </dl>
      </UiCard>

      <UiAlert v-if="stuck" variant="warning">{{ at('club.campaigns.detail.queueHint') }}</UiAlert>
      <UiAlert v-if="campaign.status === 'failed'" variant="warning">{{ at('club.campaigns.detail.failedHint') }}</UiAlert>

      <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
        <h2 class="text-lg font-semibold text-stone-50">{{ at('club.campaigns.detail.body') }}</h2>
        <p class="mt-3 text-sm leading-7 whitespace-pre-wrap text-stone-200" dir="auto">{{ campaign.body }}</p>
      </UiCard>
    </template>
  </div>
</template>
