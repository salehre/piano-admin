<script setup lang="ts">
import { GAMEPLAY_GROUPS } from '~/composables/useGameplayForm'

const { at, num } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { info, loading, error, busy, form, errors, groupErrors, dirty, bound, defaultOf, load, save, resetToDefaults } = useGameplayForm()

useHead({ title: () => at('gameplay.title') })
onMounted(() => {
  if (isAdmin.value) void load()
})
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('gameplay.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('gameplay.intro') }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <div v-else-if="loading" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div v-for="i in 3" :key="i" class="h-48 animate-pulse rounded-[20px] bg-stone-950/40" />
    </div>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <form v-else-if="info" class="space-y-5" novalidate @submit.prevent="save">
      <UiCard v-for="group in GAMEPLAY_GROUPS" :key="group.id" surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <div>
          <h2 class="text-lg font-semibold text-stone-50">{{ at(`gameplay.groups.${group.id}.title`) }}</h2>
          <p class="mt-1 text-sm text-stone-400">{{ at(`gameplay.groups.${group.id}.hint`) }}</p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div v-for="path in group.fields" :key="path">
            <UiTextField v-model="form[path]" :label="at(`gameplay.fields.${path}`)" inputmode="decimal" ltr autocomplete="off" :error="errors[path]" />
            <p v-if="bound(path)" class="mt-1 text-xs text-stone-400">
              {{ at('gameplay.defaultAndRange', { default: defaultOf(path), min: bound(path)!.min, max: bound(path)!.max }) }}
            </p>
          </div>
        </div>
        <p v-if="groupErrors[group.id]" class="text-sm text-red-400" role="alert">{{ groupErrors[group.id] }}</p>
      </UiCard>

      <UiAlert>{{ at('gameplay.note') }}</UiAlert>

      <div class="flex flex-wrap items-center gap-3">
        <UiButton type="submit" variant="primary" :disabled="busy || !dirty">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
        <UiButton :disabled="busy" @click="resetToDefaults">{{ at('gameplay.reset') }}</UiButton>
      </div>
    </form>
  </div>
</template>
