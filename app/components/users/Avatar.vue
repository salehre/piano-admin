<script setup lang="ts">
import { useUsersRepository } from '~/repositories/users'

// عکس پروفایل کاربر. فایل پشت نشست ادمینه، پس با fetch گرفته و به‌صورت Blob نشون داده می‌شه.
// بدون عکس (یا اگه نیومد) حرف اول اسم نشون داده می‌شه. version که عوض بشه عکس دوباره گرفته می‌شه.
const props = withDefaults(
  defineProps<{
    userId: number | string
    name: string
    hasAvatar: boolean
    version?: string | null
    /** کلاس‌های اندازه‌ی دایره (مثل size-14) */
    sizeClass?: string
    /** کلاس اندازه‌ی حرف اول */
    textClass?: string
  }>(),
  { version: null, sizeClass: 'size-14', textClass: 'text-xl' },
)

// کش عکس‌ها تا با رفت‌وبرگشت بین صفحه‌ها و فهرست‌ها دوباره دانلود نشن (کلید = کاربر + نسخه)
const CACHE_MAX = 100
const cache = useState<Map<string, string>>('admin:avatar-cache', () => new Map())

const repo = useUsersRepository()
const url = ref('')
const failed = ref(false)
let token = 0

async function fetchImage() {
  const mine = ++token
  url.value = ''
  failed.value = false
  if (!props.hasAvatar) return
  const key = `${props.userId}:${props.version ?? ''}`
  const hit = cache.value.get(key)
  if (hit) {
    url.value = hit
    return
  }
  const blob = await repo.avatarBlob(props.userId)
  if (mine !== token) return
  if (!blob || blob.size === 0) {
    failed.value = true
    return
  }
  const objectUrl = URL.createObjectURL(blob)
  cache.value.set(key, objectUrl)
  if (cache.value.size > CACHE_MAX) {
    const oldest = cache.value.keys().next().value as string
    URL.revokeObjectURL(cache.value.get(oldest) as string)
    cache.value.delete(oldest)
  }
  url.value = objectUrl
}

onMounted(fetchImage)
watch(() => [props.userId, props.hasAvatar, props.version], fetchImage)

const initial = computed(() => props.name.trim().charAt(0))
</script>

<template>
  <span class="grid shrink-0 place-items-center overflow-hidden rounded-full bg-stone-800/70 font-semibold text-key-active" :class="[sizeClass, textClass]">
    <img v-if="url" :src="url" :alt="name" class="size-full object-cover" />
    <span v-else-if="hasAvatar && !failed" class="size-full animate-pulse bg-stone-700/40" aria-hidden="true" />
    <span v-else aria-hidden="true">{{ initial }}</span>
  </span>
</template>
