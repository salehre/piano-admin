<script setup lang="ts">
// هدر بالای صفحه: دکمه‌ی منوی موبایل، کاربر، تنظیمات ظاهری و بازگشت به سایت
defineProps<{ menuOpen: boolean }>()
defineEmits<{ 'toggle-menu': [] }>()

const { at } = useAdminT()
const siteUrl = useRuntimeConfig().public.siteUrl as string
const { who, statusLabel, initial } = useCurrentAdmin()
</script>

<template>
  <UiCard
    as="header"
    surface="panel"
    radius="1rem"
    class="sticky top-0 z-20 flex min-h-20 items-center justify-between gap-4 px-4 shadow-lg shadow-black/10 max-lg:border-x-0 max-lg:border-t-0 max-lg:[--glass-radius:0px]! sm:px-6 lg:top-3 lg:mx-5 lg:px-8"
  >
    <div class="flex min-w-0 items-center gap-3">
      <button
        type="button"
        class="grid size-10 shrink-0 place-items-center rounded-lg text-stone-200 transition-colors hover:bg-stone-800/60 lg:hidden"
        :aria-label="at('nav.menu')"
        :aria-expanded="menuOpen"
        @click="$emit('toggle-menu')"
      >
        <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      <span class="grid size-8 shrink-0 place-items-center rounded-full bg-key-active text-xs font-semibold text-stone-950" aria-hidden="true">
        {{ initial }}
      </span>
      <div v-if="who" class="min-w-0">
        <p class="truncate text-sm font-semibold text-stone-100">{{ who }}</p>
        <p class="truncate text-xs text-stone-400">{{ statusLabel }}</p>
      </div>
    </div>

    <div class="flex shrink-0 items-center gap-2 sm:gap-3">
      <LayoutMaintenanceToggle />
      <UiButton as="a" :href="siteUrl" class="max-sm:hidden">{{ at('nav.backToSite') }}</UiButton>
    </div>
  </UiCard>
</template>