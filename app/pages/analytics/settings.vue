<script setup lang="ts">
import type { UmamiMode } from '~/repositories/analytics'

const { at } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { info, loading, error, busy, testing, form, errors, dirty, load, save, test } = useAnalyticsSettingsForm()

useHead({ title: () => at('analytics.settings.title') })
onMounted(() => {
  if (isAdmin.value) void load()
})

const MODES: UmamiMode[] = ['selfhosted', 'cloud']
const modeOptions = computed(() => MODES.map((value) => ({ value, label: at(`analytics.settings.modes.${value}`) })))
const isSelf = computed(() => form.mode === 'selfhosted')
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-5">
    <NuxtLink to="/analytics" class="inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-stone-50">
      <svg viewBox="0 0 24 24" class="size-4 rtl:rotate-180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {{ at('analytics.settings.back') }}
    </NuxtLink>

    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('analytics.settings.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('analytics.settings.intro') }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <div v-else-if="loading" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div class="h-80 animate-pulse rounded-[20px] bg-stone-950/40" />
    </div>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <template v-else-if="info">
      <form class="space-y-5" novalidate @submit.prevent="save">
        <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 class="text-lg font-semibold text-stone-50">{{ at('analytics.settings.connection') }}</h2>
            <UiBadge :tone="info.configured ? 'success' : 'warning'">{{ info.configured ? at('analytics.settings.connected') : at('analytics.settings.notConnected') }}</UiBadge>
          </div>

          <div>
            <p class="mb-1.5 text-sm font-medium">{{ at('analytics.settings.mode') }}</p>
            <UiDropdown v-model="form.mode" :options="modeOptions" :label="at('analytics.settings.mode')" />
          </div>

          <UiTextField v-if="isSelf" v-model="form.baseUrl" :label="at('analytics.settings.baseUrl')" placeholder="https://analytics.example.com" ltr autocomplete="off" :error="errors.baseUrl" />

          <UiTextField v-model="form.websiteId" :label="at('analytics.settings.websiteId')" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" ltr autocomplete="off" :error="errors.websiteId" />
          <p class="-mt-2 text-xs text-stone-400">{{ at('analytics.settings.websiteIdHint') }}</p>

          <template v-if="isSelf">
            <div class="grid gap-4 sm:grid-cols-2">
              <UiTextField v-model="form.username" :label="at('analytics.settings.username')" ltr autocomplete="off" :error="errors.username" />
              <UiTextField
                v-model="form.password"
                type="password"
                :label="at('analytics.settings.password')"
                ltr
                autocomplete="new-password"
                :placeholder="info.settings.password.configured ? info.settings.password.hint : ''"
                :error="errors.password"
              />
            </div>
            <p class="-mt-2 text-xs text-stone-400">{{ info.settings.password.configured ? at('gateways.keyKeepHint') : at('analytics.settings.passwordHint') }}</p>
          </template>

          <template v-else>
            <UiTextField
              v-model="form.apiKey"
              :label="at('analytics.settings.apiKey')"
              ltr
              autocomplete="off"
              :placeholder="info.settings.apiKey.configured ? info.settings.apiKey.hint : ''"
              :error="errors.apiKey"
            />
            <p class="-mt-2 text-xs text-stone-400">{{ info.settings.apiKey.configured ? at('gateways.keyKeepHint') : at('gateways.keyMissing') }}</p>
          </template>
        </UiCard>

        <div class="flex flex-wrap items-center gap-3">
          <UiButton type="submit" variant="primary" :disabled="busy || !dirty">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
          <UiButton :disabled="testing || !info.configured || dirty" @click="test">{{ testing ? at('analytics.settings.testing') : at('analytics.settings.test') }}</UiButton>
          <p v-if="dirty && info.configured" class="text-xs text-stone-400">{{ at('analytics.settings.saveBeforeTest') }}</p>
        </div>
      </form>
    </template>
  </div>
</template>
