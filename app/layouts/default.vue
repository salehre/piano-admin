<script setup lang="ts">
import { navFor } from '~/utils/adminAccess'

// لایه‌ی پنل: منوی کناری + نوار بالای موبایل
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

const menuOpen = ref(false)
watch(() => route.fullPath, () => (menuOpen.value = false))

async function logout() {
  await auth.logout()
  await navigateTo('/login')
}
</script>

<template>
  <div class="min-h-screen bg-stone-950 text-stone-100">
    <header class="sticky top-0 z-30 flex items-center justify-between border-b border-stone-800 bg-stone-950/95 px-4 py-3 backdrop-blur lg:hidden">
      <button
        type="button"
        class="grid size-10 place-items-center rounded-xl border border-stone-800 text-stone-200"
        :aria-label="at('nav.menu')"
        :aria-expanded="menuOpen"
        @click="menuOpen = !menuOpen"
      >
        <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      <span class="font-semibold">{{ at('app.name') }}</span>
      <span class="size-10" aria-hidden="true" />
    </header>

    <div v-if="menuOpen" class="fixed inset-0 z-30 bg-black/60 lg:hidden" aria-hidden="true" @click="menuOpen = false" />

    <aside
      class="fixed inset-y-0 start-0 z-40 flex w-64 flex-col border-e border-stone-800 bg-stone-950 p-4 transition-transform duration-200"
      :class="menuOpen ? 'translate-x-0' : 'max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full'"
    >
      <div class="mb-6 px-2 pt-1">
        <p class="text-lg font-bold text-stone-50">{{ at('app.name') }}</p>
        <p v-if="who" class="mt-1 truncate text-sm text-stone-400">
          {{ who }}
          <span v-if="statusLabel" class="ms-1 rounded-full bg-stone-800 px-2 py-0.5 text-xs text-primary-400">{{ statusLabel }}</span>
        </p>
      </div>

      <nav class="flex-1 space-y-1" :aria-label="at('nav.menu')">
        <NuxtLink
          v-for="item in nav"
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors"
          :class="isActive(item.path) ? 'bg-stone-800 text-stone-50' : 'text-stone-400 hover:bg-stone-900 hover:text-stone-100'"
          :aria-current="isActive(item.path) ? 'page' : undefined"
        >
          <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="item.icon" />
          {{ at(item.label) }}
        </NuxtLink>
      </nav>

      <div class="space-y-3 border-t border-stone-800 pt-4">
        <LangSwitch class="px-1" />
        <a :href="siteUrl" class="block rounded-xl px-3 py-2 text-sm text-stone-400 hover:bg-stone-900 hover:text-stone-100">
          {{ at('nav.backToSite') }}
        </a>
        <button type="button" class="block w-full rounded-xl px-3 py-2 text-start text-sm text-stone-400 hover:bg-stone-900 hover:text-stone-100" @click="logout">
          {{ at('nav.logout') }}
        </button>
      </div>
    </aside>

    <main class="p-4 sm:p-6 lg:ms-64 lg:p-8">
      <slot />
    </main>
  </div>
</template>
