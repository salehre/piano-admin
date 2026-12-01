<script setup lang="ts">
interface DashboardStats {
  users: { total: number; new7d: number; staff: number }
  premiumActive: number
  contactMessages: number
  club: { total: number; confirmed: number }
  generatedAt: string
}

const { at, num, errorText, dateTime } = useAdminT()
const api = useAdminApi()
const auth = useAdminAuth()

useHead({ title: () => at('dashboard.title') })

const stats = ref<DashboardStats | null>(null)
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  const res = await api.get<DashboardStats>('/stats')
  if (res.ok && res.data) stats.value = res.data
  else if (!auth.onUnauthorized(res.status)) error.value = errorText(res)
  loading.value = false
}

onMounted(load)

const cards = computed(() => {
  const s = stats.value
  if (!s) return []
  return [
    { key: 'users', label: at('dashboard.stats.users'), value: num(s.users.total), icon: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M21.5 20a6.5 6.5 0 0 0-4-6"/>' },
    { key: 'new', label: at('dashboard.stats.newUsers'), value: num(s.users.new7d), icon: '<circle cx="10" cy="8" r="3.5"/><path d="M3 20a7 7 0 0 1 14 0"/><path d="M19 8v6M16 11h6"/>' },
    { key: 'premium', label: at('dashboard.stats.premium'), value: num(s.premiumActive), icon: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>' },
    { key: 'staff', label: at('dashboard.stats.staff'), value: num(s.users.staff), icon: '<path d="M12 3 4 6v6c0 4.5 3.2 7.8 8 9 4.8-1.2 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>' },
    { key: 'contact', label: at('dashboard.stats.contact'), value: num(s.contactMessages), icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>' },
    {
      key: 'club',
      label: at('dashboard.stats.club'),
      value: num(s.club.total),
      hint: at('dashboard.stats.clubConfirmed', { count: num(s.club.confirmed) }),
      icon: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    },
  ]
})
</script>

<template>
  <div class="mx-auto max-w-5xl">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-stone-50">{{ at('dashboard.title') }}</h1>
        <p class="mt-1 text-sm text-stone-400">{{ at('dashboard.subtitle') }}</p>
      </div>
      <div class="flex items-center gap-3">
        <span v-if="stats" class="text-xs text-stone-500">{{ at('dashboard.updatedAt', { time: dateTime(stats.generatedAt) }) }}</span>
        <button
          type="button"
          class="rounded-xl border border-stone-700 px-3 py-2 text-sm text-stone-200 hover:bg-stone-900 disabled:opacity-50"
          :disabled="loading"
          @click="load"
        >
          {{ at('dashboard.refresh') }}
        </button>
      </div>
    </div>

    <div v-if="error" class="mt-6 rounded-2xl border border-red-900/60 bg-red-950/30 p-5" role="alert">
      <p class="text-sm text-red-200">{{ error }}</p>
      <button type="button" class="mt-3 rounded-xl border border-red-800 px-3 py-1.5 text-sm text-red-100 hover:bg-red-950" @click="load">
        {{ at('common.retry') }}
      </button>
    </div>

    <div v-else-if="loading && !stats" class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" :aria-label="at('common.loading')" aria-busy="true">
      <div v-for="i in 6" :key="i" class="h-32 animate-pulse rounded-2xl border border-stone-800 bg-stone-900/40" />
    </div>

    <div v-else class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <StatCard v-for="c in cards" :key="c.key" :label="c.label" :value="c.value" :hint="c.hint" :icon="c.icon" />
    </div>
  </div>
</template>
