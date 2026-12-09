<script setup lang="ts">
import { THEMES, THEME_SWATCH } from '~/composables/useAdminTheme'

const { at } = useAdminT()
const { theme, setTheme } = useAdminTheme()

const options = computed(() => THEMES.map((value) => ({ value, label: at(`themes.${value}`), swatch: THEME_SWATCH[value] })))
const selected = computed({ get: () => theme.value, set: setTheme })
</script>

<template>
  <UiDropdown v-model="selected" :options="options" :label="at('nav.theme')" compact />
</template>