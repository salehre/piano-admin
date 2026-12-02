<script setup lang="ts">
// ناحیه‌ی متنی چندخطی با لیبل، راهنما و پیام خطا (هم‌ظاهر UiTextField)
defineProps<{
  label: string
  rows?: number
  placeholder?: string
  hint?: string
  error?: string
  /** جهت متن (rtl | ltr)؛ برای نوشتن متن زبان‌های مختلف */
  dir?: 'rtl' | 'ltr'
}>()

const model = defineModel<string>({ required: true })
const id = useId()
</script>

<template>
  <div>
    <label :for="id" class="mb-1.5 block text-sm font-medium">{{ label }}</label>
    <textarea
      :id="id"
      v-model="model"
      :rows="rows ?? 6"
      :placeholder="placeholder"
      :dir="dir"
      :aria-invalid="!!error"
      :aria-describedby="hint ? `${id}-hint` : undefined"
      class="w-full rounded-md border bg-stone-900 px-3 py-2 text-start text-sm leading-7 placeholder:text-stone-500 focus:ring-2 focus:outline-none"
      :class="error ? 'border-red-400 focus:ring-red-400/40' : 'border-stone-700 focus:border-key-active focus:ring-key-active/40'"
    />
    <p v-if="hint" :id="`${id}-hint`" class="mt-1 text-xs text-stone-400">{{ hint }}</p>
    <p v-if="error" class="mt-1 text-sm text-red-400" role="alert">{{ error }}</p>
  </div>
</template>