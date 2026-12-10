<template>
  <v-dialog v-model="dialogModel" max-width="490" width="calc(100% - 24px)">
    <v-card rounded="xl" class="pa-2 d-flex flex-column account-dialog-card">
      <!-- Header -->
      <v-card-title class="d-flex align-center justify-space-between pb-1 flex-shrink-0">
        <span class="text-h6 font-weight-bold">{{ t('account.title') }}</span>
        <v-btn icon variant="text" size="small" @click="dialogModel = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>

      <div class="account-tabs-bar mx-3 mt-1 flex-shrink-0" role="tablist">
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'profile'"
          class="account-tab-btn"
          :class="{ 'account-tab-btn--active': activeTab === 'profile' }"
          @click="activeTab = 'profile'"
        >
          <v-icon size="17">mdi-account-outline</v-icon>
          <span>{{ t('account.tabs.profile') }}</span>
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'settings'"
          class="account-tab-btn"
          :class="{ 'account-tab-btn--active': activeTab === 'settings' }"
          @click="activeTab = 'settings'"
        >
          <v-icon size="17">mdi-cog-outline</v-icon>
          <span>{{ t('account.tabs.settings') }}</span>
        </button>
      </div>

      <v-card-text class="pt-4 account-dialog-body">
        <!-- ==================== TAB 1 : PROFIL ==================== -->
        <div v-if="activeTab === 'profile'">
            <!-- Identity -->
            <div class="d-flex align-center ga-3 mb-5 pa-3 rounded-lg" style="background: var(--tk-bg-elevated); border: 1px solid var(--tk-border);">
              <v-avatar size="48" color="primary">
                <img
                  v-if="authStore.avatarUrl && !avatarLoadError"
                  :src="authStore.avatarUrl"
                  :alt="authStore.fullName"
                  referrerpolicy="no-referrer"
                  style="width: 100%; height: 100%; object-fit: cover; display: block;"
                  @error="avatarLoadError = true"
                />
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
            <div class="rounded-lg mb-4 overflow-hidden" style="border: 1px solid var(--tk-border); background: var(--tk-bg-surface);">
              <div class="d-flex align-center justify-space-between ga-2 px-3 py-3">
                <div class="d-flex align-center ga-2" style="min-width: 0;">
                  <v-icon color="amber-darken-2" class="flex-shrink-0">mdi-crown-outline</v-icon>
                  <span class="text-body-2 font-weight-medium">{{ t('account.currentPlan') }}</span>
                </div>
                <span class="text-body-2 font-weight-bold text-grey-darken-3 flex-shrink-0 text-right">
                  {{ authStore.isPaidPlan ? t('account.plans.pro') : t('account.plans.freeTrial') }}
                </span>
              </div>

              <v-divider />

              <div class="d-flex align-center justify-space-between ga-2 px-3 py-3">
                <div class="d-flex align-center ga-2" style="min-width: 0;">
                  <v-icon color="primary" class="flex-shrink-0">mdi-timer-outline</v-icon>
                  <div style="min-width: 0;">
                    <div class="text-body-2 font-weight-medium" style="line-height: 1.3;">{{ t('account.remainingCredits') }}</div>
                    <div class="text-caption text-grey-darken-1" style="line-height: 1.3;">{{ t('account.creditRate') }}</div>
                  </div>
                </div>
                <v-chip
                  size="small"
                  :color="creditChipColor"
                  variant="flat"
                  class="font-weight-bold flex-shrink-0"
                  style="font-variant-numeric: tabular-nums;"
                >
                  {{ authStore.formattedRemainingTime }}
                </v-chip>
              </div>

              <v-divider />

              <div class="d-flex align-center justify-space-between ga-2 px-3 py-3">
                <div class="d-flex align-center ga-2" style="min-width: 0;">
                  <v-icon color="primary" class="flex-shrink-0">mdi-play-box-multiple-outline</v-icon>
                  <span class="text-body-2 font-weight-medium">{{ t('account.analyzedVideos') }}</span>
                </div>
                <span class="text-body-2 font-weight-bold text-grey-darken-3 flex-shrink-0">
                  {{ authStore.isPaidPlan ? videosStore.videos.length : `${videosStore.videos.length} / ${authStore.maxVideos}` }}
                </span>
              </div>
            </div>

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
            <div class="pa-3 rounded-lg" style="background: var(--tk-danger-bg); border: 1px solid var(--tk-danger-border);">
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
                class="text-none font-weight-bold account-wrap-btn"
                rounded="lg"
                @click="openDeleteConfirm"
              >
                <v-icon start size="17" class="flex-shrink-0">mdi-delete-forever-outline</v-icon>
                <span>{{ t('account.dangerZone.button') }}</span>
              </v-btn>
            </div>
        </div>

        <!-- ==================== TAB 2 : PARAMÈTRES ==================== -->
        <div v-else>
            <!-- Theme / Appearance Mode (Light / Dark / System) -->
            <div class="mb-4">
              <label class="text-body-2 font-weight-bold d-block mb-2" style="color: var(--tk-text-primary);">
                {{ t('account.settings.themeLabel') }}
              </label>
              <div class="voice-gender-toggle" role="radiogroup" :aria-label="t('account.settings.themeLabel')">
                <button
                  type="button"
                  role="radio"
                  class="voice-gender-btn"
                  :class="{ 'voice-gender-btn--active': themeMode === 'light' }"
                  :aria-checked="themeMode === 'light'"
                  @click="setThemeMode('light')"
                >
                  <v-icon size="17">mdi-white-balance-sunny</v-icon>
                  <span>{{ t('account.settings.themeLight') }}</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  class="voice-gender-btn"
                  :class="{ 'voice-gender-btn--active': themeMode === 'dark' }"
                  :aria-checked="themeMode === 'dark'"
                  @click="setThemeMode('dark')"
                >
                  <v-icon size="17">mdi-weather-night</v-icon>
                  <span>{{ t('account.settings.themeDark') }}</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  class="voice-gender-btn"
                  :class="{ 'voice-gender-btn--active': themeMode === 'system' }"
                  :aria-checked="themeMode === 'system'"
                  @click="setThemeMode('system')"
                >
                  <v-icon size="17">mdi-theme-light-dark</v-icon>
                  <span>{{ t('account.settings.themeSystem') }}</span>
                </button>
              </div>
            </div>

            <!-- Voice Selection (Binary: Homme / Femme) -->
            <div class="mb-4">
              <label class="text-body-2 font-weight-bold d-block mb-2" style="color: var(--tk-text-primary);">
                {{ t('account.settings.voiceLabel') }}
              </label>
              <div class="voice-gender-toggle" role="radiogroup" :aria-label="t('account.settings.voiceLabel')">
                <button
                  type="button"
                  role="radio"
                  class="voice-gender-btn"
                  :class="{ 'voice-gender-btn--active': selectedVoice === MALE_GEMINI_VOICE }"
                  :aria-checked="selectedVoice === MALE_GEMINI_VOICE"
                  :disabled="authStore.savingSettings"
                  @click="onVoiceChange(MALE_GEMINI_VOICE)"
                >
                  <v-icon size="18">mdi-face-man-outline</v-icon>
                  <span>{{ t('account.settings.voiceMale') }}</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  class="voice-gender-btn"
                  :class="{ 'voice-gender-btn--active': selectedVoice === FEMALE_GEMINI_VOICE }"
                  :aria-checked="selectedVoice === FEMALE_GEMINI_VOICE"
                  :disabled="authStore.savingSettings"
                  @click="onVoiceChange(FEMALE_GEMINI_VOICE)"
                >
                  <v-icon size="18">mdi-face-woman-outline</v-icon>
                  <span>{{ t('account.settings.voiceFemale') }}</span>
                </button>
              </div>
            </div>

            <!-- Quiz Question Count (3..10) -->
            <div class="mb-4">
              <label class="text-body-2 font-weight-bold d-block mb-1" style="color: var(--tk-text-primary);">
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
              style="background: var(--tk-bg-elevated); border: 1px solid var(--tk-border);"
            >
              <div class="d-flex align-center justify-space-between ga-2 mb-1">
                <div class="d-flex align-center ga-2">
                  <v-icon size="19" color="primary">mdi-play-box-multiple-outline</v-icon>
                  <span class="text-body-2 font-weight-bold" style="color: var(--tk-text-primary);">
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

              <div class="text-h6 font-weight-bold mb-1" style="color: var(--tk-text-primary);">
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
        </div>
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
import { useThemeMode } from '../../composables/useThemeMode.js'
import {
  MALE_GEMINI_VOICE,
  FEMALE_GEMINI_VOICE,
  normalizeGeminiVoice,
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
const { t } = useI18n()
const { themeMode, setThemeMode } = useThemeMode()

const activeTab = ref('profile')
const avatarLoadError = ref(false)
const settingsSaved = ref(false)
const settingsError = ref('')
let savedTimer = null

watch(() => authStore.avatarUrl, () => {
  avatarLoadError.value = false
})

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

const selectedVoice = computed(() => normalizeGeminiVoice(authStore.voicePreference))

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
  const normalized = normalizeGeminiVoice(voice)
  if (normalized === selectedVoice.value || authStore.savingSettings) return
  settingsError.value = ''
  settingsSaved.value = false
  try {
    await authStore.saveUserSettings({ voice: normalized })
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
  const sec = authStore.liveRemainingSeconds
  if (sec === null) return 'success'
  if (sec <= 0) return 'error'
  if (sec < 300) return 'orange'
  return 'success'
})

const goToBilling = () => {
  dialogModel.value = false
  authStore.openBillingDialog()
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

<style scoped>
.account-dialog-card {
  max-height: calc(100dvh - 32px);
}

.account-dialog-body {
  overflow-y: auto;
  flex: 1 1 auto;
  min-height: 0;
}

.account-tabs-bar {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--tk-bg-muted);
  border-radius: 10px;
  border: 1px solid var(--tk-border);
  flex-shrink: 0;
}

.account-tab-btn {
  flex: 1 1 0;
  min-height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px 10px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--tk-text-muted);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.account-tab-btn--active {
  background: var(--tk-bg-surface);
  color: var(--tk-text-accent);
  box-shadow: var(--tk-shadow-sm);
}

.account-wrap-btn {
  height: auto !important;
  min-height: 40px;
  padding: 8px 12px !important;
}

.account-wrap-btn :deep(.v-btn__content) {
  white-space: normal;
  text-align: center;
  line-height: 1.3;
}

.voice-gender-toggle {
  display: flex;
  gap: 6px;
  padding: 4px;
  background: var(--tk-bg-muted);
  border-radius: 10px;
  border: 1px solid var(--tk-border);
}

.voice-gender-btn {
  flex: 1 1 0;
  min-height: 42px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--tk-text-muted);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.voice-gender-btn:hover:not(:disabled):not(.voice-gender-btn--active) {
  background: var(--tk-bg-accent-soft);
  color: var(--tk-text-primary);
}

.voice-gender-btn--active {
  background: var(--tk-bg-surface);
  color: var(--tk-text-accent);
  border-color: var(--tk-border-accent);
  box-shadow: var(--tk-shadow-sm);
}

.voice-gender-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
