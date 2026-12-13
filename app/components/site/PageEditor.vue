<script setup lang="ts">
import type { BlogLocale } from '~/repositories/blog'
import { BLOG_LOCALES } from '~/repositories/blog'
import type { PageKey } from '~/repositories/site'

// فرم ویرایش متن یک صفحه‌ی سایت (قوانین، حریم خصوصی یا درباره‌ی ما) برای همه‌ی زبان‌ها
const props = defineProps<{ page: PageKey }>()

const { at } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { legalPage, info, loading, error, busy, updatedAt, legal, about, filled, load, save, clearLocale, addSection, removeSection, moveSection } = useSitePageForm(props.page)

useHead({ title: () => at(`site.pages.names.${props.page}`) })
onMounted(() => {
  if (isAdmin.value) void load()
})

const activeLocale = ref<BlogLocale>('fa')
const activeMeta = computed(() => BLOG_LOCALES.find((l) => l.code === activeLocale.value)!)
const clearOpen = ref(false)
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at(`site.pages.names.${page}`) }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at(`site.pages.intros.${page}`) }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <div v-else-if="loading" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div class="h-32 animate-pulse rounded-[20px] bg-stone-950/40" />
      <div class="h-96 animate-pulse rounded-[20px] bg-stone-950/40" />
    </div>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <form v-else-if="info" class="space-y-5" novalidate @submit.prevent="save">
      <UiCard v-if="legalPage" surface="panel" radius="1.25rem" class="p-5 sm:p-6">
        <h2 class="text-lg font-semibold text-stone-50">{{ at('site.pages.dateTitle') }}</h2>
        <div class="mt-4 max-w-xs">
          <UiDatePicker v-model="updatedAt" :label="at('site.pages.date')" />
          <p class="mt-1 text-xs text-stone-400">{{ at('site.pages.dateHint') }}</p>
        </div>
      </UiCard>

      <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
        <h2 class="text-lg font-semibold text-stone-50">{{ at('site.pages.contentTitle') }}</h2>
        <p class="mt-1 text-sm text-stone-400">{{ at('site.pages.contentHint') }}</p>

        <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
          <SiteLocaleTabs v-model="activeLocale" :filled="filled" :label="at('site.pages.contentTitle')" />
          <UiButton size="sm" :disabled="!filled(activeLocale)" @click="clearOpen = true">{{ at('site.pages.clearLocale') }}</UiButton>
        </div>

        <div :key="activeLocale" class="mt-5" role="tabpanel" :lang="activeLocale">
          <SiteLegalEditor
            v-if="legalPage"
            v-model="legal[activeLocale]"
            :dir="activeMeta.dir"
            :max-sections="info.limits.sections"
            @add="addSection(activeLocale)"
            @remove="(i) => removeSection(activeLocale, i)"
            @move="(i, d) => moveSection(activeLocale, i, d)"
          />
          <SiteAboutEditor v-else v-model="about[activeLocale]" :dir="activeMeta.dir" />
        </div>
      </UiCard>

      <div class="flex flex-wrap items-center gap-3">
        <UiButton type="submit" variant="primary" :disabled="busy">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
      </div>
    </form>

    <UiConfirmDialog
      v-model:open="clearOpen"
      :title="at('site.pages.clearTitle')"
      :message="at('site.pages.clearMessage', { language: activeMeta.name })"
      :cancel-label="at('common.cancel')"
      :confirm-label="at('site.pages.clearConfirm')"
      @confirm="clearLocale(activeLocale)"
    />
  </div>
</template>
