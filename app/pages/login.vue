<script setup lang="ts">
definePageMeta({ layout: 'blank' })

const { at, errorText } = useAdminT()
const auth = useAdminAuth()
const route = useRoute()

useHead({ title: () => at('login.title') })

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
  <div class="w-full max-w-sm">
    <div class="mb-4 flex justify-end gap-2">
      <ThemeSwitch />
      <LangSwitch />
    </div>

    <section class="glass-card border border-stone-700/50 bg-stone-950/60 p-6 shadow-2xl shadow-black/40 sm:p-8">
      <header class="text-center">
        <BrandMark class="mx-auto size-10 text-key-active" />
        <h1 class="mt-4 text-2xl font-semibold text-key-active">{{ at('login.title') }}</h1>
        <p class="mt-1.5 text-sm text-stone-400">{{ at('login.subtitle') }}</p>
      </header>

      <p v-if="auth.loadError.value && !error" class="mt-4 rounded-xl bg-amber-950/30 p-3 text-sm text-amber-200" role="alert">
        {{ at('errors.network') }}
      </p>

      <form class="mt-7 space-y-5" novalidate @submit.prevent="submit">
        <div>
          <label for="phone" class="mb-1.5 block text-sm font-medium">{{ at('login.phone') }}</label>
          <input
            id="phone"
            v-model="phone"
            type="tel"
            inputmode="tel"
            autocomplete="username"
            dir="ltr"
            :placeholder="at('login.phonePlaceholder')"
            class="w-full rounded-md border border-stone-700 bg-stone-900 px-3 py-2 text-start text-sm placeholder:text-stone-500 focus:border-key-active focus:ring-2 focus:ring-key-active/40 focus:outline-none"
          />
        </div>
        <div>
          <label for="password" class="mb-1.5 block text-sm font-medium">{{ at('login.password') }}</label>
          <input
            id="password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            dir="ltr"
            class="w-full rounded-md border border-stone-700 bg-stone-900 px-3 py-2 text-start text-sm placeholder:text-stone-500 focus:border-key-active focus:ring-2 focus:ring-key-active/40 focus:outline-none"
          />
        </div>

        <p v-if="error" class="text-sm text-red-400" role="alert">{{ error }}</p>

        <button
          type="submit"
          class="w-full rounded-lg bg-key-active px-5 py-3 font-medium text-stone-950 transition-opacity hover:opacity-90 disabled:opacity-60"
          :disabled="submitting"
        >
          {{ submitting ? at('login.submitting') : at('login.submit') }}
        </button>
      </form>
    </section>
  </div>
</template>