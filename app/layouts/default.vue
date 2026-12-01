<script setup lang="ts">
import { navFor } from '~/utils/adminAccess'

const { at } = useAdminT()
const route = useRoute()
const auth = useAdminAuth()
const siteUrl = useRuntimeConfig().public.siteUrl as string

const nav = computed(() => navFor(auth.user.value?.status))
const isActive = (path: string) => (path === '/' ? route.path === '/' : route.path === path || route.path.startsWith(`${path}/`))

const who = computed(() => auth.user.value?.profile?.displayName?.trim() || auth.user.value?.phone || '')
const statusLabel = computed(() => {
  const s = auth.user.value?.status
  return s === 'admin' || s === 'support' ? at(`status.${s}`) : ''
})
const avatarInitial = computed(() => who.value.charAt(0) || at('app.name').charAt(0))

const menuOpen = ref(false)
watch(() => route.fullPath, () => (menuOpen.value = false))

async function logout() {
  await auth.logout()
  await navigateTo('/login')
}
</script>

<template>
  <div class="relative isolate min-h-dvh overflow-clip">
    <!-- پرتوی نور مورب پس‌زمینه (مثل سایت) -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-47.5 -left-12 -z-10 h-10 w-[18rem] rotate-50 bg-linear-to-br from-primary-400/25 via-primary-400/8 to-transparent blur-lg"
    />

    <div v-if="menuOpen" class="fixed inset-0 z-30 bg-black/60 lg:hidden" aria-hidden="true" @click="menuOpen = false" />

    <aside
      class="glass-card fixed inset-3 inset-s-3 z-40 flex w-64 flex-col bg-stone-950/80 p-4 shadow-2xl shadow-black/30 transition-transform duration-200 [--glass-radius:1.5rem]"
      :class="menuOpen ? 'translate-x-0' : 'max-lg:ltr:-translate-x-[calc(100%+1rem)] max-lg:rtl:translate-x-[calc(100%+1rem)]'"
    >
      <div class="mb-6 flex h-16 items-center gap-3 rounded-2xl bg-stone-900/50 px-3">
        <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-stone-800/70" aria-hidden="true">
          <BrandMark class="size-7 text-key-active" />
        </span>
        <div class="min-w-0">
          <p class="truncate font-serif font-semibold tracking-wide text-stone-50">{{ at('app.name') }}</p>
          <p class="text-xs text-stone-400">{{ statusLabel }}</p>
        </div>
      </div>

      <nav class="flex-1 space-y-1" :aria-label="at('nav.menu')">
        <NuxtLink
          v-for="item in nav"
          :key="item.path"
          :to="item.path"
          class="relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors"
          :class="
            isActive(item.path)
              ? 'bg-stone-800/70 text-key-active before:absolute before:inset-y-2.5 before:inset-s-0 before:w-0.5 before:rounded-full before:bg-key-active before:shadow-[0_0_10px_var(--color-key-active)]'
              : 'text-stone-300 hover:bg-stone-800/50 hover:text-stone-50'
          "
          :aria-current="isActive(item.path) ? 'page' : undefined"
        >
          <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="item.icon" />
          {{ at(item.label) }}
        </NuxtLink>
      </nav>

      <div class="mt-auto pt-4">
        <button type="button" class="flex w-full items-center justify-center rounded-xl border border-stone-700/60 px-3 py-3 text-sm text-stone-200 transition-colors hover:bg-stone-800/60" @click="logout">
          {{ at('nav.logout') }}
        </button>
      </div>
    </aside>

    <main class="flex min-h-dvh min-w-0 flex-col gap-3 pt-3 lg:ms-68">
      <header class="glass-card sticky top-3 z-20 mx-3 flex min-h-16 items-center justify-between gap-4 bg-stone-950/60 px-4 shadow-lg shadow-black/10 sm:mx-4 sm:px-6 lg:mx-5 lg:px-8 [--glass-radius:1rem]">
        <div class="flex min-w-0 items-center gap-3">
          <button
            type="button"
            class="grid size-10 shrink-0 place-items-center rounded-xl border border-stone-700/60 text-stone-200 transition-colors hover:bg-stone-800/60 lg:hidden"
            :aria-label="at('nav.menu')"
            :aria-expanded="menuOpen"
            @click="menuOpen = !menuOpen"
          >
            <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <span class="grid size-8 shrink-0 place-items-center rounded-full bg-key-active text-xs font-semibold text-stone-950" aria-hidden="true">
            {{ avatarInitial }}
          </span>
          <div v-if="who" class="min-w-0">
            <p class="truncate text-sm font-semibold text-stone-100">{{ who }}</p>
            <p class="truncate text-xs text-stone-400">{{ statusLabel }}</p>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeSwitch />
          <LangSwitch />
          <a
            :href="siteUrl"
            class="hidden rounded-xl border border-stone-700/60 px-3 py-2 text-sm text-stone-300 transition-colors hover:bg-stone-800/60 sm:inline-flex"
          >
            {{ at('nav.backToSite') }}
          </a>
        </div>
      </header>
      <div class="flex-1 px-3 pb-3 sm:px-4 sm:pb-4 lg:px-5 lg:pb-5">
        <slot />
      </div>
    </main>
  </div>
</template>