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
  <div class="min-h-dvh bg-stone-900 text-stone-100">
    <div v-if="menuOpen" class="fixed inset-0 z-30 bg-black/60 lg:hidden" aria-hidden="true" @click="menuOpen = false" />

    <aside
      class="fixed inset-3 inset-s-3 z-40 flex w-64 flex-col rounded-3xl bg-stone-950 p-4 shadow-2xl shadow-black/30 transition-transform duration-200"
      :class="menuOpen ? 'translate-x-0' : 'max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full'"
    >
      <div class="mb-6 flex h-16 items-center gap-3 rounded-2xl bg-stone-900/60 px-3">
        <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-stone-800 text-sm font-bold text-primary-400" aria-hidden="true">
          {{ at('app.name').charAt(0) }}
        </span>
        <div class="min-w-0">
          <p class="truncate font-bold text-stone-50">{{ at('app.name') }}</p>
          <p class="text-xs text-stone-500">{{ statusLabel }}</p>
        </div>
      </div>

      <nav class="flex-1 space-y-1" :aria-label="at('nav.menu')">
        <NuxtLink
          v-for="item in nav"
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors"
          :class="isActive(item.path) ? 'bg-stone-800 text-stone-50' : 'text-stone-400 hover:bg-stone-900 hover:text-stone-100'"
          :aria-current="isActive(item.path) ? 'page' : undefined"
        >
          <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="item.icon" />
          {{ at(item.label) }}
        </NuxtLink>
      </nav>

      <div class="mt-auto pt-4">
        <button type="button" class="flex w-full items-center justify-center rounded-xl bg-stone-800 px-3 py-3 text-sm text-stone-100 transition-colors hover:bg-stone-700" @click="logout">
          {{ at('nav.logout') }}
        </button>
      </div>
    </aside>

    <main class="flex min-h-dvh min-w-0 flex-col pt-3 lg:ms-68">
      <header class="sticky top-3 z-20 mx-3 flex min-h-20 items-center justify-between gap-4 rounded-2xl bg-stone-950 px-4 shadow-lg shadow-black/10 backdrop-blur sm:mx-4 sm:px-6 lg:mx-5 lg:px-8">
        <div class="flex min-w-0 items-center gap-3">
          <button
            type="button"
            class="grid size-10 shrink-0 place-items-center rounded-xl border border-stone-800 text-stone-200 lg:hidden"
            :aria-label="at('nav.menu')"
            :aria-expanded="menuOpen"
            @click="menuOpen = !menuOpen"
          >
            <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <span class="grid size-10 shrink-0 place-items-center rounded-full bg-stone-800 text-sm font-semibold text-stone-200" aria-hidden="true">
            {{ avatarInitial }}
          </span>
          <div v-if="who" class="min-w-0">
            <p class="truncate text-sm font-semibold text-stone-100">{{ who }}</p>
            <p class="truncate text-xs text-stone-500">{{ statusLabel }}</p>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-2 sm:gap-4">
          <LangSwitch />
          <a
            :href="siteUrl"
            class="hidden rounded-xl border border-stone-800 px-3 py-2 text-sm text-stone-300 hover:bg-stone-900 sm:inline-flex"
          >
            {{ at('nav.backToSite') }}
          </a>
        </div>
      </header>
      <div class="flex-1 p-3 sm:p-4 lg:p-5">
        <slot />
      </div>
    </main>
  </div>
</template>