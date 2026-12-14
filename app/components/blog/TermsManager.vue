<script setup lang="ts">
import { BLOG_LOCALES } from '~/repositories/blog'
import type { BlogTermKind, BlogTermRow } from '~/repositories/blogTerms'
import { termLabel } from '~/repositories/blogTerms'

// مدیریت دسته‌بندی‌ها (kind = category) یا برچسب‌های (kind = tag) بلاگ: فهرست + فرم ساخت/ویرایش
const props = defineProps<{ kind: BlogTermKind }>()

const { at, num, lang } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { items, limits, loading, error, busy, editingId, form, errors, load, startNew, edit, save, remove } = useBlogTermsManager(props.kind)

useHead({ title: () => at(`blogTerms.${props.kind}.title`) })
onMounted(() => {
  if (!isAdmin.value) return
  void load().then(startNew)
})

const deleteTarget = ref<BlogTermRow | null>(null)
const deleteOpen = computed({
  get: () => deleteTarget.value !== null,
  set: (open: boolean) => {
    if (!open) deleteTarget.value = null
  },
})
const isEditing = computed(() => editingId.value !== null)
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at(`blogTerms.${kind}.title`) }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at(`blogTerms.${kind}.hint`) }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <template v-else>
      <UiCard surface="panel" radius="1.25rem" class="overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full min-w-144 text-sm" :aria-busy="loading">
            <thead class="border-b border-stone-700/40 text-xs text-stone-400">
              <tr>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('blogTerms.columns.name') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('blogTerms.columns.slug') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('blogTerms.columns.posts') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('blogTerms.columns.order') }}</th>
                <th scope="col" class="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              <template v-if="loading && !items.length">
                <tr v-for="i in 4" :key="i" class="border-b border-stone-700/20">
                  <td v-for="c in 5" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
                </tr>
              </template>
              <tr v-for="row in items" :key="row.id" class="border-b border-stone-700/20 last:border-0" :class="editingId === row.id ? 'bg-stone-800/30' : undefined">
                <td class="px-4 py-3 font-medium text-stone-100">{{ termLabel(row.names, lang, row.slug) }}</td>
                <td class="px-4 py-3 text-xs text-stone-400"><bdi dir="ltr">{{ row.slug }}</bdi></td>
                <td class="px-4 py-3 tabular-nums text-stone-200">{{ num(row.postCount) }}</td>
                <td class="px-4 py-3 tabular-nums text-stone-300">{{ num(row.sortOrder) }}</td>
                <td class="px-4 py-3">
                  <div class="flex justify-end gap-2">
                    <UiButton size="sm" :disabled="busy" @click="edit(row)">{{ at('blogTerms.edit') }}</UiButton>
                    <UiButton size="sm" variant="danger" :disabled="busy" @click="deleteTarget = row">{{ at('common.delete') }}</UiButton>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at(`blogTerms.${kind}.empty`) }}</p>
      </UiCard>

      <form class="space-y-4" novalidate @submit.prevent="save">
        <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 class="text-lg font-semibold text-stone-50">{{ isEditing ? at('blogTerms.editTitle') : at('blogTerms.newTitle') }}</h2>
            <UiButton v-if="isEditing" size="sm" @click="startNew">{{ at('blogTerms.cancelEdit') }}</UiButton>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <UiTextField v-model="form.slug" :label="at('blogTerms.slug')" ltr autocomplete="off" :error="errors.slug" />
              <p class="mt-1 text-xs text-stone-400">{{ at('blogTerms.slugHint', { max: num(limits.slug) }) }}</p>
              <p v-if="isEditing && kind === 'category'" class="mt-1 text-xs text-stone-400">{{ at('blogTerms.slugMoveHint') }}</p>
            </div>
            <div>
              <UiTextField v-model="form.sortOrder" :label="at('blogTerms.order')" inputmode="numeric" ltr autocomplete="off" :error="errors.order" />
              <p class="mt-1 text-xs text-stone-400">{{ at('blogTerms.orderHint') }}</p>
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <UiTextField v-for="l in BLOG_LOCALES" :key="l.code" v-model="form.names[l.code]" :label="at('blogTerms.nameIn', { language: l.name })" :ltr="l.dir === 'ltr'" :lang="l.code" autocomplete="off" />
          </div>
          <p class="text-xs text-stone-400">{{ at('blogTerms.namesHint') }}</p>
          <p v-if="errors.names" class="text-sm text-red-400" role="alert">{{ errors.names }}</p>

          <div>
            <UiButton type="submit" variant="primary" :disabled="busy">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
          </div>
        </UiCard>
      </form>
    </template>

    <UiConfirmDialog
      v-model:open="deleteOpen"
      :title="at('blogTerms.deleteTitle')"
      :message="at(`blogTerms.${kind}.deleteMessage`, { name: deleteTarget ? termLabel(deleteTarget.names, lang, deleteTarget.slug) : '' })"
      :cancel-label="at('common.cancel')"
      :confirm-label="at('common.delete')"
      @confirm="deleteTarget && remove(deleteTarget)"
    />
  </div>
</template>
