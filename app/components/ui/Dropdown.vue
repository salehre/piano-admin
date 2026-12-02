<script setup lang="ts" generic="T extends string">
// دراپ‌داون سفارشی (جایگزین select)؛ با کیبورد هم کار می‌کنه: ↑ ↓ Home End Enter Escape
//   <UiDropdown v-model="x" :options="[{ value: 'a', label: 'A', swatch: 'red' }]" label="عنوان برای صفحه‌خوان" />
// swatch اختیاریه: یه رنگ/گرادیانت CSS که به‌صورت دایره‌ی کوچک کنار متن نشون داده می‌شه.
interface Option {
  value: T
  label: string
  swatch?: string
}

const props = defineProps<{
  options: readonly Option[]
  /** برچسب دسترسی‌پذیری */
  label: string
  /** توی موبایل فقط دایره‌ی رنگ نشون داده بشه (برای وقتی جا کمه) */
  compact?: boolean
}>()

const model = defineModel<T>({ required: true })

const id = useId()
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const list = ref<HTMLElement | null>(null)
const open = ref(false)
const active = ref(0)
const menuPosition = ref({ top: '0px', left: '0px' })

const selectedIndex = computed(() => Math.max(0, props.options.findIndex((o) => o.value === model.value)))
const current = computed(() => props.options[selectedIndex.value])

function updatePosition() {
  if (!open.value || !trigger.value || !list.value) return

  const triggerRect = trigger.value.getBoundingClientRect()
  const listRect = list.value.getBoundingClientRect()
  const viewportGap = 8
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const isRtl = document.documentElement.dir === 'rtl'

  let left = isRtl ? triggerRect.left : triggerRect.right - listRect.width
  left = Math.max(viewportGap, Math.min(left, viewportWidth - listRect.width - viewportGap))

  let top = triggerRect.bottom + 8
  if (top + listRect.height > viewportHeight - viewportGap) {
    top = triggerRect.top - listRect.height - 8
  }
  top = Math.max(viewportGap, top)

  menuPosition.value = { top: `${top}px`, left: `${left}px` }
}

async function show() {
  active.value = selectedIndex.value
  open.value = true
  await nextTick()
  updatePosition()
  list.value?.focus()
}
function close(returnFocus = true) {
  open.value = false
  if (returnFocus) trigger.value?.focus()
}
function pick(option: Option) {
  model.value = option.value
  close()
}

function onTriggerKey(e: KeyboardEvent) {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    show()
  }
}

function onListKey(e: KeyboardEvent) {
  const last = props.options.length - 1
  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault()
      active.value = active.value >= last ? 0 : active.value + 1
      break
    case 'ArrowUp':
      e.preventDefault()
      active.value = active.value <= 0 ? last : active.value - 1
      break
    case 'Home':
      e.preventDefault()
      active.value = 0
      break
    case 'End':
      e.preventDefault()
      active.value = last
      break
    case 'Enter':
    case ' ':
      e.preventDefault()
      pick(props.options[active.value]!)
      break
    case 'Escape':
      e.preventDefault()
      close()
      break
    case 'Tab':
      close(false)
      break
  }
}

function onDocClick(e: MouseEvent) {
  if (open.value && !root.value?.contains(e.target as Node)) close(false)
}
onMounted(() => document.addEventListener('click', onDocClick))
onMounted(() => {
  window.addEventListener('resize', updatePosition)
  window.addEventListener('scroll', updatePosition, true)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  window.removeEventListener('resize', updatePosition)
  window.removeEventListener('scroll', updatePosition, true)
})
</script>

<template>
  <div ref="root" class="relative">
    <button
      ref="trigger"
      type="button"
      class="flex items-center gap-2 rounded-xl border border-stone-700/60 bg-stone-950/40 px-3 py-2 text-sm text-stone-200 outline-none transition hover:bg-stone-800/60 focus-visible:ring-2 focus-visible:ring-key-active/60"
      :aria-label="label"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="`${id}-list`"
      @click="open ? close(false) : show()"
      @keydown="onTriggerKey"
    >
      <span v-if="current?.swatch" class="size-4 shrink-0 rounded-full ring-1 ring-stone-500/50" :style="{ background: current.swatch }" aria-hidden="true" />
      <span :class="compact && 'max-sm:hidden'">{{ current?.label }}</span>
      <svg class="size-4 shrink-0 text-stone-400 transition-transform" :class="open && 'rotate-180'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m7 10 5 5 5-5" />
      </svg>
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        :id="`${id}-list`"
        ref="list"
        role="listbox"
        tabindex="-1"
        :aria-label="label"
        :aria-activedescendant="`${id}-${active}`"
        class="fixed z-9999 w-max min-w-40 rounded-2xl border border-stone-700/50 bg-stone-950 p-1.5 shadow-2xl shadow-black/40 outline-none"
        :style="menuPosition"
        @keydown="onListKey"
      >
        <div
          v-for="(option, i) in options"
          :id="`${id}-${i}`"
          :key="option.value"
          role="option"
          :aria-selected="option.value === model"
          class="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors"
          :class="
            option.value === model
              ? 'bg-stone-800/70 text-key-active'
              : i === active
                ? 'bg-stone-800/50 text-stone-50'
                : 'text-stone-300'
          "
          @click="pick(option)"
          @mousemove="active = i"
        >
          <span v-if="option.swatch" class="size-4 shrink-0 rounded-full ring-1 ring-stone-500/50" :style="{ background: option.swatch }" aria-hidden="true" />
          {{ option.label }}
          <svg v-if="option.value === model" class="ms-auto size-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true">
            <path d="m5 10.5 3.5 3.5L15 7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
      </div>
    </Teleport>
  </div>
</template>