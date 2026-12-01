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
  <div class="w-full max-w-sm rounded-2xl bg-stone-900/60 p-6 text-center shadow-xl shadow-black/10">
    <h1 class="text-xl font-bold text-stone-50">{{ at('forbidden.title') }}</h1>
    <p class="mt-2 text-sm text-stone-400">{{ at('forbidden.text') }}</p>
    <button type="button" class="mt-5 rounded-xl border border-stone-700 px-4 py-2 text-sm text-stone-200 hover:bg-stone-900" @click="logout">
      {{ at('nav.logout') }}
    </button>
    <LangSwitch class="mt-5 justify-center" />
  </div>
</template>
