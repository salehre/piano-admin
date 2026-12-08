<script setup lang="ts">
import { navFor } from '~/utils/adminAccess'

// منوی کناری. توی موبایل کشویی‌ست و با v-model:open باز و بسته می‌شه.
const open = defineModel<boolean>('open', { default: false })

const { at } = useAdminT()
const route = useRoute()
const auth = useAdminAuth()
const { statusLabel } = useCurrentAdmin()

const nav = computed(() => navFor(auth.user.value?.status))
const isActive = (path: string) => (path === '/' ? route.path === '/' : route.path === path || route.path.startsWith(`${path}/`))
const logoutConfirmOpen = ref(false)

// گروه‌های بازشونده (مثل «درگاه‌ها»): تا کاربر دستی عوض نکرده، وقتی یکی از زیرصفحه‌ها بازه خودش باز می‌شه
const expanded = ref<Record<string, boolean>>({})
const isOpen = (path: string) => expanded.value[path] ?? isActive(path)
const toggle = (path: string) => (expanded.value[path] = !isOpen(path))

async function logout() {
  await auth.logout()
  await navigateTo('/login')
}
</script>

<template>
  <UiCard
    as="aside"
    surface="strong"
    radius="1.5rem"
    class="fixed z-40 flex w-72 flex-col p-4 shadow-2xl shadow-black/30 transition-transform duration-200 max-lg:inset-y-0 max-lg:inset-s-0 max-lg:border-y-0 max-lg:border-s-0 max-lg:bg-stone-950 max-lg:[--glass-radius:0px]! lg:inset-3 lg:inset-s-3"
    :class="open ? 'translate-x-0' : 'max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full max-lg:shadow-none'"
  >
    <div class="mb-6 flex h-20 items-center gap-3 rounded-2xl bg-stone-900/50 px-3">
      <BrandMark class="size-12 shrink-0 rounded-xl" />
      <div class="min-w-0">
        <p class="truncate font-serif font-semibold tracking-wide text-stone-50">{{ at('app.name') }}</p>
        <p class="text-xs text-stone-400">{{ statusLabel }}</p>
      </div>
    </div>

    <nav class="flex-1 space-y-1" :aria-label="at('nav.menu')">
      <template v-for="item in nav" :key="item.path">
        <div v-if="item.children">
          <button
            type="button"
            class="flex w-full items-center gap-3 border-s px-3 py-3 text-sm transition-colors"
            :class="
              isActive(item.path)
                ? 'border-key-active rounded-s-none rounded-e-4xl bg-stone-800/70 text-key-active'
                : 'border-transparent rounded-s-none rounded-e-4xl text-stone-300 hover:bg-stone-800/50 hover:text-stone-50'
            "
            :aria-expanded="isOpen(item.path)"
            :aria-controls="`nav-group-${item.path}`"
            @click="toggle(item.path)"
          >
            <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="item.icon" />
            <span class="flex-1 text-start">{{ at(item.label) }}</span>
            <svg viewBox="0 0 24 24" class="size-4 shrink-0 transition-transform" :class="isOpen(item.path) ? 'rotate-180' : ''" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <div v-show="isOpen(item.path)" :id="`nav-group-${item.path}`" class="mt-1 space-y-1 ps-8">
            <NuxtLink
              v-for="child in item.children"
              :key="child.path"
              :to="child.path"
              class="block rounded-s-none rounded-e-4xl px-3 py-2.5 text-sm transition-colors"
              :class="isActive(child.path) ? 'bg-stone-800/70 text-key-active' : 'text-stone-300 hover:bg-stone-800/50 hover:text-stone-50'"
              :aria-current="isActive(child.path) ? 'page' : undefined"
              @click="open = false"
            >
              {{ at(child.label) }}
            </NuxtLink>
          </div>
        </div>

        <NuxtLink
          v-else
          :to="item.path"
          class="flex items-center gap-3 border-s px-3 py-3 text-sm transition-colors"
          :class="
            isActive(item.path)
              ? 'border-key-active rounded-s-none rounded-e-4xl bg-stone-800/70 text-key-active'
              : 'border-transparent rounded-s-none rounded-e-4xl text-stone-300 hover:bg-stone-800/50 hover:text-stone-50'
          "
          :aria-current="isActive(item.path) ? 'page' : undefined"
          @click="open = false"
        >
          <svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="item.icon" />
          {{ at(item.label) }}
        </NuxtLink>
      </template>
    </nav>

    <div class="mt-auto pt-4">
      <UiButton size="lg" block @click="logoutConfirmOpen = true">{{ at('nav.logout') }}</UiButton>
    </div>
  </UiCard>
  <UiConfirmDialog
    v-model:open="logoutConfirmOpen"
    :title="at('logout.confirmTitle')"
    :message="at('logout.confirmMessage')"
    :cancel-label="at('common.cancel')"
    :confirm-label="at('nav.logout')"
    @confirm="logout"
  />
</template>