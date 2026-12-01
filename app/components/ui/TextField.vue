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
}>()

const model = defineModel<string>({ required: true })
const id = useId()
</script>

<template>
  <div>
    <label :for="id" class="mb-1.5 block text-sm font-medium">{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      :type="type ?? 'text'"
      :autocomplete="autocomplete"
      :inputmode="inputmode"
      :placeholder="placeholder"
      :dir="ltr ? 'ltr' : undefined"
      :aria-invalid="!!error"
      class="w-full rounded-md border bg-stone-900 px-3 py-2 text-start text-sm placeholder:text-stone-500 focus:ring-2 focus:outline-none"
      :class="error ? 'border-red-400 focus:ring-red-400/40' : 'border-stone-700 focus:border-key-active focus:ring-key-active/40'"
    />
    <p v-if="error" class="mt-1 text-sm text-red-400" role="alert">{{ error }}</p>
  </div>
</template>