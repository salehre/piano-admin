<script setup lang="ts">
import { Toaster } from 'vue-sonner'
import 'vue-sonner/style.css'

// محل نمایش اعلان‌ها (یک بار توی app.vue). جهت از زبان پنل می‌آد؛ رنگ‌ها از متغیرهای تم (پایین همین فایل).
const { dir } = useAdminLocale()
</script>

<template>
  <Toaster position="bottom-center" :dir="dir" theme="dark" close-button :duration="4000" />
</template>

<!-- عمداً بدون scoped: خود Toaster خارج از این کامپوننت رندر می‌شه.
     رنگ‌ها از پالت تم پنل (stone) گرفته می‌شن، پس با عوض‌شدن تم (قهوه‌ای، سرمه‌ای، شرابی، روشن) خودکار عوض می‌شن. -->
<style>
[data-sonner-toaster][data-sonner-toaster] {
  --normal-bg: var(--color-stone-900, #24140e) !important;
  --normal-text: var(--color-stone-50, #faf5ee) !important;
  --normal-border: var(--color-stone-700, #7a5238) !important;
  --border-radius: 0.75rem;
  font-family: inherit;
}

[data-sonner-toast][data-styled='true'] {
  box-shadow: 0 16px 32px -12px rgb(0 0 0 / 0.55);
}

[data-sonner-toast][data-type='success'] {
  --normal-border: color-mix(in srgb, #34d399 60%, var(--color-stone-700, #7a5238)) !important;
}

[data-sonner-toast][data-type='error'] {
  --normal-border: color-mix(in srgb, #f87171 70%, var(--color-stone-700, #7a5238)) !important;
}
</style>