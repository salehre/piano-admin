<script setup lang="ts">
import { THEMES } from '~/composables/useAdminTheme'

const { at } = useAdminT()
const { theme, setTheme } = useAdminTheme()

const SWATCH = {
  navy: 'linear-gradient(135deg, #5b8fe0, #0f1a2e)',
  dark: 'linear-gradient(135deg, #e2752f, #2a160c)',
  wine: 'linear-gradient(135deg, #e0506f, #2a0a14)',
  light: 'linear-gradient(135deg, #ffffff, #e9d6b3)',
} as const

const options = computed(() => THEMES.map((value) => ({ value, label: at(`themes.${value}`), swatch: SWATCH[value] })))
const selected = computed({ get: () => theme.value, set: setTheme })
</script>

<template>
  <UiDropdown v-model="selected" :options="options" :label="at('nav.theme')" compact />
</template>