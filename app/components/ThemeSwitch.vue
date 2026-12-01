<script setup lang="ts">
import { THEMES, type AdminTheme } from '~/composables/useAdminTheme'

const { at } = useAdminT()
const { theme, setTheme } = useAdminTheme()

const SWATCH: Record<AdminTheme, string> = {
  navy: 'linear-gradient(135deg, #5b8fe0, #0f1a2e)',
  dark: 'linear-gradient(135deg, #e2752f, #2a160c)',
  wine: 'linear-gradient(135deg, #e0506f, #2a0a14)',
  light: 'linear-gradient(135deg, #ffffff, #e9d6b3)',
}

const open = ref(false)
const root = ref<HTMLElement | null>(null)

function onDocClick(e: MouseEvent) {
  if (!root.value?.contains(e.target as Node)) open.value = false
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}
onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
})

function pick(next: AdminTheme) {
  setTheme(next)
  open.value = false
}
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="flex items-center gap-2 rounded-xl border border-stone-700/60 bg-stone-950/40 px-3 py-2 text-sm text-stone-200 outline-none transition hover:bg-stone-800/60 focus-visible:ring-2 focus-visible:ring-key-active/60"
      :aria-label="at('nav.theme')"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="open = !open"
    >
      <span class="size-4 shrink-0 rounded-full ring-1 ring-stone-500/50" :style="{ background: SWATCH[theme] }" aria-hidden="true" />
      <span class="hidden sm:inline">{{ at(`themes.${theme}`) }}</span>
    </button>

    <div
      v-if="open"
      role="menu"
      class="absolute inset-e-0 top-full z-50 mt-2 w-44 rounded-2xl border border-stone-700/50 bg-stone-950 p-1.5 shadow-2xl shadow-black/40"
    >
      <button
        v-for="th in THEMES"
        :key="th"
        type="button"
        role="menuitemradio"
        :aria-checked="theme === th"
        class="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-start text-sm transition-colors"
        :class="theme === th ? 'bg-stone-800/70 text-key-active' : 'text-stone-300 hover:bg-stone-800/50 hover:text-stone-100'"
        @click="pick(th)"
      >
        <span class="size-4 shrink-0 rounded-full ring-1 ring-stone-500/50" :style="{ background: SWATCH[th] }" aria-hidden="true" />
        {{ at(`themes.${th}`) }}
        <svg v-if="theme === th" class="ms-auto size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
          <path d="m5 10.5 3.5 3.5L15 7" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>
  </div>
</template>