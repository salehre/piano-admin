<script setup lang="ts">
import type { StaffRole, StaffRow } from '~/repositories/system'
import { STAFF_ROLES } from '~/repositories/system'

const { at, num, rowId, dateTime } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { items, loading, error, busy, form, phoneError, load, add, setRole, remove } = useStaff()

useHead({ title: () => at('staff.title') })
onMounted(() => {
  if (isAdmin.value) void load()
})

const roleOptions = computed(() => STAFF_ROLES.map((r) => ({ value: r, label: at(`staff.roles.${r}`) })))

// عوض کردن نقش و برداشتن نقش تأیید می‌خواد (ادمین دادن دسترسی کامل می‌ده)
const roleTarget = ref<{ row: StaffRow; to: StaffRole } | null>(null)
const roleOpen = computed({
  get: () => roleTarget.value !== null,
  set: (open: boolean) => {
    if (!open) roleTarget.value = null
  },
})
const removeTarget = ref<StaffRow | null>(null)
const removeOpen = computed({
  get: () => removeTarget.value !== null,
  set: (open: boolean) => {
    if (!open) removeTarget.value = null
  },
})
const nameOf = (r: StaffRow) => r.displayName || r.phone
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <div>
      <h1 class="text-2xl font-bold text-stone-50">{{ at('staff.title') }}</h1>
      <p class="mt-1 text-sm text-stone-400">{{ at('staff.hint') }}</p>
    </div>

    <UiAlert v-if="!isAdmin" variant="warning">{{ at('admin.errors.forbidden') }}</UiAlert>

    <template v-else>
      <UiAlert v-if="error">
        <p>{{ error }}</p>
        <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
      </UiAlert>

      <UiCard v-else surface="panel" radius="1.25rem" class="overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full min-w-176 text-sm" :aria-busy="loading">
            <thead class="border-b border-stone-700/40 text-xs text-stone-400">
              <tr>
                <th scope="col" class="w-16 px-4 py-3 text-start font-medium">{{ at('common.id') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('staff.columns.user') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('staff.columns.role') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('staff.columns.lastSeen') }}</th>
                <th scope="col" class="px-4 py-3 text-start font-medium">{{ at('staff.columns.actions') }}</th>
                <th scope="col" class="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              <template v-if="loading && !items.length">
                <tr v-for="i in 3" :key="i" class="border-b border-stone-700/20">
                  <td v-for="c in 6" :key="c" class="px-4 py-4"><div class="h-4 animate-pulse rounded bg-stone-800/60" /></td>
                </tr>
              </template>
              <tr v-for="row in items" :key="row.id" class="border-b border-stone-700/20 last:border-0">
                <td class="px-4 py-3 text-xs tabular-nums text-stone-400">{{ rowId(row.id) }}</td>
                <td class="px-4 py-3">
                  <NuxtLink :to="`/users/${row.id}`" class="font-medium text-stone-100 hover:underline">{{ nameOf(row) }}</NuxtLink>
                  <span v-if="row.isSelf" class="ms-2 text-xs text-stone-400">({{ at('staff.you') }})</span>
                  <span v-if="row.displayName" class="block text-xs text-stone-400"><bdi dir="ltr">{{ row.phone }}</bdi></span>
                </td>
                <td class="px-4 py-3">
                  <UiBadge :tone="row.status === 'admin' ? 'info' : 'neutral'">{{ at(`staff.roles.${row.status}`) }}</UiBadge>
                  <UiBadge v-if="row.blocked" tone="danger" class="ms-1.5">{{ at('users.blockedBadge') }}</UiBadge>
                </td>
                <td class="px-4 py-3 text-xs text-stone-300">{{ row.lastSeenAt ? dateTime(row.lastSeenAt) : '—' }}</td>
                <td class="px-4 py-3 tabular-nums text-stone-200">{{ num(row.actions30d) }}</td>
                <td class="px-4 py-3">
                  <div v-if="!row.isSelf" class="flex justify-end gap-2">
                    <UiButton size="sm" :disabled="busy" @click="roleTarget = { row, to: row.status === 'admin' ? 'support' : 'admin' }">
                      {{ row.status === 'admin' ? at('staff.makeSupport') : at('staff.makeAdmin') }}
                    </UiButton>
                    <UiButton size="sm" variant="danger" :disabled="busy" @click="removeTarget = row">{{ at('staff.remove') }}</UiButton>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-if="!loading && !items.length" class="px-4 py-10 text-center text-sm text-stone-400">{{ at('staff.empty') }}</p>
      </UiCard>

      <form class="space-y-4" novalidate @submit.prevent="add">
        <UiCard surface="panel" radius="1.25rem" class="space-y-4 p-5 sm:p-6">
          <div>
            <h2 class="text-lg font-semibold text-stone-50">{{ at('staff.addTitle') }}</h2>
            <p class="mt-1 text-sm text-stone-400">{{ at('staff.addHint') }}</p>
          </div>
          <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
            <UiTextField v-model="form.phone" :label="at('staff.phone')" inputmode="tel" ltr autocomplete="off" :error="phoneError" />
            <div>
              <p class="mb-1.5 text-sm font-medium">{{ at('staff.role') }}</p>
              <UiDropdown v-model="form.status" :options="roleOptions" :label="at('staff.role')" />
            </div>
          </div>
          <p class="text-xs text-stone-400">{{ at(`staff.roleHints.${form.status}`) }}</p>
          <div>
            <UiButton type="submit" variant="primary" :disabled="busy">{{ at('staff.add') }}</UiButton>
          </div>
        </UiCard>
      </form>
    </template>

    <UiConfirmDialog
      v-model:open="roleOpen"
      :title="at('staff.roleConfirmTitle')"
      :message="roleTarget ? at(`staff.roleConfirm.${roleTarget.to}`, { name: nameOf(roleTarget.row) }) : ''"
      :cancel-label="at('common.cancel')"
      :confirm-label="at('staff.confirm')"
      @confirm="roleTarget && setRole(roleTarget.row.phone, roleTarget.to)"
    />
    <UiConfirmDialog
      v-model:open="removeOpen"
      :title="at('staff.removeConfirmTitle')"
      :message="at('staff.removeConfirm', { name: removeTarget ? nameOf(removeTarget) : '' })"
      :cancel-label="at('common.cancel')"
      :confirm-label="at('staff.remove')"
      @confirm="removeTarget && remove(removeTarget)"
    />
  </div>
</template>
