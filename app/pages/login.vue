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
    <div class="mb-4 flex justify-end">
      <LangSwitch />
    </div>

    <div class="rounded-2xl border border-stone-800 bg-stone-900/60 p-6">
      <h1 class="text-xl font-bold text-stone-50">{{ at('login.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('login.subtitle') }}</p>

      <p v-if="auth.loadError.value && !error" class="mt-4 rounded-xl border border-amber-900/60 bg-amber-950/30 p-3 text-sm text-amber-200" role="alert">
        {{ at('errors.network') }}
      </p>

      <form class="mt-5 space-y-4" novalidate @submit.prevent="submit">
        <div>
          <label for="phone" class="mb-1 block text-sm text-stone-300">{{ at('login.phone') }}</label>
          <input
            id="phone"
            v-model="phone"
            type="tel"
            inputmode="tel"
            autocomplete="username"
            dir="ltr"
            :placeholder="at('login.phonePlaceholder')"
            class="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2.5 text-start text-stone-50 outline-none placeholder:text-stone-600 focus:border-primary-400"
          />
        </div>
        <div>
          <label for="password" class="mb-1 block text-sm text-stone-300">{{ at('login.password') }}</label>
          <input
            id="password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            dir="ltr"
            class="w-full rounded-xl border border-stone-700 bg-stone-950 px-3 py-2.5 text-start text-stone-50 outline-none focus:border-primary-400"
          />
        </div>

        <p v-if="error" class="text-sm text-red-300" role="alert">{{ error }}</p>

        <button
          type="submit"
          class="w-full rounded-xl bg-primary-500 px-4 py-2.5 font-medium text-white hover:bg-primary-400 disabled:opacity-60"
          :disabled="submitting"
        >
          {{ submitting ? at('login.submitting') : at('login.submit') }}
        </button>
      </form>
    </div>
  </div>
</template>
