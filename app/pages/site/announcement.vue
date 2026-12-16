<script setup lang="ts">
import { BLOG_LOCALES } from '~/repositories/blog'
import { ANNOUNCEMENT_KINDS } from '~/repositories/operations'

const { at } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { info, loading, error, busy, form, errors, previewText, load, save } = useAnnouncementForm()

useHead({ title: () => at('announcement.title') })
onMounted(() => {
  if (isAdmin.value) void load()
})

const kindOptions = computed(() => ANNOUNCEMENT_KINDS.map((k) => ({ value: k, label: at(`announcement.kinds.${k}`) })))
const previewTones = {
  info: 'border-sky-500/30 bg-sky-500/15 text-sky-100',
  success: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-100',
  warning: 'border-amber-500/30 bg-amber-500/15 text-amber-100',
} as const
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('announcement.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('announcement.intro') }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <div v-else-if="loading" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div class="h-56 animate-pulse rounded-[20px] bg-stone-950/40" />
      <div class="h-64 animate-pulse rounded-[20px] bg-stone-950/40" />
    </div>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <form v-else-if="info" class="space-y-5" novalidate @submit.prevent="save">
      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <UiCheckbox v-model="form.enabled" :label="at('announcement.enabled')" :description="at('announcement.enabledHint')" />

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <p class="mb-1.5 text-sm font-medium">{{ at('announcement.kind') }}</p>
            <UiDropdown v-model="form.kind" :options="kindOptions" :label="at('announcement.kind')" />
          </div>
          <div>
            <UiTextField v-model="form.link" :label="at('announcement.link')" ltr autocomplete="off" placeholder="https://" :error="errors.link" />
            <p class="mt-1 text-xs text-stone-400">{{ at('announcement.linkHint') }}</p>
          </div>
        </div>

        <UiCheckbox v-model="form.dismissible" :label="at('announcement.dismissible')" :description="at('announcement.dismissibleHint')" />

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <UiDatePicker v-model="form.startsOn" :label="at('announcement.startsOn')" />
            <button v-if="form.startsOn" type="button" class="mt-1 text-xs text-stone-400 underline hover:text-stone-200" @click="form.startsOn = ''">{{ at('announcement.clearDate') }}</button>
            <p v-else class="mt-1 text-xs text-stone-400">{{ at('announcement.startsOnHint') }}</p>
          </div>
          <div>
            <UiDatePicker v-model="form.endsOn" :label="at('announcement.endsOn')" />
            <button v-if="form.endsOn" type="button" class="mt-1 text-xs text-stone-400 underline hover:text-stone-200" @click="form.endsOn = ''">{{ at('announcement.clearDate') }}</button>
            <p v-else class="mt-1 text-xs text-stone-400">{{ at('announcement.endsOnHint') }}</p>
          </div>
        </div>
        <p v-if="errors.dates" class="text-sm text-red-400" role="alert">{{ errors.dates }}</p>
      </UiCard>

      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <div>
          <h2 class="text-lg font-semibold text-stone-50">{{ at('announcement.textsTitle') }}</h2>
          <p class="mt-1 text-sm text-stone-400">{{ at('announcement.textsHint') }}</p>
        </div>
        <UiTextField v-for="l in BLOG_LOCALES" :key="l.code" v-model="form.texts[l.code]" :label="at('announcement.textIn', { language: l.name })" :ltr="l.dir === 'ltr'" autocomplete="off" />
        <p v-if="errors.texts" class="text-sm text-red-400" role="alert">{{ errors.texts }}</p>

        <div>
          <p class="mb-2 text-sm font-medium">{{ at('announcement.previewTitle') }}</p>
          <div v-if="previewText" class="rounded-xl border px-4 py-2 text-center text-sm" :class="previewTones[form.kind]">{{ previewText }}</div>
          <p v-else class="text-sm text-stone-400">{{ at('announcement.previewEmpty') }}</p>
        </div>
      </UiCard>

      <div>
        <UiButton type="submit" variant="primary" :disabled="busy">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
      </div>
    </form>
  </div>
</template>
