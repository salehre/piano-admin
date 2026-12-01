<script setup lang="ts">
defineProps<{
  title: string
  message: string
  cancelLabel: string
  confirmLabel: string
}>()

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ confirm: [] }>()
const dialog = ref<HTMLDialogElement | null>(null)

watch(open, (isOpen) => {
  const element = dialog.value
  if (!element) return
  if (isOpen && !element.open) element.showModal()
  else if (!isOpen && element.open) element.close()
})

onMounted(() => {
  if (open.value) dialog.value?.showModal()
})

function cancel(event?: Event) {
  event?.preventDefault()
  open.value = false
}

function confirm() {
  open.value = false
  emit('confirm')
}
</script>

<template>
  <dialog
    ref="dialog"
    class="logout-confirm-dialog"
    aria-labelledby="logout-confirm-title"
    aria-describedby="logout-confirm-message"
    @cancel="cancel"
    @close="cancel"
    @click.self="cancel"
  >
    <UiCard surface="panel" radius="1.5rem" class="p-6 shadow-2xl shadow-black/40 sm:p-7">
      <h2 id="logout-confirm-title" class="text-lg font-semibold text-stone-50">{{ title }}</h2>
      <p id="logout-confirm-message" class="mt-2 text-sm leading-6 text-stone-300">{{ message }}</p>
      <div class="mt-6 flex justify-end gap-3">
        <UiButton autofocus @click="cancel()">{{ cancelLabel }}</UiButton>
        <UiButton variant="danger" @click="confirm">{{ confirmLabel }}</UiButton>
      </div>
    </UiCard>
  </dialog>
</template>
