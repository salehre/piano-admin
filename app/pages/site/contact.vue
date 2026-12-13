<script setup lang="ts">
import { SOCIAL_IDS } from '~/repositories/site'

const { at } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { info, loading, error, busy, form, errors, dirty, mapPreview, load, save } = useSiteContactForm()

useHead({ title: () => at('site.contact.title') })
// پشتیبان این صفحه رو نمی‌بینه (سرور هم ردش می‌کنه)؛ درخواستی هم نمی‌زنیم
onMounted(() => {
  if (isAdmin.value) void load()
})
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('site.contact.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('site.contact.intro') }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <div v-else-if="loading" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div class="h-48 animate-pulse rounded-[20px] bg-stone-950/40" />
      <div class="h-48 animate-pulse rounded-[20px] bg-stone-950/40" />
      <div class="h-72 animate-pulse rounded-[20px] bg-stone-950/40" />
    </div>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <form v-else-if="info" class="space-y-5" novalidate @submit.prevent="save">
      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <h2 class="text-lg font-semibold text-stone-50">{{ at('site.contact.detailsTitle') }}</h2>
        <p class="-mt-2 text-sm text-stone-400">{{ at('site.contact.detailsHint') }}</p>
        <div class="grid gap-4 sm:grid-cols-2">
          <UiTextField v-model="form.email" :label="at('site.contact.email')" type="email" inputmode="email" ltr autocomplete="off" :error="errors.email" />
          <UiTextField v-model="form.phone" :label="at('site.contact.phone')" inputmode="tel" ltr autocomplete="off" :error="errors.phone" />
        </div>
      </UiCard>

      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <h2 class="text-lg font-semibold text-stone-50">{{ at('site.contact.mapTitle') }}</h2>
        <p class="-mt-2 text-sm text-stone-400">{{ at('site.contact.mapHint') }}</p>
        <div class="grid gap-4 sm:grid-cols-2">
          <UiTextField v-model="form.mapLat" :label="at('site.contact.lat')" ltr autocomplete="off" />
          <UiTextField v-model="form.mapLng" :label="at('site.contact.lng')" ltr autocomplete="off" />
        </div>
        <p v-if="errors.map" class="text-sm text-red-400" role="alert">{{ errors.map }}</p>
        <UiButton v-if="mapPreview" as="a" :href="mapPreview" target="_blank" rel="noopener noreferrer" size="sm">{{ at('site.contact.mapPreview') }}</UiButton>
      </UiCard>

      <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
        <h2 class="text-lg font-semibold text-stone-50">{{ at('site.contact.socialsTitle') }}</h2>
        <p class="-mt-2 text-sm text-stone-400">{{ at('site.contact.socialsHint') }}</p>
        <div class="grid gap-4 sm:grid-cols-2">
          <UiTextField
            v-for="id in SOCIAL_IDS"
            :key="id"
            v-model="form.socials[id]"
            :label="at(`site.contact.socials.${id}`)"
            placeholder="https://"
           
            ltr
            autocomplete="off"
            :error="errors[`social:${id}`]"
          />
        </div>
      </UiCard>

      <div class="flex flex-wrap items-center gap-3">
        <UiButton type="submit" variant="primary" :disabled="busy || !dirty">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
      </div>
    </form>
  </div>
</template>
