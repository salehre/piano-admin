<script setup lang="ts">
// چک‌باکس سفارشی با لیبل و توضیح؛ input واقعی برای دسترسی‌پذیری (کیبورد و screen reader) نگه داشته شده و فقط ظاهرش عوض شده
defineProps<{
  label: string
  /** توضیح کوتاه زیر لیبل */
  description?: string
  disabled?: boolean
}>()

const model = defineModel<boolean>({ required: true })
const id = useId()
</script>

<template>
  <label :for="id" class="flex items-start gap-3 text-sm" :class="disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'">
    <span class="relative mt-0.5 grid size-5 shrink-0 place-items-center">
      <input :id="id" v-model="model" type="checkbox" :disabled="disabled" class="peer absolute inset-0 m-0 size-full cursor-[inherit] appearance-none rounded-md border border-stone-600 bg-stone-900 transition-colors checked:border-key-active checked:bg-key-active hover:border-key-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-key-active" />
      <svg viewBox="0 0 24 24" class="pointer-events-none relative size-3.5 scale-50 text-stone-950 opacity-0 transition peer-checked:scale-100 peer-checked:opacity-100" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      </svg>
    </span>
    <span>
      <span class="font-medium">{{ label }}</span>
      <span v-if="description" class="block text-xs text-stone-400">{{ description }}</span>
    </span>
  </label>
</template>
