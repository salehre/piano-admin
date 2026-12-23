<script setup lang="ts">
import { navFor, type AdminNavItem } from '~/utils/adminAccess'

// منوی کناری. توی موبایل کشویی‌ست و با v-model:open باز و بسته می‌شه.
const open = defineModel<boolean>('open', { default: false })

const { at } = useAdminT()
const route = useRoute()
const auth = useAdminAuth()
const { statusLabel } = useCurrentAdmin()

const nav = computed(() => navFor(auth.user.value?.status))
const isActive = (path: string) => (path === '/' ? route.path === '/' : route.path === path || route.path.startsWith(`${path}/`))
// زیرمنو: وقتی مسیر یک زیرصفحه‌ی مشخص‌تر هست (مثل /blog/tags)، زیرمنوی کلی‌تر (/blog) روشن نمی‌شه
const isChildActive = (siblings: readonly { path: string }[], path: string) => isActive(path) && !siblings.some((s) => s.path.length > path.length && isActive(s.path))
const logoutConfirmOpen = ref(false)

// گروه‌های بازشونده: هر لحظه فقط یکی بازه تا منو شلوغ نشه؛ با عوض شدن صفحه، گروه همون صفحه باز می‌شه
const isGroupActive = (item: AdminNavItem) => !!item.children?.some((child) => isActive(child.path))
const activeGroup = computed(() => nav.value.find(isGroupActive)?.path ?? null)
const openGroup = ref<string | null>(null)
watch([() => route.path, activeGroup], () => (openGroup.value = activeGroup.value), { immediate: true })
const isOpen = (path: string) => openGroup.value === path
const toggle = (path: string) => (openGroup.value = isOpen(path) ? null : path)

// گروه‌های پایین منو (مثل «تنظیمات») ممکنه بیرون از دید باشن؛ منو خودش تا اون‌جا اسکرول می‌شه
const navEl = ref<HTMLElement | null>(null)
onMounted(() => navEl.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' }))
function revealGroup(event: TransitionEvent, path: string) {
  if (event.target === event.currentTarget && event.propertyName === 'grid-template-rows' && isOpen(path)) {
    ;(event.currentTarget as HTMLElement).parentElement?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }
}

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
    <div class="mb-6 flex h-20 shrink-0 items-center gap-3 rounded-2xl bg-stone-900/50 px-3">
      <BrandMark class="size-12 shrink-0 rounded-xl" />
      <div class="min-w-0">
        <p class="truncate font-serif font-semibold tracking-wide text-stone-50">{{ at('app.name') }}</p>
        <p class="text-xs text-stone-400">{{ statusLabel }}</p>
      </div>
    </div>

    <nav ref="navEl" class="min-h-0 flex-1 px-2 -mx-2 space-y-1 overflow-y-auto overscroll-contain [scrollbar-color:var(--color-stone-700)_transparent] scrollbar-thin" :aria-label="at('nav.menu')">
      <template v-for="(item, index) in nav" :key="item.path">
       
        <div v-if="item.children">
          <button
            type="button"
            class="flex w-full items-center gap-3 border-s px-3 py-3 text-sm transition-colors"
            :class="
              isGroupActive(item)
                ? 'border-key-active rounded-s-none rounded-e-4xl text-key-active hover:bg-stone-800/50'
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
          <!-- باز و بسته شدن با انیمیشن: ارتفاع از 0fr به 1fr می‌ره (بدون نیاز به ارتفاع ثابت). inert وقتی بسته‌ست، لینک‌های پنهان رو از دسترس کیبورد و صفحه‌خوان خارج می‌کنه -->
          <div
            :id="`nav-group-${item.path}`"
            class="grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none"
            :class="isOpen(item.path) ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
            :inert="!isOpen(item.path)"
            @transitionend="revealGroup($event, item.path)"
          >
            <div class="overflow-hidden">
              <div class="mt-1 space-y-1 ps-8">
                <NuxtLink
                  v-for="(child, i) in item.children"
                  :key="child.path"
                  :to="child.path"
                  class="block rounded-s-none rounded-e-4xl px-3 py-2.5 text-sm transition-[color,background-color,transform,opacity] duration-300 motion-reduce:transition-none"
                  :class="[
                    isChildActive(item.children, child.path) ? 'bg-stone-800/70 text-key-active' : 'text-stone-300 hover:bg-stone-800/50 hover:text-stone-50',
                    isOpen(item.path) ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0',
                  ]"
                  :style="{ transitionDelay: isOpen(item.path) ? `${i * 50}ms` : '0ms' }"
                  :aria-current="isActive(child.path) ? 'page' : undefined"
                  @click="open = false"
                >
                  {{ at(child.label) }}
                </NuxtLink>
              </div>
            </div>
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

    <div class="mt-auto shrink-0 pt-4">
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