<script setup lang="ts">
const { at, errorText } = useAdminT()
const auth = useAdminAuth()
const route = useRoute()

const phone = ref('')
const password = ref('')
const error = ref('')
const submitting = ref(false)

// فقط مسیر داخلی (شروع با تک‌اسلش) قبول می‌شه، تا redirect به سایت بیرونی ممکن نباشه
function target(): string {
  const r = route.query.redirect
  return typeof r === 'string' && r.startsWith('/') && !r.startsWith('//') ? r : '/'
}

async function submit() {
  if (submitting.value) return
  error.value = ''
  if (!phone.value.trim()) {
    error.value = at('auth.validation.phoneRequired')
    return
  }
  if (!password.value) {
    error.value = at('auth.validation.passwordRequired')
    return
  }

  submitting.value = true
  const res = await auth.login(phone.value.trim(), password.value)
  submitting.value = false

  if (!res.ok) {
    error.value = errorText(res.res)
    return
  }
  await navigateTo(auth.isStaff.value ? target() : '/forbidden')
}
</script>

<template>
  <div>
    <UiAlert v-if="auth.loadError.value && !error" variant="warning" class="mt-4">
      {{ at('errors.network') }}
    </UiAlert>

    <form class="mt-7 space-y-5" novalidate @submit.prevent="submit">
      <UiTextField
        v-model="phone"
        :label="at('login.phone')"
        type="tel"
        inputmode="tel"
        autocomplete="username"
        ltr
        :placeholder="at('login.phonePlaceholder')"
      />
      <UiTextField
        v-model="password"
        :label="at('login.password')"
        type="password"
        autocomplete="current-password"
        ltr
        revealable
        :show-password-label="at('login.showPassword')"
        :hide-password-label="at('login.hidePassword')"
      />

      <p v-if="error" class="text-sm text-red-400" role="alert">{{ error }}</p>

      <UiButton variant="primary" size="lg" type="submit" block :disabled="submitting">
        {{ submitting ? at('login.submitting') : at('login.submit') }}
      </UiButton>
    </form>
  </div>
</template>