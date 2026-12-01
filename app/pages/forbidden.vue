<script setup lang="ts">
definePageMeta({ layout: 'blank' })

const { at } = useAdminT()
const auth = useAdminAuth()
useHead({ title: () => at('forbidden.title') })
const logoutConfirmOpen = ref(false)

async function logout() {
  await auth.logout()
  await navigateTo('/login')
}
</script>

<template>
  <AuthCard :title="at('forbidden.title')" :hint="at('forbidden.text')">
    <div class="mt-6 text-center">
      <UiButton @click="logoutConfirmOpen = true">{{ at('nav.logout') }}</UiButton>
    </div>
  </AuthCard>
  <UiConfirmDialog
    v-model:open="logoutConfirmOpen"
    :title="at('logout.confirmTitle')"
    :message="at('logout.confirmMessage')"
    :cancel-label="at('common.cancel')"
    :confirm-label="at('nav.logout')"
    @confirm="logout"
  />
</template>