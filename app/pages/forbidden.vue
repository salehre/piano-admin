<script setup lang="ts">
definePageMeta({ layout: 'blank' })

const { at } = useAdminT()
const auth = useAdminAuth()
useHead({ title: () => at('forbidden.title') })

async function logout() {
  await auth.logout()
  await navigateTo('/login')
}
</script>

<template>
  <div class="w-full max-w-sm">
    <div class="mb-4 flex justify-end gap-2">
      <ThemeSwitch />
      <LangSwitch />
    </div>

    <section class="glass-card border border-stone-700/50 bg-stone-950/60 p-6 text-center shadow-2xl shadow-black/40 sm:p-8">
      <BrandMark class="mx-auto size-10 text-key-active" />
      <h1 class="mt-4 text-2xl font-semibold text-key-active">{{ at('forbidden.title') }}</h1>
      <p class="mt-1.5 text-sm text-stone-400">{{ at('forbidden.text') }}</p>
      <button type="button" class="mt-6 rounded-lg border border-stone-700 px-5 py-2.5 text-sm font-medium transition-colors hover:bg-stone-800/60" @click="logout">
        {{ at('nav.logout') }}
      </button>
    </section>
  </div>
</template>