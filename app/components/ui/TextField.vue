<script setup lang="ts">
// فیلد متنی با لیبل و پیام خطا
defineProps<{
  label: string
  type?: string
  autocomplete?: string
  inputmode?: 'text' | 'numeric' | 'tel' | 'email'
  placeholder?: string
  error?: string
  /** برای شماره و رمز: متن همیشه چپ‌به‌راست */
  ltr?: boolean
  revealable?: boolean
  showPasswordLabel?: string
  hidePasswordLabel?: string
}>()

const model = defineModel<string>({ required: true })
const id = useId()
const passwordVisible = ref(false)
</script>

<template>
  <div>
    <label :for="id" class="mb-1.5 block text-sm font-medium">{{ label }}</label>
    <div class="relative" :dir="ltr ? 'ltr' : undefined">
      <input
        :id="id"
        v-model="model"
        :type="revealable && passwordVisible ? 'text' : type ?? 'text'"
        :autocomplete="autocomplete"
        :inputmode="inputmode"
        :placeholder="placeholder"
        :dir="ltr ? 'ltr' : undefined"
        :aria-invalid="!!error"
        class="w-full rounded-md border bg-stone-900 px-3 py-2 text-start text-sm placeholder:text-stone-500 focus:ring-2 focus:outline-none"
        :class="[
          error ? 'border-red-400 focus:ring-red-400/40' : 'border-stone-700 focus:border-key-active focus:ring-key-active/40',
          revealable && 'pe-10',
        ]"
      />
      <button
        v-if="revealable"
        type="button"
        class="absolute inset-e-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-stone-400 transition-colors hover:bg-key-active/15 hover:text-key-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-key-active"
        :aria-label="passwordVisible ? hidePasswordLabel : showPasswordLabel"
        :aria-pressed="passwordVisible"
        @click="passwordVisible = !passwordVisible"
      >
        <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <template v-if="passwordVisible">
            <path d="m3 3 18 18" />
            <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
            <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5.5 0 9 7 9 7a15.7 15.7 0 0 1-3.1 3.9" />
            <path d="M6.2 6.2C3.9 7.8 3 12 3 12s3.5 7 9 7a9.8 9.8 0 0 0 3-.5" />
          </template>
          <template v-else>
            <path d="M2.1 12s3.5-7 9.9-7 9.9 7 9.9 7-3.5 7-9.9 7-9.9-7-9.9-7Z" />
            <circle cx="12" cy="12" r="3" />
          </template>
        </svg>
      </button>
    </div>
    <p v-if="error" class="mt-1 text-sm text-red-400" role="alert">{{ error }}</p>
  </div>
</template>