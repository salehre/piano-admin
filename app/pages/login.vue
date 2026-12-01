<script setup lang="ts">
definePageMeta({ layout: 'blank' })

const { at } = useAdminT()
useHead({ title: () => at('login.title') })
</script>

<template>
  <AuthCard :title="at('login.title')" :hint="at('login.subtitle')">
    <AuthLoginForm />
  </AuthCard>
</template>