<template>
  <v-app>
    <!-- Header Talkiz Video -->
    <v-app-bar
      :elevation="0"
      height="64"
      style="background: var(--tk-bg-header) !important; backdrop-filter: blur(12px); border-bottom: 1px solid var(--tk-border);"
    >
      <div class="header-inner d-flex justify-space-between align-center w-100 h-100 px-4 px-sm-6 ga-2 ga-md-4">
        <!-- Left: Brand Logo -->
        <div class="d-flex align-center ga-1 ga-sm-2 flex-shrink-0" style="min-width: 0;">
          <NuxtLink
            to="/"
            class="d-flex align-center text-decoration-none brand-link"
            @click="goHome"
          >
            <img
              src="/logo-talkiz-tv-icon.svg?v=1"
              alt="Talkiz.TV"
              width="40"
              height="40"
              class="brand-icon flex-shrink-0"
            />
            <span
              class="brand-wordmark"
              :class="{ 'd-none d-sm-inline': authStore.isAuthenticated }"
            >
              Talkiz<span class="brand-tld">.TV</span>
            </span>
            <span class="brand-beta-badge">beta</span>
          </NuxtLink>
        </div>

        <!-- Center: YouTube URL Input Pill (desktop / tablet >= 768px) -->
        <div class="header-url-bar d-none d-md-flex align-center ga-2 flex-grow-1" style="max-width: 520px; min-width: 0;">
          <div class="header-yt-pill flex-grow-1 d-flex align-center">
            <input
              v-model="videosStore.youtubeUrlInput"
              type="url"
              :placeholder="t('home.urlPlaceholder')"
              class="header-yt-input"
              :disabled="videosStore.isProcessingUrl"
              @keyup.enter="submitHeaderUrl"
            />
            <button
              v-if="videosStore.youtubeUrlInput && !videosStore.isProcessingUrl"
              type="button"
              class="header-yt-clear"
              :title="t('common.clear')"
              @click="videosStore.youtubeUrlInput = ''"
            >
              ✕
            </button>
          </div>
          <v-btn
            icon
            color="primary"
            variant="flat"
            size="38"
            elevation="1"
            class="flex-shrink-0"
            style="background-color: #2196F3 !important;"
            :loading="videosStore.isProcessingUrl"
            :disabled="videosStore.isProcessingUrl"
            :title="t('home.analyzeTooltip')"
            @click="submitHeaderUrl"
          >
            <v-icon color="white" size="22">mdi-plus</v-icon>
          </v-btn>
        </div>

        <!-- Right: Theme toggle + Sign in with Google (when logged out) -->
        <div v-if="!authStore.isAuthenticated" class="d-flex align-center ga-1 ga-sm-2 flex-shrink-0">
          <v-tooltip :text="isDark ? t('nav.toggleLightMode') : t('nav.toggleDarkMode')" location="bottom">
            <template #activator="{ props: tooltipProps }">
              <v-btn
                v-bind="tooltipProps"
                icon
                size="small"
                variant="text"
                :color="isDark ? 'amber-lighten-2' : 'grey-darken-2'"
                :aria-label="isDark ? t('nav.toggleLightMode') : t('nav.toggleDarkMode')"
                @click="toggleDarkMode"
              >
                <v-icon size="20">{{ isDark ? 'mdi-white-balance-sunny' : 'mdi-weather-night' }}</v-icon>
              </v-btn>
            </template>
          </v-tooltip>

          <button
            type="button"
            class="header-google-btn"
            :disabled="signingInGoogle"
            @click="signInWithGoogleHeader"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" class="header-google-icon flex-shrink-0">
              <path fill="#EA4335" d="M12 5.04c1.94 0 3.51.68 4.75 1.81l3.51-3.51C18.14 1.38 15.34 0 12 0 7.31 0 3.25 2.69 1.28 6.6l4.09 3.17C6.34 6.91 8.94 5.04 12 5.04z"/>
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.87 3c2.26-2.09 3.55-5.17 3.55-8.82z"/>
              <path fill="#FBBC05" d="M5.37 14.23a7.17 7.17 0 0 1 0-4.46L1.28 6.6a11.98 11.98 0 0 0 0 10.8l4.09-3.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-3c-1.08.72-2.45 1.16-4.06 1.16-3.06 0-5.66-1.87-6.63-4.52l-4.09 3.17C3.25 21.31 7.31 24 12 24z"/>
            </svg>
            <span class="header-google-label-full">{{ t('nav.signInGoogle') }}</span>
            <span class="header-google-label-short">{{ t('nav.signInShort') }}</span>
          </button>
        </div>

        <!-- Right: Credits counter + TV button + Recharge + Account icon (when logged in) -->
        <div v-else class="d-flex align-center ga-1 ga-sm-2 flex-shrink-0">
          <!-- Mode TV / Cast button -->
          <v-tooltip :text="isTvConnected ? t('nav.tvConnectedTooltip', { code: tvRoomCode }) : t('nav.tvModeTooltip')" location="bottom">
            <template #activator="{ props: tooltipProps }">
              <v-btn
                v-bind="tooltipProps"
                color="primary"
                :variant="isTvConnected ? 'flat' : 'tonal'"
                rounded="pill"
                size="small"
                class="text-none font-weight-bold px-2 px-sm-3 flex-shrink-0"
                @click="openTvDialog()"
              >
                <v-icon size="17" class="mr-sm-1">{{ isTvConnected ? 'mdi-cast-connected' : 'mdi-cast' }}</v-icon>
                <span class="d-none d-sm-inline">{{ isTvConnected ? tvRoomCode : 'TV' }}</span>
              </v-btn>
            </template>
          </v-tooltip>

          <!-- Credit counter (1 credit = 1 minute) -->
          <div
            class="d-flex align-center rounded-pill px-2 py-1 credits-pill"
            :class="{ 'credits-pill--active': authStore.isVoiceSessionActive }"
          >
            <v-tooltip :text="t('nav.creditsTooltip')" location="bottom">
              <template #activator="{ props: tooltipProps }">
                <div v-bind="tooltipProps" class="d-flex align-center ga-1 px-1">
                  <span v-if="authStore.isVoiceSessionActive" class="credits-live-dot" aria-hidden="true"></span>
                  <v-icon
                    size="15"
                    :color="creditIconColor"
                    :class="{ 'credits-timer-tick': authStore.isVoiceSessionActive }"
                  >
                    mdi-timer-outline
                  </v-icon>
                  <span class="text-caption font-weight-bold text-no-wrap credits-time-value" :style="{ color: creditTextColor }">
                    {{ authStore.formattedRemainingTime }}
                  </span>
                </div>
              </template>
            </v-tooltip>

            <v-btn
              icon
              size="x-small"
              variant="text"
              color="grey-darken-1"
              class="d-none d-sm-inline-flex"
              :loading="authStore.isRefreshingCredits"
              :title="t('nav.refreshCredits')"
              @click="refreshCredits"
            >
              <v-icon size="15">mdi-refresh</v-icon>
            </v-btn>

            <v-btn
              size="x-small"
              :color="!authStore.hasCredits ? 'error' : 'primary'"
              variant="flat"
              rounded="pill"
              class="text-none font-weight-bold ml-1 px-2"
              @click="authStore.openBillingDialog()"
            >
              {{ !authStore.hasCredits ? t('nav.recharge') : '+' }}
            </v-btn>
          </div>

          <!-- Theme toggle (Light / Dark) -->
          <v-tooltip :text="isDark ? t('nav.toggleLightMode') : t('nav.toggleDarkMode')" location="bottom">
            <template #activator="{ props: tooltipProps }">
              <v-btn
                v-bind="tooltipProps"
                icon
                size="small"
                variant="text"
                :color="isDark ? 'amber-lighten-2' : 'grey-darken-2'"
                :aria-label="isDark ? t('nav.toggleLightMode') : t('nav.toggleDarkMode')"
                @click="toggleDarkMode"
              >
                <v-icon size="20">{{ isDark ? 'mdi-white-balance-sunny' : 'mdi-weather-night' }}</v-icon>
              </v-btn>
            </template>
          </v-tooltip>

          <!-- Account Icon -->
          <v-btn
            icon
            size="small"
            variant="text"
            :title="t('nav.myAccount')"
            @click="showAccountDialog = true"
          >
            <v-avatar size="32" color="primary">
              <img
                v-if="authStore.avatarUrl && !avatarLoadError"
                :src="authStore.avatarUrl"
                :alt="authStore.fullName"
                referrerpolicy="no-referrer"
                style="width: 100%; height: 100%; object-fit: cover; display: block;"
                @error="avatarLoadError = true"
              />
              <span v-else class="text-caption font-weight-bold text-white">{{ authStore.initials }}</span>
            </v-avatar>
          </v-btn>
        </div>
      </div>
    </v-app-bar>

    <!-- Account Dialog -->
    <AccountDialog v-if="authStore.isAuthenticated" v-model="showAccountDialog" />

    <!-- Billing / Plans Dialog -->
    <BillingDialog v-if="authStore.isAuthenticated" v-model="authStore.billingDialogOpen" />

    <!-- Global Second Screen / TV Pairing Dialog -->
    <v-dialog v-model="showTvDialog" max-width="440" width="calc(100% - 24px)">
      <v-card rounded="xl" class="pa-4">
        <v-card-title class="d-flex align-center ga-2 text-subtitle-1 font-weight-bold px-1 pb-2">
          <v-avatar size="34" :color="isDark ? 'rgba(33, 150, 243, 0.18)' : '#eff6ff'">
            <v-icon size="20" color="#2196F3">mdi-television</v-icon>
          </v-avatar>
          <span>{{ t('tvDialog.title') }}</span>
        </v-card-title>

        <v-card-text class="px-1 pt-2 pb-3 text-body-2 text-grey-darken-2" style="line-height: 1.5;">
          <template v-if="isTvConnected">
            <v-alert type="success" variant="tonal" density="compact" class="mb-3">
              {{ t('tvDialog.connectedNotice', { code: tvRoomCode }) }}
            </v-alert>
          </template>
          <template v-else>
            <p class="mb-3">
              {{ t('tvDialog.instructionsBefore') }}<strong>{{ tvPageUrlDisplay }}</strong>{{ t('tvDialog.instructionsAfter') }}
            </p>
            <v-text-field
              v-model="tvCodeInput"
              :label="t('tvDialog.codeLabel')"
              placeholder="A7K2"
              maxlength="4"
              variant="outlined"
              density="comfortable"
              hide-details
              class="mb-3 text-uppercase"
              @update:model-value="tvCodeInput = normalizeTvCode($event)"
              @keyup.enter="submitTvCode"
            />
            <v-alert v-if="tvError" type="error" variant="tonal" density="compact" class="mb-3">
              {{ tvError }}
            </v-alert>
          </template>
        </v-card-text>

        <v-card-actions class="d-flex flex-wrap justify-space-between ga-2 px-1 pt-1">
          <v-btn
            variant="text"
            color="primary"
            size="small"
            class="text-none"
            href="/tv"
            target="_blank"
            rel="noopener noreferrer"
          >
            <v-icon start size="16">mdi-open-in-new</v-icon>
            {{ t('tvDialog.openTvScreen') }}
          </v-btn>

          <div class="d-flex align-center ga-2">
            <v-btn variant="text" color="grey-darken-1" class="text-none" @click="showTvDialog = false">
              {{ t('tvDialog.close') }}
            </v-btn>
            <v-btn
              v-if="isTvConnected"
              color="error"
              variant="tonal"
              rounded="pill"
              class="text-none font-weight-bold px-4"
              @click="handleDisconnectTv"
            >
              {{ t('tvDialog.disconnect') }}
            </v-btn>
            <v-btn
              v-else
              color="primary"
              variant="flat"
              rounded="pill"
              class="text-white text-none font-weight-bold px-5"
              style="background-color: #2196F3 !important;"
              :loading="tvConnecting"
              :disabled="tvCodeInput.length !== 4 || tvConnecting"
              @click="submitTvCode"
            >
              {{ t('tvDialog.connect') }}
            </v-btn>
          </div>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-main class="d-flex flex-column" style="background: var(--tk-bg-app); min-height: 100vh;">
      <!-- Mobile / Small Tablet URL Bar attached directly under the white header (< 960px / md) -->
      <div
        v-if="authStore.isAuthenticated || route.path !== '/'"
        class="mobile-url-subbar d-flex d-md-none align-center ga-2 px-3 py-2"
      >
        <div class="header-yt-pill flex-grow-1 d-flex align-center">
          <input
            v-model="videosStore.youtubeUrlInput"
            type="url"
            :placeholder="t('home.urlPlaceholder')"
            class="header-yt-input"
            :disabled="videosStore.isProcessingUrl"
            @keyup.enter="submitHeaderUrl"
          />
          <button
            v-if="videosStore.youtubeUrlInput && !videosStore.isProcessingUrl"
            type="button"
            class="header-yt-clear"
            :title="t('common.clear')"
            @click="videosStore.youtubeUrlInput = ''"
          >
            ✕
          </button>
        </div>
        <v-btn
          icon
          color="primary"
          variant="flat"
          size="40"
          elevation="1"
          class="flex-shrink-0"
          style="background-color: #2196F3 !important;"
          :loading="videosStore.isProcessingUrl"
          :disabled="videosStore.isProcessingUrl"
          :title="t('home.analyzeTooltip')"
          @click="submitHeaderUrl"
        >
          <v-icon color="white" size="22">mdi-plus</v-icon>
        </v-btn>
      </div>

      <div class="flex-grow-1">
        <slot />
      </div>

      <!-- Legal Footer -->
      <footer class="legal-footer px-4 pt-1 pb-2 text-center">
        <div class="d-flex justify-center">
          <a
            href="https://www.youtube.com"
            target="_blank"
            rel="noopener noreferrer"
            class="yt-developed-link"
            aria-label="Developed with YouTube"
          >
            <img
              :src="isDark ? '/images/youtube/developed-with-youtube-sentence-case-light.png' : '/images/youtube/developed-with-youtube-sentence-case-dark.png'"
              alt="Developed with YouTube"
              width="230"
              height="82"
              class="yt-developed-badge"
            />
          </a>
        </div>
        <div class="d-flex flex-wrap justify-center align-center ga-2 text-caption" style="color: var(--tk-text-subtle);">
          <span>
            {{ t('footer.copyright') }}
            <a href="https://talkiz.com" target="_blank" rel="noopener noreferrer" class="legal-link">Talkiz</a>
          </span>
          <span class="d-none d-sm-inline">&bull;</span>
          <div class="d-flex flex-wrap justify-center align-center ga-3">
            <NuxtLink to="/cgu" class="legal-link">{{ t('footer.terms') }}</NuxtLink>
            <NuxtLink to="/confidentialite" class="legal-link">{{ t('footer.privacy') }}</NuxtLink>
            <NuxtLink to="/mentions-legales" class="legal-link">{{ t('footer.legal') }}</NuxtLink>
            <span class="d-inline-flex align-center ga-1 ml-1" style="color: #94a3b8;">
              <button
                type="button"
                class="footer-lang-btn"
                :class="{ 'footer-lang-btn--active': locale === 'fr' }"
                @click="setLocale('fr')"
              >
                FR
              </button>
              <span>/</span>
              <button
                type="button"
                class="footer-lang-btn"
                :class="{ 'footer-lang-btn--active': locale === 'en' }"
                @click="setLocale('en')"
              >
                EN
              </button>
            </span>
          </div>
        </div>
        <div class="mt-2 mx-auto" style="font-size: 11px; color: #94a3b8; max-width: 720px; line-height: 1.45;">
          {{ t('footer.disclaimer') }}
        </div>
      </footer>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useTheme } from 'vuetify'
import { useAuthStore } from '../../stores/auth'
import { useVideosStore } from '../../stores/videos'
import { setAccessToken } from '../services/api.js'
import videoService from '../services/video.service.js'
import AccountDialog from '../components/video/AccountDialog.vue'
import BillingDialog from '../components/video/BillingDialog.vue'
import { useTvRemote } from '../composables/useTvRemote.js'
import { useThemeMode } from '../composables/useThemeMode.js'

const PENDING_URL_KEY = 'talkiz_pending_youtube_url'

const supabase = useSupabaseClient()
const route = useRoute()
const authStore = useAuthStore()
const videosStore = useVideosStore()
const vuetifyTheme = useTheme()
const { effectiveTheme, isDark, toggleDarkMode } = useThemeMode()
const { startGoogleSignIn } = useGoogleDirectAuth()
const { t, locale, setLocale } = useI18n()

watch(
  effectiveTheme,
  (themeName) => {
    if (typeof vuetifyTheme.change === 'function') {
      vuetifyTheme.change(themeName)
    } else {
      vuetifyTheme.global.name.value = themeName
    }
  },
  { immediate: true }
)
const {
  tvRoomCode,
  isTvConnected,
  tvConnecting,
  tvError,
  showTvDialog,
  openTvDialog,
  normalizeTvCode,
  connectRemoteToTv,
  disconnectRemote,
} = useTvRemote()

const showAccountDialog = ref(false)
const avatarLoadError = ref(false)
const signingInGoogle = ref(false)
const tvCodeInput = ref('')

watch(() => authStore.avatarUrl, () => {
  avatarLoadError.value = false
})
const tvPageUrlDisplay = computed(() =>
  typeof window !== 'undefined'
    ? `${(window.location.host || 'Talkiz.TV').replace(/^talkiz\.tv$/i, 'Talkiz.TV')}/tv`
    : 'Talkiz.TV/tv'
)

watch(showTvDialog, (open) => {
  if (open) {
    tvCodeInput.value = tvRoomCode.value || ''
  }
})

watch(isTvConnected, (connected) => {
  if (connected) {
    showTvDialog.value = false
  }
})

const submitTvCode = async () => {
  if (tvCodeInput.value.length !== 4) return
  await connectRemoteToTv(supabase, tvCodeInput.value)
}

const handleDisconnectTv = async () => {
  await disconnectRemote(supabase)
  showTvDialog.value = false
}

const signInWithGoogleHeader = async () => {
  if (signingInGoogle.value) return
  // Preserve any YouTube URL already pasted in the top bar before redirecting to Google OAuth
  let typedUrl = (videosStore.youtubeUrlInput || '').trim()
  if (typedUrl && typeof localStorage !== 'undefined') {
    if (!typedUrl.startsWith('http://') && !typedUrl.startsWith('https://')) {
      typedUrl = 'https://' + typedUrl
    }
    if (videoService.isValidYoutubeUrl(typedUrl)) {
      localStorage.setItem(PENDING_URL_KEY, typedUrl)
    }
  }
  signingInGoogle.value = true
  try {
    const { error } = await startGoogleSignIn()
    if (error) {
      signingInGoogle.value = false
      navigateTo('/login')
    }
  } catch {
    signingInGoogle.value = false
    navigateTo('/login')
  }
}

const creditIconColor = computed(() => {
  const sec = authStore.liveRemainingSeconds
  if (sec === null) return 'success'
  if (sec <= 0) return 'error'
  if (sec < 300) return 'orange-darken-2'
  return 'success'
})

const creditTextColor = computed(() => {
  const sec = authStore.liveRemainingSeconds
  if (sec === null) return 'var(--tk-text-primary)'
  if (sec <= 0) return '#dc2626'
  if (sec < 300) return '#ea580c'
  return 'var(--tk-text-primary)'
})

const refreshCredits = () => {
  authStore.refreshCredits(supabase)
}

const goHome = () => {
  videosStore.clearActiveVideo()
}

const submitHeaderUrl = () => {
  if (route.path !== '/') {
    navigateTo('/')
  }
  videosStore.triggerUrlSubmit()
}

let authListener = null
let creditsRefreshInterval = null

onMounted(() => {
  const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
    if (event === 'SIGNED_OUT' || !session) {
      authStore.clearUser()
      videosStore.clearActiveVideo()
      const publicPaths = ['/', '/login', '/cgu', '/confidentialite', '/mentions-legales']
      if (!publicPaths.includes(route.path) && !route.path.startsWith('/auth')) {
        navigateTo('/')
      }
    } else if (session?.access_token) {
      setAccessToken(session.access_token)
    }
  })
  authListener = data.subscription

  // Silently refresh remaining conversation time every 30 seconds while tab is visible (pause during live session to keep 1s ticks monotonic)
  creditsRefreshInterval = setInterval(() => {
    if (authStore.isAuthenticated && !authStore.isVoiceSessionActive && typeof document !== 'undefined' && !document.hidden) {
      authStore.refreshCredits(supabase, { silent: true })
    }
  }, 30000)
})

onUnmounted(() => {
  if (authListener) authListener.unsubscribe()
  if (creditsRefreshInterval) {
    clearInterval(creditsRefreshInterval)
    creditsRefreshInterval = null
  }
})
</script>

<style scoped>
.brand-link {
  gap: 0.5rem;
  min-width: 0;
}

.brand-icon {
  height: 34px;
  width: 34px;
  border-radius: 8.5px;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  display: block;
}

.brand-beta-badge {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--tk-text-accent);
  background: var(--tk-bg-accent-soft);
  border: 1px solid var(--tk-border-accent);
  border-radius: 6px;
  padding: 2px 6px;
  line-height: 1.3;
  align-self: center;
  flex-shrink: 0;
}

.brand-wordmark {
  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-size: 1.5rem;
  line-height: 1.75rem;
  font-weight: 700;
  color: #3b82f6;
  letter-spacing: -0.025em;
  white-space: nowrap;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.brand-tld {
  color: #E51919;
}

.mobile-url-subbar {
  background: var(--tk-bg-surface);
  border-bottom: 1px solid var(--tk-border);
  position: sticky;
  top: 64px;
  z-index: 10;
}

.header-yt-pill {
  background: var(--tk-bg-elevated);
  border: 1.5px solid var(--tk-border-strong);
  border-radius: 12px;
  height: 38px;
  padding: 0 12px;
  min-width: 0;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.header-yt-pill:focus-within {
  background: var(--tk-bg-surface);
  border-color: #2196F3;
  box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.14);
}

.header-yt-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 0.9rem;
  color: var(--tk-text-primary);
  background: transparent;
  min-width: 0;
}

.header-yt-input::placeholder {
  color: var(--tk-text-placeholder);
}

.header-yt-clear {
  border: none;
  background: transparent;
  color: var(--tk-text-subtle);
  font-size: 14px;
  cursor: pointer;
  padding: 3px 5px;
  line-height: 1;
  border-radius: 50%;
}

.header-yt-clear:hover {
  color: var(--tk-text-primary);
  background: var(--tk-border);
}

.legal-footer {
  border-top: 1px solid var(--tk-border);
  background-color: var(--tk-bg-surface);
  padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px)) !important;
}

.yt-developed-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;
  text-decoration: none;
  transition: opacity 0.15s ease;
}

.yt-developed-link:hover {
  opacity: 0.82;
}

.yt-developed-badge {
  height: 82px;
  width: auto;
  aspect-ratio: 700 / 250;
  display: block;
}

.legal-link {
  color: var(--tk-text-subtle);
  text-decoration: none;
  transition: color 0.15s ease;
}

.legal-link:hover {
  color: #2196F3;
  text-decoration: underline;
}

.footer-lang-btn {
  border: none;
  background: transparent;
  padding: 0 2px;
  font-size: inherit;
  font-weight: 600;
  color: var(--tk-text-placeholder);
  cursor: pointer;
}

.footer-lang-btn--active,
.footer-lang-btn:hover {
  color: #2196F3;
}

.header-google-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 36px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid var(--tk-border-strong);
  background: var(--tk-bg-surface);
  color: var(--tk-text-primary);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.header-google-label-short {
  display: none;
}

.header-google-btn:hover:not(:disabled) {
  background: var(--tk-bg-elevated);
  border-color: var(--tk-text-placeholder);
  box-shadow: var(--tk-shadow-sm);
}

.header-google-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 420px) {
  .header-google-btn {
    height: 34px;
    padding: 0 10px;
    font-size: 0.8rem;
    gap: 6px;
  }

  .header-google-label-full {
    display: none;
  }

  .header-google-label-short {
    display: inline;
  }

  .brand-wordmark {
    font-size: 1.15rem;
  }
}

@media (min-width: 600px) {
  .brand-link {
    gap: 0.75rem;
  }

  .brand-icon {
    height: 2.5rem;
    width: 2.5rem;
    border-radius: 10px;
  }

  .brand-wordmark {
    font-size: 1.875rem;
    line-height: 2.25rem;
  }
}

.credits-time-value {
  font-variant-numeric: tabular-nums;
}

.credits-pill {
  background: var(--tk-bg-muted);
  border: 1px solid var(--tk-border);
  transition: border-color 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease;
}

.credits-pill--active {
  background: var(--tk-bg-accent-soft);
  border-color: #60a5fa;
  box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.14);
}

.credits-live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
  flex-shrink: 0;
  animation: credits-live-pulse 1.3s ease-in-out infinite;
}

.credits-timer-tick {
  animation: credits-timer-tick 1.6s ease-in-out infinite;
}

@keyframes credits-live-pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.45);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.25);
    box-shadow: 0 0 0 4px rgba(16, 185, 129, 0);
  }
}

@keyframes credits-timer-tick {
  0%, 100% {
    transform: scale(1) rotate(0deg);
  }
  25% {
    transform: scale(1.12) rotate(-8deg);
  }
  75% {
    transform: scale(1.12) rotate(8deg);
  }
}
</style>
