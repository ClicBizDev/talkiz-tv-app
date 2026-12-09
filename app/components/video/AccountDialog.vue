<template>
  <v-dialog v-model="dialogModel" max-width="490" width="calc(100% - 24px)">
    <v-card rounded="xl" class="pa-2">
      <!-- Header -->
      <v-card-title class="d-flex align-center justify-space-between pb-1">
        <span class="text-h6 font-weight-bold">{{ t('account.title') }}</span>
        <v-btn icon variant="text" size="small" @click="dialogModel = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <v-tabs
        v-model="activeTab"
        color="primary"
        density="compact"
        grow
        class="mx-3 mt-1"
        style="border-bottom: 1px solid #e2e8f0;"
      >
        <v-tab value="profile" class="text-none font-weight-semibold">
          <v-icon start size="17">mdi-account-outline</v-icon>
          {{ t('account.tabs.profile') }}
        </v-tab>
        <v-tab value="settings" class="text-none font-weight-semibold">
          <v-icon start size="17">mdi-cog-outline</v-icon>
          {{ t('account.tabs.settings') }}
        </v-tab>
      </v-tabs>

      <v-card-text class="pt-4">
        <v-window v-model="activeTab">
          <!-- ==================== TAB 1 : PROFIL ==================== -->
          <v-window-item value="profile">
            <!-- Identity -->
            <div class="d-flex align-center ga-3 mb-5 pa-3 rounded-lg" style="background: #f8fafc; border: 1px solid #e2e8f0;">
              <v-avatar size="48" color="primary">
                <v-img v-if="authStore.avatarUrl" :src="authStore.avatarUrl" :alt="authStore.fullName" />
                <span v-else class="text-h6 font-weight-bold text-white">{{ authStore.initials }}</span>
              </v-avatar>
              <div style="min-width: 0;">
                <div class="text-subtitle-1 font-weight-bold text-truncate">
                  {{ authStore.fullName || t('account.defaultUser') }}
                </div>
                <div class="text-caption text-grey-darken-1 text-truncate">
                  {{ authStore.clientEmail }}
                </div>
                <v-chip size="x-small" variant="tonal" color="primary" class="mt-1 text-capitalize">
                  <v-icon start size="12">
                    {{ authStore.provider === 'google' ? 'mdi-google' : 'mdi-email-outline' }}
                  </v-icon>
                  {{ t('account.signInWith', { provider: authStore.provider || 'email' }) }}
                </v-chip>
              </div>
            </div>

            <!-- Plan, Credits & Videos -->
            <v-list density="compact" class="rounded-lg mb-4" style="border: 1px solid #e2e8f0;">
              <v-list-item>
                <template #prepend>
                  <v-icon color="amber-darken-2" class="mr-2">mdi-crown-outline</v-icon>
                </template>
                <v-list-item-title class="text-body-2 font-weight-medium">{{ t('account.currentPlan') }}</v-list-item-title>
                <template #append>
                  <span class="text-body-2 font-weight-bold text-grey-darken-3">
                    {{ authStore.isPaidPlan ? t('account.plans.pro') : t('account.plans.freeTrial') }}
                  </span>
                </template>
              </v-list-item>

              <v-divider />

              <v-list-item>
                <template #prepend>
                  <v-icon color="primary" class="mr-2">mdi-timer-outline</v-icon>
                </template>
                <v-list-item-title class="text-body-2 font-weight-medium">{{ t('account.remainingCredits') }}</v-list-item-title>
                <v-list-item-subtitle class="text-caption">{{ t('account.creditRate') }}</v-list-item-subtitle>
                <template #append>
                  <v-chip
                    size="small"
                    :color="creditChipColor"
                    variant="flat"
                    class="font-weight-bold"
                  >
                    {{ authStore.formattedCredits }} {{ t('common.min') }}
                  </v-chip>
                </template>
              </v-list-item>

              <v-divider />

              <v-list-item>
                <template #prepend>
                  <v-icon color="primary" class="mr-2">mdi-play-box-multiple-outline</v-icon>
                </template>
                <v-list-item-title class="text-body-2 font-weight-medium">{{ t('account.analyzedVideos') }}</v-list-item-title>
                <template #append>
                  <span class="text-body-2 font-weight-bold text-grey-darken-3">
                    {{ authStore.isPaidPlan ? videosStore.videos.length : `${videosStore.videos.length} / ${authStore.maxVideos}` }}
                  </span>
                </template>
              </v-list-item>
            </v-list>

            <!-- Primary Actions -->
            <v-btn
              block
              color="var(--talkizColorBtn)"
              class="text-white font-weight-bold text-none mb-2"
              height="42"
              rounded="lg"
              elevation="1"
              @click="goToBilling"
            >
              <v-icon start>mdi-credit-card-plus-outline</v-icon>
              {{ t('account.topUpButton') }}
            </v-btn>

            <v-btn
              block
              variant="outlined"
              color="grey-darken-2"
              class="text-none mb-5"
              height="40"
              rounded="lg"
              @click="handleLogout"
            >
              <v-icon start>mdi-logout</v-icon>
              {{ t('account.signOut') }}
            </v-btn>

            <!-- Danger Zone (GDPR Right to Erasure) -->
            <div class="pa-3 rounded-lg" style="background: #fef2f2; border: 1px solid #fecaca;">
              <div class="text-caption font-weight-bold text-red-darken-2 mb-1 d-flex align-center ga-1">
                <v-icon size="15" color="error">mdi-alert-outline</v-icon>
                {{ t('account.dangerZone.title') }}
              </div>
              <div class="text-caption text-grey-darken-2 mb-3" style="line-height: 1.4;">
                {{ t('account.dangerZone.description') }}
              </div>
              <v-btn
                block
                color="error"
                variant="flat"
                size="small"
                class="text-none font-weight-bold"
                height="38"
                rounded="lg"
                @click="openDeleteConfirm"
              >
                <v-icon start size="17">mdi-delete-forever-outline</v-icon>
                {{ t('account.dangerZone.button') }}
              </v-btn>
            </div>
          </v-window-item>

          <!-- ==================== TAB 2 : PARAMÈTRES ==================== -->
          <v-window-item value="settings">
            <!-- Voice Selection -->
            <div class="mb-4">
              <div class="d-flex align-center justify-space-between mb-1">
                <label class="text-body-2 font-weight-bold" style="color: #0f172a;">
                  {{ t('account.settings.voiceLabel') }}
                </label>
                <v-chip size="x-small" color="primary" variant="tonal" class="font-weight-semibold">
                  {{ t('account.settings.voiceCountHint', { count: GEMINI_VOICES_CATALOG.length }) }}
                </v-chip>
              </div>
              <v-select
                :model-value="authStore.voicePreference"
                :items="voiceItems"
                item-title="label"
                item-value="id"
                variant="outlined"
                density="comfortable"
                hide-details
                :disabled="authStore.savingSettings"
                @update:model-value="onVoiceChange"
              >
                <template #prepend-inner>
                  <v-icon size="18" color="primary">mdi-account-voice</v-icon>
                </template>
              </v-select>
            </div>

            <!-- Quiz Question Count (3..10) -->
            <div class="mb-4">
              <label class="text-body-2 font-weight-bold d-block mb-1" style="color: #0f172a;">
                {{ t('account.settings.quizLabel') }}
              </label>
              <v-select
                :model-value="authStore.quizQuestionCount"
                :items="quizQuestionItems"
                item-title="label"
                item-value="value"
                variant="outlined"
                density="comfortable"
                :hint="t('account.settings.quizHint')"
                persistent-hint
                :disabled="authStore.savingSettings"
                @update:model-value="onQuizCountChange"
              >
                <template #prepend-inner>
                  <v-icon size="18" color="primary">mdi-help-circle-outline</v-icon>
                </template>
              </v-select>
            </div>

            <!-- Max Videos Quota -->
            <div
              class="pa-3 rounded-lg mb-3"
              style="background: #f8fafc; border: 1px solid #e2e8f0;"
            >
              <div class="d-flex align-center justify-space-between ga-2 mb-1">
                <div class="d-flex align-center ga-2">
                  <v-icon size="19" color="primary">mdi-play-box-multiple-outline</v-icon>
                  <span class="text-body-2 font-weight-bold" style="color: #0f172a;">
                    {{ t('account.settings.maxVideosLabel') }}
                  </span>
                </div>
                <v-chip
                  size="x-small"
                  :color="authStore.isPaidPlan ? 'success' : 'grey-darken-1'"
                  variant="tonal"
                  class="font-weight-bold"
                >
                  {{ authStore.isPaidPlan ? t('account.settings.maxVideosPaidBadge') : t('account.settings.maxVideosFreeBadge') }}
                </v-chip>
              </div>

              <div class="text-h6 font-weight-bold mb-1" style="color: #0f172a;">
                {{
                  authStore.isPaidPlan
                    ? t('account.settings.maxVideosPaidValue')
                    : t('account.settings.maxVideosFreeValue', { max: authStore.maxVideos })
                }}
              </div>

              <div class="text-caption text-grey-darken-2" style="line-height: 1.45;">
                {{
                  authStore.isPaidPlan
                    ? t('account.settings.maxVideosPaidHint')
                    : t('account.settings.maxVideosFreeHint', { current: videosStore.videos.length, max: authStore.maxVideos })
                }}
              </div>

              <v-btn
                v-if="!authStore.isPaidPlan"
                size="small"
                color="primary"
                variant="tonal"
                rounded="pill"
                class="mt-3 text-none font-weight-bold"
                @click="goToBilling"
              >
                <v-icon start size="15">mdi-crown-outline</v-icon>
                {{ t('account.settings.upgradeCta') }}
              </v-btn>
            </div>

            <!-- Save Feedback -->
            <v-alert v-if="settingsError" type="error" variant="tonal" density="compact" class="mt-2">
              {{ settingsError }}
            </v-alert>
            <div
              v-else-if="settingsSaved"
              class="d-flex align-center ga-1 text-caption font-weight-medium mt-2"
              style="color: #16a34a;"
            >
              <v-icon size="16" color="success">mdi-check-circle-outline</v-icon>
              <span>{{ t('account.settings.saved') }}</span>
            </div>
          </v-window-item>
        </v-window>
      </v-card-text>
    </v-card>

    <!-- Permanent deletion confirmation modal -->
    <v-dialog v-model="showDeleteConfirm" max-width="430" width="calc(100% - 24px)" persistent>
      <v-card rounded="xl" class="pa-3">
        <v-card-title class="d-flex align-center ga-2 text-subtitle-1 font-weight-bold text-red-darken-2 pb-1">
          <v-icon color="error">mdi-alert-circle-outline</v-icon>
          <span>{{ t('account.dangerZone.modalTitle') }}</span>
        </v-card-title>

        <v-card-text class="text-body-2 text-grey-darken-2 pt-3" style="line-height: 1.55;">
          <p class="mb-3">
            {{ t('account.dangerZone.modalBody') }}
          </p>
          <v-alert type="warning" variant="tonal" density="compact" class="mb-3">
            {{ t('account.dangerZone.creditsWarningBefore') }}<strong>{{ authStore.formattedCredits }} {{ t('common.min') }}</strong>{{ t('account.dangerZone.creditsWarningAfter') }}
          </v-alert>
          <v-alert v-if="deleteError" type="error" variant="tonal" density="compact">
            {{ deleteError }}
          </v-alert>
        </v-card-text>

        <v-card-actions class="justify-end ga-2 pt-2">
          <v-btn
            variant="text"
            color="grey-darken-1"
            class="text-none"
            :disabled="deletingAccount"
            @click="showDeleteConfirm = false"
          >
            {{ t('common.cancel') }}
          </v-btn>
          <v-btn
            color="error"
            variant="flat"
            rounded="pill"
            class="text-white text-none font-weight-bold px-4"
            :loading="deletingAccount"
            @click="executeAccountDeletion"
          >
            {{ t('account.dangerZone.confirmButton') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useAuthStore } from '../../../stores/auth'
import { useVideosStore } from '../../../stores/videos'
import videoService from '../../services/video.service.js'
import {
  GEMINI_VOICES_CATALOG,
  DEFAULT_GEMINI_VOICE,
  DEFAULT_QUIZ_QUESTIONS,
  MIN_QUIZ_QUESTIONS,
  MAX_QUIZ_QUESTIONS,
} from '../../constants/geminiVoices.js'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const supabase = useSupabaseClient()
const authStore = useAuthStore()
const videosStore = useVideosStore()
const { t, locale } = useI18n()

const activeTab = ref('profile')
const settingsSaved = ref(false)
const settingsError = ref('')
let savedTimer = null

const showDeleteConfirm = ref(false)
const deletingAccount = ref(false)
const deleteError = ref('')

const dialogModel = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

watch(dialogModel, (open) => {
  if (open) {
    activeTab.value = 'profile'
    settingsSaved.value = false
    settingsError.value = ''
  }
})

onBeforeUnmount(() => {
  if (savedTimer) clearTimeout(savedTimer)
})

const voiceItems = computed(() => {
  const isFr = locale.value === 'fr'
  return GEMINI_VOICES_CATALOG.map((v) => {
    const desc = isFr ? v.fr : v.en
    const defaultSuffix = v.id === DEFAULT_GEMINI_VOICE ? ` (${t('account.settings.voiceDefaultTag')})` : ''
    return {
      id: v.id,
      label: `${v.id} — ${desc}${defaultSuffix}`,
    }
  })
})

const quizQuestionItems = computed(() => {
  const list = []
  for (let n = MIN_QUIZ_QUESTIONS; n <= MAX_QUIZ_QUESTIONS; n++) {
    list.push({
      value: n,
      label: n === DEFAULT_QUIZ_QUESTIONS
        ? t('account.settings.quizOptionDefault', { count: n })
        : t('account.settings.quizOption', { count: n }),
    })
  }
  return list
})

const flashSavedNotice = () => {
  settingsSaved.value = true
  if (savedTimer) clearTimeout(savedTimer)
  savedTimer = setTimeout(() => {
    settingsSaved.value = false
    savedTimer = null
  }, 2500)
}

const onVoiceChange = async (voice) => {
  settingsError.value = ''
  settingsSaved.value = false
  try {
    await authStore.saveUserSettings({ voice })
    flashSavedNotice()
  } catch {
    settingsError.value = t('account.settings.saveError')
  }
}

const onQuizCountChange = async (quizQuestions) => {
  settingsError.value = ''
  settingsSaved.value = false
  try {
    await authStore.saveUserSettings({ quizQuestions })
    flashSavedNotice()
  } catch {
    settingsError.value = t('account.settings.saveError')
  }
}

const creditChipColor = computed(() => {
  const b = Number(authStore.creditBudget ?? 0)
  if (b <= 0) return 'error'
  if (b < 5) return 'orange'
  return 'success'
})

const goToBilling = () => {
  dialogModel.value = false
  navigateTo('/billing')
}

const handleLogout = async () => {
  dialogModel.value = false
  try {
    await supabase.auth.signOut()
  } catch {
    // Fallback to local sign-out if network/token fails
  }
  try {
    await supabase.auth.signOut({ scope: 'local' })
  } catch {
    // Ignore
  }
  authStore.clearUser()
  videosStore.videos = []
  videosStore.clearActiveVideo()
  navigateTo('/')
}

const openDeleteConfirm = () => {
  deleteError.value = ''
  showDeleteConfirm.value = true
}

const executeAccountDeletion = async () => {
  if (deletingAccount.value) return
  deletingAccount.value = true
  deleteError.value = ''

  try {
    const uid = authStore.clientUid
    await videoService.deleteAccount()

    // Clear local consent flags & session immediately
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('mic_consent_accepted')
      if (uid) localStorage.removeItem(`mic_consent_accepted_${uid}`)
    }

    try {
      await supabase.auth.signOut()
    } catch {
      // Auth user is already deleted server-side
    }

    authStore.clearUser()
    videosStore.videos = []
    videosStore.clearActiveVideo()
    showDeleteConfirm.value = false
    dialogModel.value = false
    navigateTo('/login')
  } catch (err) {
    console.error('[AccountDialog] Account deletion error:', err)
    deleteError.value = err?.response?.data?.message || err?.message || t('account.dangerZone.errorGeneric')
  } finally {
    deletingAccount.value = false
  }
}
</script>
