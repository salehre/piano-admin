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
  <AuthCard :title="at('forbidden.title')" :hint="at('forbidden.text')">
    <div class="mt-6 text-center">
      <UiButton @click="logout">{{ at('nav.logout') }}</UiButton>
    </div>
  </AuthCard>
</template>