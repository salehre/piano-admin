<script setup lang="ts">
import type { ResetScope, UserRecording } from '~/repositories/userModeration'
import { RESET_SCOPES } from '~/repositories/userModeration'
import type { UserStatus } from '~/utils/adminAccess'

const route = useRoute()
const { at, num, date, dateTime } = useAdminT()
const { isAdmin } = useAdminPermissions()
const { user, loading, error, notFound, form, busy, isSelf, apply, load, save, grant, revoke, removeAvatar, remove } = useUserDetail(String(route.params.id))
const mod = useUserModeration(String(route.params.id), apply)

useHead({ title: () => user.value?.displayName || user.value?.phone || at('users.title') })
onMounted(async () => {
  await load()
  if (notFound.value || error.value) return
  void mod.loadActivity()
  if (isAdmin.value) void mod.loadRecordings()
})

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

// ---- مدیریت کاربر: مسدود کردن، خروج از همه‌ی دستگاه‌ها، پاک کردن پیشرفت، ضبط‌ها ----
const blockReason = ref('')
const blockOpen = ref(false)
const logoutOpen = ref(false)
const resetOpen = ref(false)
const resetScopes = ref<ResetScope[]>([])
const recordingTarget = ref<UserRecording | null>(null)
const recordingDeleteOpen = computed({
  get: () => recordingTarget.value !== null,
  set: (open: boolean) => {
    if (!open) recordingTarget.value = null
  },
})
const toggleScope = (scope: ResetScope, on: boolean) => {
  const has = resetScopes.value.includes(scope)
  if (on && !has) resetScopes.value = [...resetScopes.value, scope]
  else if (!on && has) resetScopes.value = resetScopes.value.filter((x) => x !== scope)
}
async function doReset() {
  const ok = await mod.resetProgress(resetScopes.value)
  if (ok) resetScopes.value = []
}
const seconds = (ms: number) => num(Math.max(1, Math.round(ms / 1000)))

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
            <UiBadge v-if="user.blocked" tone="danger">{{ at('users.blockedBadge') }}</UiBadge>
            <UiBadge :tone="user.phoneVerified ? 'success' : 'neutral'">
              {{ user.phoneVerified ? at('users.detail.phoneVerified') : at('users.detail.phoneUnverified') }}
            </UiBadge>
            <span class="text-xs text-stone-400">{{ at('users.detail.joined', { date: dateTime(user.createdAt) }) }}</span>
          </div>
        </div>
      </UiCard>

      <UiAlert v-if="user.blocked" variant="warning">
        <p class="font-medium">{{ at('userModeration.blockedBanner', { date: user.blockedAt ? dateTime(user.blockedAt) : '—' }) }}</p>
        <p v-if="isAdmin && user.blockedReason" class="mt-1 text-sm">{{ at('userModeration.reasonLine', { reason: user.blockedReason }) }}</p>
      </UiAlert>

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
              <dd class="mt-2.5 text-stone-100" >{{ isAdmin ? dash(user.nationalId) : at('users.detail.profile.adminOnly') }}</dd>
            </div>
            <div>
              <dt class="text-xs text-stone-400">{{ at('users.detail.profile.yearsPlaying') }}</dt>
              <dd class="mt-2.5 text-stone-100">{{ user.yearsPlaying === null ? '—' : num(user.yearsPlaying) }}</dd>
            </div>
            <div>
              <dt class="text-xs text-stone-400">{{ at('users.detail.recordings') }}</dt>
              <dd class="mt-2.5 text-stone-100">{{ num(user.recordings) }}</dd>
            </div>
            <div class="col-span-2">
              <dt class="text-xs text-stone-400">{{ at('users.detail.profile.address') }}</dt>
              <dd class="mt-2.5 whitespace-pre-line wrap-break-word text-stone-100">{{ isAdmin ? dash(user.address) : at('users.detail.profile.adminOnly') }}</dd>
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

          <!-- مدیریت حساب: مسدود کردن، خروج از دستگاه‌ها، پاک کردن پیشرفت -->
          <UiCard v-if="isAdmin" surface="panel" radius="1.25rem" class="space-y-5 p-5 sm:p-6">
            <h2 class="text-lg font-semibold text-stone-50">{{ at('userModeration.moderation.title') }}</h2>

            <div class="space-y-3">
              <p class="text-sm font-medium">{{ at('userModeration.moderation.accessTitle') }}</p>
              <template v-if="user.blocked">
                <p class="text-sm text-stone-300">{{ at('userModeration.moderation.blockedText') }}</p>
                <UiButton :disabled="mod.busy.value" @click="mod.unblock">{{ at('userModeration.moderation.unblock') }}</UiButton>
              </template>
              <p v-else-if="isSelf" class="text-sm text-stone-400">{{ at('admin.errors.moderation.cannotBlockSelf') }}</p>
              <p v-else-if="user.status === 'admin'" class="text-sm text-amber-500">{{ at('admin.errors.moderation.cannotBlockAdmin') }}</p>
              <template v-else>
                <UiTextField v-model="blockReason" :label="at('userModeration.moderation.reason')" autocomplete="off" />
                <p class="-mt-2 text-xs text-stone-400">{{ at('userModeration.moderation.reasonHint') }}</p>
                <UiButton variant="danger" :disabled="mod.busy.value" @click="blockOpen = true">{{ at('userModeration.moderation.block') }}</UiButton>
              </template>
            </div>

            <div class="space-y-3 border-t border-stone-700/30 pt-4">
              <p class="text-sm font-medium">{{ at('userModeration.moderation.logoutTitle') }}</p>
              <p class="text-sm text-stone-300">{{ at('userModeration.moderation.logoutHint') }}</p>
              <UiButton :disabled="mod.busy.value" @click="logoutOpen = true">{{ at('userModeration.moderation.logout') }}</UiButton>
            </div>

            <div class="space-y-3 border-t border-stone-700/30 pt-4">
              <p class="text-sm font-medium">{{ at('userModeration.moderation.resetTitle') }}</p>
              <p class="text-sm text-stone-300">{{ at('userModeration.moderation.resetHint') }}</p>
              <UiCheckbox
                v-for="scope in RESET_SCOPES"
                :key="scope"
                :model-value="resetScopes.includes(scope)"
                :label="at(`userModeration.moderation.scopes.${scope}.label`)"
                :description="at(`userModeration.moderation.scopes.${scope}.hint`)"
                @update:model-value="toggleScope(scope, $event)"
              />
              <UiButton variant="danger" :disabled="mod.busy.value || resetScopes.length === 0" @click="resetOpen = true">{{ at('userModeration.moderation.reset') }}</UiButton>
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

      <!-- خلاصه‌ی فعالیت (ادمین و پشتیبان) -->
      <UiCard surface="panel" radius="1.25rem" class="p-5 sm:p-6">
        <h2 class="text-lg font-semibold text-stone-50">{{ at('userModeration.activity.title') }}</h2>
        <p class="mt-1 text-sm text-stone-400">{{ at('userModeration.activity.hint') }}</p>

        <div v-if="mod.activityLoading.value" class="mt-4 h-32 animate-pulse rounded-2xl bg-stone-950/40" aria-busy="true" />
        <UiAlert v-else-if="mod.activityError.value" class="mt-4">
          <p>{{ mod.activityError.value }}</p>
          <UiButton variant="danger" size="sm" class="mt-3" @click="mod.loadActivity">{{ at('common.retry') }}</UiButton>
        </UiAlert>
        <dl v-else-if="mod.activity.value" class="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 text-sm sm:grid-cols-3 lg:grid-cols-4">
          <div v-for="item in [
            { k: 'practiceDays', v: num(mod.activity.value.practice.days) },
            { k: 'practiceMinutes', v: num(mod.activity.value.practice.totalMinutes) },
            { k: 'lastPractice', v: mod.activity.value.practice.lastDay ? date(mod.activity.value.practice.lastDay) : '—' },
            { k: 'xp', v: num(mod.activity.value.practice.xp) },
            { k: 'lessons', v: num(mod.activity.value.learning.lessonsCompleted) },
            { k: 'earRounds', v: num(mod.activity.value.learning.earRounds) },
            { k: 'earAnswers', v: `${num(mod.activity.value.learning.earCorrect)} / ${num(mod.activity.value.learning.earAnswered)}` },
            { k: 'songScores', v: num(mod.activity.value.songs.scores) },
            { k: 'favorites', v: num(mod.activity.value.songs.favorites) },
            { k: 'imported', v: num(mod.activity.value.songs.imported) },
            { k: 'recordings', v: num(mod.activity.value.recordings) },
            { k: 'sessions', v: mod.activity.value.sessions.active === null ? '—' : num(mod.activity.value.sessions.active) },
            { k: 'lastSeen', v: mod.activity.value.sessions.lastActiveAt ? dateTime(mod.activity.value.sessions.lastActiveAt) : '—' },
          ]" :key="item.k">
            <dt class="text-xs text-stone-400">{{ at(`userModeration.activity.${item.k}`) }}</dt>
            <dd class="mt-1 tabular-nums text-stone-100">{{ item.v }}</dd>
          </div>
        </dl>
      </UiCard>

      <!-- ضبط‌های کاربر: شنیدن و حذف (فقط ادمین) -->
      <UiCard v-if="isAdmin" surface="panel" radius="1.25rem" class="p-5 sm:p-6">
        <h2 class="text-lg font-semibold text-stone-50">{{ at('userModeration.recordings.title') }}</h2>
        <p class="mt-1 text-sm text-stone-400">{{ at('userModeration.recordings.hint') }}</p>

        <div v-if="mod.recordingsLoading.value" class="mt-4 h-24 animate-pulse rounded-2xl bg-stone-950/40" aria-busy="true" />
        <UiAlert v-else-if="mod.recordingsError.value" class="mt-4">
          <p>{{ mod.recordingsError.value }}</p>
          <UiButton variant="danger" size="sm" class="mt-3" @click="mod.loadRecordings">{{ at('common.retry') }}</UiButton>
        </UiAlert>
        <p v-else-if="!mod.recordings.value.length" class="mt-4 text-sm text-stone-400">{{ at('userModeration.recordings.empty') }}</p>
        <ul v-else class="mt-4 space-y-3">
          <li v-for="rec in mod.recordings.value" :key="rec.id" class="rounded-2xl border border-stone-700/40 bg-stone-950/30 p-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="min-w-0">
                <p class="truncate text-sm font-medium text-stone-100">{{ rec.name || '—' }}</p>
                <p class="mt-0.5 text-xs text-stone-400">
                  {{ rec.createdAt ? dateTime(rec.createdAt) : '—' }} · {{ at('userModeration.recordings.seconds', { n: seconds(rec.durationMs) }) }} · {{ at('userModeration.recordings.notes', { count: num(rec.noteCount) }) }}
                </p>
              </div>
              <div class="flex gap-2">
                <UiButton v-if="rec.hasAudio" size="sm" :disabled="mod.playing.loading" @click="mod.play(rec)">
                  {{ mod.playing.loading && mod.playing.id === rec.id ? at('userModeration.recordings.loading') : at('userModeration.recordings.play') }}
                </UiButton>
                <span v-else class="self-center text-xs text-stone-500">{{ at('userModeration.recordings.noAudio') }}</span>
                <UiButton size="sm" variant="danger" :disabled="mod.busy.value" @click="recordingTarget = rec">{{ at('common.delete') }}</UiButton>
              </div>
            </div>
            <audio v-if="mod.playing.id === rec.id && mod.playing.url" :src="mod.playing.url" class="mt-3 w-full" controls autoplay />
          </li>
        </ul>
      </UiCard>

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
        v-model:open="blockOpen"
        :title="at('userModeration.moderation.blockTitle')"
        :message="at('userModeration.moderation.blockMessage', { name: displayName })"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('userModeration.moderation.block')"
        @confirm="mod.block(blockReason).then((ok) => ok && (blockReason = ''))"
      />
      <UiConfirmDialog
        v-model:open="logoutOpen"
        :title="at('userModeration.moderation.logoutTitle')"
        :message="at('userModeration.moderation.logoutMessage', { name: displayName })"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('userModeration.moderation.logout')"
        @confirm="mod.logoutEverywhere"
      />
      <UiConfirmDialog
        v-model:open="resetOpen"
        :title="at('userModeration.moderation.resetTitle')"
        :message="at('userModeration.moderation.resetMessage', { name: displayName })"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('userModeration.moderation.reset')"
        @confirm="doReset"
      />
      <UiConfirmDialog
        v-model:open="recordingDeleteOpen"
        :title="at('userModeration.recordings.deleteTitle')"
        :message="at('userModeration.recordings.deleteMessage', { name: recordingTarget?.name || '—' })"
        :cancel-label="at('common.cancel')"
        :confirm-label="at('common.delete')"
        @confirm="recordingTarget && mod.deleteRecording(recordingTarget)"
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