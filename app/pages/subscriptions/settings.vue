<script setup lang="ts">
const { at, num } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { info, loading, error, busy, form, freeForm, errors, dirty, load, save, resetToDefaults, toggleFree } = usePlanSettingsForm()

useHead({ title: () => at('subscriptions.settings.title') })
// پشتیبان این صفحه رو نمی‌بینه (سرور هم ردش می‌کنه)؛ درخواستی هم نمی‌زنیم
onMounted(() => {
  if (isAdmin.value) void load()
})

const defaults = computed(() => info.value?.defaults)
// ساز پیش‌فرض سایت؛ همیشه برای پلن رایگان باز می‌مونه
const DEFAULT_INSTRUMENT = 'grand'
const limits = computed(() => info.value?.limits)
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-5">
    <NuxtLink to="/subscriptions" class="inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-stone-50">
      <svg viewBox="0 0 24 24" class="size-4 rtl:rotate-180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {{ at('subscriptions.settings.back') }}
    </NuxtLink>

    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('subscriptions.settings.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('subscriptions.settings.intro') }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <div v-else-if="loading" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div class="h-48 animate-pulse rounded-[20px] bg-stone-950/40" />
      <div class="h-56 animate-pulse rounded-[20px] bg-stone-950/40" />
    </div>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <form v-else-if="info && defaults && limits" class="space-y-5" novalidate @submit.prevent="save">
      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <h2 class="text-lg font-semibold text-stone-50">{{ at('subscriptions.settings.trialTitle') }}</h2>
        <UiTextField
          v-model="form.trialDays"
          :label="at('subscriptions.settings.trialDays')"
          inputmode="numeric"
          ltr
          autocomplete="off"
          :error="errors.trialDays"
        />
        <p class="text-xs text-stone-400">
          {{ at('subscriptions.settings.trialDaysHint', { min: num(limits.trialDays.min), max: num(limits.trialDays.max) }) }}
          {{ at('subscriptions.settings.defaultValue', { value: num(defaults.trialDays) }) }}
        </p>
      </UiCard>

      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <h2 class="text-lg font-semibold text-stone-50">{{ at('subscriptions.settings.recordingsTitle') }}</h2>
        <div class="grid gap-4 sm:grid-cols-2">
          <UiTextField
            v-model="form.recordingsFree"
            :label="at('subscriptions.settings.recordingsFree')"
            inputmode="numeric"
            ltr
            autocomplete="off"
            :error="errors.recordingsFree"
          />
          <UiTextField
            v-model="form.recordingsPremium"
            :label="at('subscriptions.settings.recordingsPremium')"
            inputmode="numeric"
            ltr
            autocomplete="off"
            :error="errors.recordingsPremium"
          />
        </div>
        <p class="text-xs text-stone-400">
          {{ at('subscriptions.settings.recordingsHint', { min: num(limits.recordings.min), max: num(limits.recordings.max) }) }}
          {{ at('subscriptions.settings.defaultValues', { free: num(defaults.recordingsFree), premium: num(defaults.recordingsPremium) }) }}
        </p>
      </UiCard>

      <UiCard surface="panel" radius="1.25rem" class="space-y-5 p-5 sm:p-6">
        <div>
          <h2 class="text-lg font-semibold text-stone-50">{{ at('subscriptions.settings.freeTitle') }}</h2>
          <p class="mt-1 text-sm text-stone-400">{{ at('subscriptions.settings.freeIntro') }}</p>
        </div>

        <div>
          <UiTextField v-model="freeForm.lessons" :label="at('subscriptions.settings.freeLessons')" inputmode="numeric" ltr autocomplete="off" :error="errors.freeLessons" class="max-w-xs" />
          <p class="mt-1.5 text-xs text-stone-400">
            {{ at('subscriptions.settings.freeLessonsHint', { min: num(limits.freeLessons.min), max: num(limits.freeLessons.max) }) }}
            {{ at('subscriptions.settings.defaultValue', { value: num(defaults.free.lessons) }) }}
          </p>
        </div>

        <fieldset class="space-y-3">
          <legend class="text-sm font-medium text-stone-100">{{ at('subscriptions.settings.freeEarModes') }}</legend>
          <div class="grid gap-3 sm:grid-cols-2">
            <UiCheckbox
              v-for="m in limits.earModes"
              :key="m"
              :model-value="freeForm.earModes.includes(m)"
              :label="at(`subscriptions.settings.earModes.${m}`)"
              @update:model-value="toggleFree('earModes', m, $event)"
            />
          </div>
          <p class="text-xs text-stone-400">{{ at('subscriptions.settings.freeEarModesHint') }}</p>
        </fieldset>

        <fieldset class="space-y-3">
          <legend class="text-sm font-medium text-stone-100">{{ at('subscriptions.settings.freeInstruments') }}</legend>
          <div class="grid gap-3 sm:grid-cols-2">
            <UiCheckbox
              v-for="i in limits.instruments"
              :key="i"
              :model-value="freeForm.instruments.includes(i)"
              :label="at(`subscriptions.settings.instruments.${i}`)"
              :disabled="i === DEFAULT_INSTRUMENT"
              @update:model-value="toggleFree('instruments', i, $event)"
            />
          </div>
          <p class="text-xs text-stone-400">{{ at('subscriptions.settings.freeInstrumentsHint') }}</p>
          <p v-if="errors.freeInstruments" class="text-sm text-red-400" role="alert">{{ errors.freeInstruments }}</p>
        </fieldset>

        <fieldset class="space-y-3">
          <legend class="text-sm font-medium text-stone-100">{{ at('subscriptions.settings.freeSoundTools') }}</legend>
          <div class="grid gap-3 sm:grid-cols-2">
            <UiCheckbox v-model="freeForm.reverb" :label="at('subscriptions.settings.freeReverb')" />
            <UiCheckbox v-model="freeForm.transpose" :label="at('subscriptions.settings.freeTranspose')" />
          </div>
        </fieldset>

        <p class="text-xs text-stone-400">{{ at('subscriptions.settings.freeNote') }}</p>
      </UiCard>

      <div class="flex flex-wrap items-center gap-3">
        <UiButton type="submit" variant="primary" :disabled="busy || !dirty">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
        <UiButton :disabled="busy" @click="resetToDefaults">{{ at('subscriptions.settings.resetDefaults') }}</UiButton>
      </div>
    </form>
  </div>
</template>
