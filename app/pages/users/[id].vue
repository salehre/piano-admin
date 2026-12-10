<script setup lang="ts">
import type { UserStatus } from '~/utils/adminAccess'

const route = useRoute()
const { at, num, dateTime } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { user, loading, error, notFound, form, busy, isSelf, load, save, grant, revoke, removeAvatar, remove } = useUserDetail(String(route.params.id))

useHead({ title: () => user.value?.displayName || user.value?.phone || at('users.title') })
onMounted(load)

const statusOptions = computed<{ value: UserStatus; label: string }[]>(() => [
  { value: 'user', label: at('status.user') },
  { value: 'support', label: at('status.support') },
  { value: 'admin', label: at('status.admin') },
])

const PRESET_DAYS = [30, 90, 365] as const
const customDays = ref('30')
const revokeOpen = ref(false)
const deleteOpen = ref(false)
const avatarOpen = ref(false)

const displayName = computed(() => user.value?.displayName || user.value?.phone || '')
const isPremium = computed(() => user.value?.subscription.plan === 'premium')
const sourceLabel = computed(() => (user.value?.subscription.source === 'trial' ? at('users.plan.trial') : at('users.plan.purchase')))
const dash = (v: string | number | null | undefined) => (v === null || v === undefined || v === '' ? '—' : String(v))
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-5">
    <NuxtLink to="/users" class="inline-flex items-center gap-2 text-sm text-stone-300 transition-colors hover:text-stone-50">
      <svg viewBox="0 0 24 24" class="size-4 rtl:rotate-180" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      {{ at('users.detail.back') }}
    </NuxtLink>

    <div v-if="loading" class="space-y-5" :aria-label="at('common.loading')" aria-busy="true">
      <div class="h-28 animate-pulse rounded-[20px] bg-stone-950/40" />
      <div class="grid gap-5 lg:grid-cols-2">
        <div class="h-72 animate-pulse rounded-[20px] bg-stone-950/40" />
        <div class="h-72 animate-pulse rounded-[20px] bg-stone-950/40" />
      </div>
    </div>

    <UiAlert v-else-if="notFound" variant="warning">{{ at('admin.errors.userNotFound') }}</UiAlert>

    <UiAlert v-else-if="error">
      <p>{{ error }}</p>
      <UiButton variant="danger" size="sm" class="mt-3" @click="load">{{ at('common.retry') }}</UiButton>
    </UiAlert>

    <template v-else-if="user">
      <!-- سربرگ کاربر -->
      <UiCard surface="panel" radius="1.25rem" class="flex flex-wrap items-center gap-4 p-5 sm:p-6">
        <UsersAvatar :user-id="user.id" :name="displayName" :has-avatar="user.hasAvatar" :version="user.avatarVersion" size-class="size-14" />
        <div class="min-w-0 flex-1">
          <h1 class="truncate text-xl font-bold text-stone-50">{{ user.displayName || '—' }}</h1>
          <p class="mt-1 text-sm text-stone-300" dir="ltr">{{ user.phone }}</p>
          <div class="mt-2 flex flex-wrap items-center gap-2">
            <UsersStatusBadge :status="user.status" />
            <UiBadge :tone="user.phoneVerified ? 'success' : 'neutral'">
              {{ user.phoneVerified ? at('users.detail.phoneVerified') : at('users.detail.phoneUnverified') }}
            </UiBadge>
            <span class="text-xs text-stone-400">{{ at('users.detail.joined', { date: dateTime(user.createdAt) }) }}</span>
          </div>
        </div>
      </UiCard>

      <div class="grid items-start gap-5 lg:grid-cols-2">
        <!-- پروفایل -->
        <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
          <h2 class="text-lg font-semibold text-stone-50">{{ at('users.detail.profile.title') }}</h2>

          <form v-if="isAdmin" class="mt-4 space-y-4" novalidate @submit.prevent="save">
            <UiTextField v-model="form.displayName" :label="at('users.detail.profile.displayName')" autocomplete="off" />
            <UiTextField v-model="form.email" :label="at('users.detail.profile.email')" type="email" inputmode="email" ltr autocomplete="off" />
            <UiTextField v-model="form.country" :label="at('users.detail.profile.country')" autocomplete="off" />
            <div>
              <p class="mb-1.5 text-sm font-medium">{{ at('users.detail.profile.status') }}</p>
              <p v-if="isSelf" class="text-sm text-stone-300">
                {{ at(`status.${form.status}`) }}
                <span class="block text-xs text-stone-400">{{ at('users.detail.profile.ownStatusHint') }}</span>
              </p>
              <UiDropdown v-else v-model="form.status" :options="statusOptions" :label="at('users.detail.profile.status')" />
            </div>
            <UiButton type="submit" variant="primary" :disabled="busy">{{ busy ? at('common.saving') : at('common.save') }}</UiButton>
          </form>

          <dl v-else class="mt-4 space-y-3 text-sm">
            <div>
              <dt class="text-xs text-stone-400">{{ at('users.detail.profile.displayName') }}</dt>
              <dd class="mt-0.5 text-stone-100">{{ dash(user.displayName) }}</dd>
            </div>
            <div>
              <dt class="text-xs text-stone-400">{{ at('users.detail.profile.email') }}</dt>
              <dd class="mt-0.5 text-stone-100" dir="ltr">{{ dash(user.email) }}</dd>
            </div>
            <div>
              <dt class="text-xs text-stone-400">{{ at('users.detail.profile.country') }}</dt>
              <dd class="mt-0.5 text-stone-100">{{ dash(user.country) }}</dd>
            </div>
            <p class="pt-1 text-xs text-stone-400">{{ at('users.detail.profile.readOnly') }}</p>
          </dl>

          <dl class="mt-5 grid grid-cols-2 gap-3 border-t border-stone-700/30 pt-4 text-sm">
            <div>
              <dt class="text-xs text-stone-400">{{ at('users.detail.profile.nationalId') }}</dt>
              <dd class="mt-0.5 text-stone-100" dir="ltr">{{ isAdmin ? dash(user.nationalId) : at('users.detail.profile.adminOnly') }}</dd>
            </div>
            <div>
              <dt class="text-xs text-stone-400">{{ at('users.detail.profile.yearsPlaying') }}</dt>
              <dd class="mt-0.5 text-stone-100">{{ user.yearsPlaying === null ? '—' : num(user.yearsPlaying) }}</dd>
            </div>
            <div>
              <dt class="text-xs text-stone-400">{{ at('users.detail.recordings') }}</dt>
              <dd class="mt-0.5 text-stone-100">{{ num(user.recordings) }}</dd>
            </div>
            <div class="col-span-2">
              <dt class="text-xs text-stone-400">{{ at('users.detail.profile.address') }}</dt>
              <dd class="mt-0.5 whitespace-pre-line break-words text-stone-100">{{ isAdmin ? dash(user.address) : at('users.detail.profile.adminOnly') }}</dd>
            </div>
          </dl>
        </UiCard>

        <div class="space-y-5">
          <!-- عکس پروفایل -->
          <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
            <h2 class="text-lg font-semibold text-stone-50">{{ at('users.detail.avatar.title') }}</h2>
            <div class="mt-4 flex flex-wrap items-center gap-4">
              <UsersAvatar :user-id="user.id" :name="displayName" :has-avatar="user.hasAvatar" :version="user.avatarVersion" size-class="size-32" />
              <div class="min-w-0 flex-1 space-y-3">
                <p class="text-sm text-stone-300">{{ user.hasAvatar ? at('users.detail.avatar.has') : at('users.detail.avatar.none') }}</p>
                <UiButton v-if="isAdmin && user.hasAvatar" variant="danger" size="sm" :disabled="busy" @click="avatarOpen = true">{{ at('users.detail.avatar.remove') }}</UiButton>
              </div>
            </div>
          </UiCard>

          <!-- اشتراک -->
          <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
            <h2 class="text-lg font-semibold text-stone-50">{{ at('users.detail.subscription.title') }}</h2>

            <div class="mt-4 space-y-2 text-sm">
              <UsersPlanBadge :subscription="user.subscription" />
              <p v-if="isPremium" class="text-stone-300">{{ at('users.detail.subscription.source', { source: sourceLabel }) }}</p>
              <p class="text-xs text-stone-400">{{ user.subscription.trialUsed ? at('users.detail.subscription.trialUsed') : at('users.detail.subscription.trialNotUsed') }}</p>
            </div>

            <div v-if="isAdmin" class="mt-5 space-y-4 border-t border-stone-700/30 pt-4">
              <div>
                <p class="mb-2 text-sm font-medium">{{ at('users.detail.subscription.quickAdd') }}</p>
                <div class="flex flex-wrap gap-2">
                  <UiButton v-for="days in PRESET_DAYS" :key="days" size="sm" :disabled="busy" @click="grant(days)">
                    {{ at('users.detail.subscription.preset', { days: num(days) }) }}
                  </UiButton>
                </div>
              </div>
              <form class="flex items-end gap-3" novalidate @submit.prevent="grant(Number(customDays))">
                <div class="min-w-0 flex-1">
                  <UiTextField v-model="customDays" :label="at('users.detail.subscription.daysLabel')" inputmode="numeric" ltr autocomplete="off" />
                </div>
                <UiButton type="submit" :disabled="busy">{{ at('users.detail.subscription.add') }}</UiButton>
              </form>
              <UiButton v-if="isPremium" variant="danger" :disabled="busy" @click="revokeOpen = true">{{ at('users.detail.subscription.revoke') }}</UiButton>
            </div>
          </UiCard>

          <!-- حذف حساب -->
          <UiCard v-if="isAdmin" surface="panel" radius="1.25rem" class="p-5 sm:p-6">
            <h2 class="text-lg font-semibold text-stone-50">{{ at('users.detail.danger.title') }}</h2>
            <p class="mt-2 text-sm leading-6 text-stone-300">{{ at('users.detail.danger.text') }}</p>
            <p v-if="user.status === 'admin'" class="mt-3 text-sm text-amber-500">{{ at('users.detail.danger.adminBlocked') }}</p>
            <UiButton v-else variant="danger" class="mt-4" :disabled="busy" @click="deleteOpen = true">{{ at('users.detail.danger.button') }}</UiButton>
          </UiCard>
        </div>
      </div>

      <UiConfirmDialog
        v-model:open="revokeOpen"
        :title="at('users.detail.subscription.revokeTitle')"
        :message="at('users.detail.subscription.revokeMessage')"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('users.detail.subscription.revoke')"
        @confirm="revoke"
      />
      <UiConfirmDialog
        v-model:open="avatarOpen"
        :title="at('users.detail.avatar.removeTitle')"
        :message="at('users.detail.avatar.removeMessage')"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('users.detail.avatar.remove')"
        @confirm="removeAvatar"
      />
      <UiConfirmDialog
        v-model:open="deleteOpen"
        :title="at('users.detail.danger.confirmTitle')"
        :message="at('users.detail.danger.confirmMessage', { name: displayName })"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('users.detail.danger.button')"
        @confirm="remove"
      />
    </template>
  </div>
</template>