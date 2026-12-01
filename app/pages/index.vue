<script setup lang="ts">
const { at, dateTime } = useAdminT()
const { stats, cards, loading, error, load } = useDashboardStats()
const cardItems = computed(() => cards.value.map(({ key, ...props }) => ({ key, props })))

useHead({ title: () => at('dashboard.title') })
onMounted(load)
</script>

<template>
  <div>
    <UiAlert v-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <div v-else-if="loading && !stats" class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5" :aria-label="at('common.loading')" aria-busy="true">
      <div v-for="i in 6" :key="i" class="h-40 animate-pulse rounded-[28px] border border-stone-700/30 bg-stone-950/40" />
    </div>

    <div v-else>
      <div class="mb-5 flex flex-wrap items-center justify-end gap-3">
        <span v-if="stats" class="text-xs text-stone-400">{{ at('dashboard.updatedAt', { time: dateTime(stats.generatedAt) }) }}</span>
        <UiButton :disabled="loading" @click="load">{{ at('dashboard.refresh') }}</UiButton>
      </div>

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        <DashboardStatCard v-for="c in cardItems" :key="c.key" v-bind="c.props" />
      </div>
    </div>
  </div>
</template>