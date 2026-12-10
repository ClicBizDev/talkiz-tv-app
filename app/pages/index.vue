<template>
  <div class="d-flex flex-column align-center px-3 py-4 px-sm-5 py-sm-6" style="min-height: calc(100vh - 64px);">
    <!-- Compact Second Screen / TV Connected Banner (when browsing videos) -->
    <div
      v-if="!initializingAuth && isTvConnected && !videosStore.activeVideo"
      class="w-100 d-flex flex-wrap align-center justify-space-between ga-2 px-4 py-2 mb-4 rounded-xl"
      style="max-width: 1180px; background: var(--tk-tv-banner-bg); border: 1px solid var(--tk-tv-banner-border); color: var(--tk-tv-banner-text);"
    >
      <div class="d-flex align-center ga-2 text-body-2 font-weight-medium">
        <v-icon size="18" color="primary">mdi-cast-connected</v-icon>
        <span>{{ t('tvBanner.active', { code: tvRoomCode }) }}</span>
      </div>
      <v-btn
        size="x-small"
        variant="tonal"
        color="primary"
        rounded="pill"
        class="text-none font-weight-bold"
        @click="disconnectRemote(supabase)"
      >
        {{ t('tvBanner.disconnect') }}
      </v-btn>
    </div>

    <!-- Initializing session check -->
    <div v-if="initializingAuth" class="d-flex align-center justify-center mt-16">
      <v-progress-circular indeterminate color="#2196F3" size="40" width="4" />
    </div>

    <!-- ==================== PUBLIC LANDING PAGE (LOGGED OUT) ==================== -->
    <template v-else-if="!authStore.isAuthenticated">
      <PublicLanding
        v-model:youtubeUrl="youtubeUrl"
        :errorMsg="errorMsg"
        :recentVideos="recentVideos"
        :signingIn="signingInGuest"
        :isProcessing="processing"
        @clear-error="errorMsg = ''"
        @submit-url="handleGuestSubmit"
        @select-video="selectRecentVideoAsGuest"
        @sign-in="triggerGoogleSignIn"
      />
    </template>

    <!-- ==================== AUTHENTICATED WORKSPACE ==================== -->
    <template v-else>
      <!-- Alerts (URL bar is in the white top header above) -->
      <div v-if="infoMsg || errorMsg" class="w-100 mb-3" style="max-width: 720px;">
        <v-alert
          v-if="infoMsg"
          type="info"
          variant="tonal"
          density="compact"
          closable
          class="mb-2 w-100"
          @click:close="infoMsg = ''"
        >
          {{ infoMsg }}
        </v-alert>

        <v-alert
          v-if="errorMsg"
          type="error"
          variant="tonal"
          density="compact"
          closable
          class="w-100"
          @click:close="errorMsg = ''"
        >
          {{ errorMsg }}
        </v-alert>
      </div>

      <!-- 1. Processing State -->
      <div
        v-if="processing"
        class="d-flex flex-column align-center text-center mt-6 w-100"
        style="max-width: 520px;"
      >
        <v-card class="pa-5 pa-sm-8 w-100 rounded-xl d-flex flex-column align-center" elevation="1" style="border: 1px solid var(--tk-border); background: var(--tk-bg-surface);">
          <div class="text-h6 font-weight-bold mb-5" style="letter-spacing: 0.04em; color: var(--tk-text-primary);">
            {{ t('home.processingTitle') }}
          </div>

          <v-progress-circular
            indeterminate
            color="#2196F3"
            size="52"
            width="4"
            class="mb-5"
          />

          <div
            class="px-3 py-2 rounded-pill d-inline-flex align-center mb-4"
            style="background: var(--tk-bg-elevated); border: 1px solid var(--tk-border); max-width: 100%;"
          >
            <v-icon size="18" color="#ff0000" class="mr-2 flex-shrink-0">mdi-youtube</v-icon>
            <span class="text-caption font-weight-medium text-truncate" style="color: var(--tk-text-secondary); max-width: 70vw;">
              {{ processingUrl }}
            </span>
          </div>

          <div class="text-body-2 font-weight-medium" style="color: var(--tk-text-secondary);">
            {{ processingPhase }}
            <span v-if="elapsedSec > 0" style="color: var(--tk-text-placeholder); font-weight: 400;">
              — {{ formatElapsed(elapsedSec) }}
            </span>
          </div>

          <div v-if="processingSubDetail" class="text-caption mt-2" style="color: var(--tk-text-subtle); max-width: 440px;">
            {{ processingSubDetail }}
          </div>

          <v-btn
            variant="outlined"
            color="error"
            size="small"
            rounded="pill"
            class="mt-5 text-none px-4"
            :loading="cancelling"
            :disabled="cancelling"
            @click="handleCancelAnalysis"
          >
            <v-icon start size="16">mdi-close-circle-outline</v-icon>
            {{ cancelling ? t('home.cancelling') : t('home.cancelAnalysis') }}
          </v-btn>
        </v-card>
      </div>

      <!-- Loading selected video -->
      <div v-else-if="videosStore.loadingActiveVideo" class="d-flex flex-column align-center justify-center mt-12">
        <v-progress-circular indeterminate color="#2196F3" size="44" width="4" />
        <div class="text-caption text-grey-darken-1 mt-3">{{ t('home.loadingPlayer') }}</div>
      </div>

      <!-- 2. ACTIVE VIDEO / AGENT MODE (3-column desktop | stacked responsive on narrow) -->
      <template v-else-if="videosStore.activeVideo">
        <div class="w-100">
          <VideoPlayerCard
            :project="videosStore.activeVideo"
            :creditsDepleted="!authStore.hasCredits"
            :autoStartAgent="autoStartAgent"
            @auto-started="autoStartAgent = false"
            @conversation-ended="onConversationEnded"
            @close-video="videosStore.clearActiveVideo()"
          >
            <template #sidebar>
              <div class="my-videos-sidebar rounded-xl pa-3">
                <div class="d-flex align-center justify-space-between mb-3 px-1">
                  <div class="d-flex align-center ga-2">
                    <v-icon size="18" color="primary">mdi-playlist-play</v-icon>
                    <span class="text-subtitle-2 font-weight-bold" style="color: var(--tk-text-primary);">
                      {{ t('nav.myVideos') }}
                    </span>
                    <v-chip size="x-small" color="primary" variant="tonal" class="font-weight-bold">
                      {{ videosStore.videos.length }}
                    </v-chip>
                  </div>
                </div>

                <div class="my-videos-search-wrap mb-3">
                  <v-icon size="16" class="my-videos-search-icon">mdi-magnify</v-icon>
                  <input
                    v-model="myVideosSearch"
                    type="text"
                    :placeholder="t('drawer.searchPlaceholder')"
                    class="my-videos-search-input"
                  />
                  <button
                    v-if="myVideosSearch"
                    type="button"
                    class="my-videos-search-clear"
                    :title="t('common.clear')"
                    @click="myVideosSearch = ''"
                  >
                    ✕
                  </button>
                </div>

                <div v-if="filteredMyVideos.length === 0" class="text-caption text-grey text-center py-4">
                  {{ t('drawer.emptySearch') }}
                </div>

                <div v-else class="my-videos-list">
                  <div
                    v-for="v in filteredMyVideos"
                    :key="v.proj_uid"
                    class="sidebar-video-item"
                    :class="{ 'sidebar-video-item--active': videosStore.activeVideo?.proj_uid === v.proj_uid }"
                    @click="selectUserVideo(v)"
                  >
                    <div class="sidebar-thumb-box">
                      <img
                        v-if="getVideoThumbnail(v)"
                        :src="getVideoThumbnail(v)"
                        :alt="v.proj_youtube_title || v.proj_name"
                        loading="lazy"
                        class="sidebar-thumb-img"
                      />
                      <div v-else class="sidebar-thumb-fallback">
                        <v-icon size="20" color="white">mdi-play</v-icon>
                      </div>
                      <button
                        type="button"
                        class="card-delete-btn"
                        :title="t('drawer.deleteTooltip')"
                        @click.stop="confirmDeleteVideo(v)"
                      >
                        <v-icon size="15" color="white">mdi-delete-outline</v-icon>
                      </button>
                      <span
                        v-if="getProjectMastery(v.proj_uid, locale === 'fr')"
                        class="mastery-thumb-badge"
                        :style="{ backgroundColor: getProjectMastery(v.proj_uid, locale === 'fr').bestTier.pillBg }"
                        :title="getProjectMastery(v.proj_uid, locale === 'fr').bestTier.label"
                      >
                        {{ getProjectMastery(v.proj_uid, locale === 'fr').bestTier.icon }} {{ getProjectMastery(v.proj_uid, locale === 'fr').bestScore }}%
                      </span>
                    </div>
                    <div class="sidebar-video-title">
                      {{ v.proj_youtube_title || v.proj_name || 'YouTube Video' }}
                    </div>
                  </div>
                </div>
              </div>
            </template>

            <template v-if="recentVideos.length > 0" #suggestions>
              <div class="player-suggestions-section mt-2 mb-6">
                <h2 class="text-subtitle-1 font-weight-bold d-flex align-center ga-2 mb-3 px-1" style="color: var(--tk-text-primary);">
                  <v-icon size="20" color="primary">mdi-compass-outline</v-icon>
                  <span>{{ t('home.suggestionsTitle') }}</span>
                </h2>
                <div class="suggestions-auto-grid">
                  <v-card
                    v-for="vid in recentVideos"
                    :key="vid.videoId"
                    class="recent-video-card h-100 d-flex flex-column rounded-xl overflow-hidden"
                    elevation="1"
                    @click="selectSuggestionAsUser(vid)"
                  >
                    <div class="recent-thumb-wrapper">
                      <img :src="vid.thumbnail" :alt="vid.title" loading="lazy" class="recent-thumb-img" />
                      <div class="recent-play-overlay">
                        <v-icon color="white" size="34">mdi-play-circle</v-icon>
                      </div>
                    </div>
                    <div class="pa-3 d-flex flex-column flex-grow-1 justify-space-between">
                      <div class="recent-video-title font-weight-semibold mb-1">{{ vid.title }}</div>
                      <div v-if="vid.createdAt" class="text-caption text-grey-darken-1">{{ formatVideoDate(vid.createdAt) }}</div>
                    </div>
                  </v-card>
                </div>
              </div>
            </template>
          </VideoPlayerCard>
        </div>
      </template>

      <!-- 3. AUTHENTICATED USER HOMEPAGE -->
      <div v-else-if="videosStore.videos.length > 0" class="home-workspace-2col w-100">
        <!-- Left column: My Videos sorted newest-first -->
        <div class="home-col-my-videos">
          <div class="my-videos-sidebar rounded-xl pa-3">
            <div class="d-flex align-center justify-space-between mb-3 px-1">
              <div class="d-flex align-center ga-2">
                <v-icon size="18" color="primary">mdi-playlist-play</v-icon>
                <span class="text-subtitle-2 font-weight-bold" style="color: var(--tk-text-primary);">
                  {{ t('nav.myVideos') }}
                </span>
                <v-chip size="x-small" color="primary" variant="tonal" class="font-weight-bold">
                  {{ videosStore.videos.length }}
                </v-chip>
              </div>
            </div>

            <div class="my-videos-search-wrap mb-3">
              <v-icon size="16" class="my-videos-search-icon">mdi-magnify</v-icon>
              <input
                v-model="myVideosSearch"
                type="text"
                :placeholder="t('drawer.searchPlaceholder')"
                class="my-videos-search-input"
              />
              <button
                v-if="myVideosSearch"
                type="button"
                class="my-videos-search-clear"
                :title="t('common.clear')"
                @click="myVideosSearch = ''"
              >
                ✕
              </button>
            </div>

            <div v-if="filteredMyVideos.length === 0" class="text-caption text-grey text-center py-4">
              {{ t('drawer.emptySearch') }}
            </div>

            <div v-else class="my-videos-list">
              <div
                v-for="v in filteredMyVideos"
                :key="v.proj_uid"
                class="sidebar-video-item"
                @click="selectUserVideo(v)"
              >
                <div class="sidebar-thumb-box">
                  <img
                    v-if="getVideoThumbnail(v)"
                    :src="getVideoThumbnail(v)"
                    :alt="v.proj_youtube_title || v.proj_name"
                    loading="lazy"
                    class="sidebar-thumb-img"
                  />
                  <div v-else class="sidebar-thumb-fallback">
                    <v-icon size="20" color="white">mdi-play</v-icon>
                  </div>
                  <button
                    type="button"
                    class="card-delete-btn"
                    :title="t('drawer.deleteTooltip')"
                    @click.stop="confirmDeleteVideo(v)"
                  >
                    <v-icon size="15" color="white">mdi-delete-outline</v-icon>
                  </button>
                  <span
                    v-if="getProjectMastery(v.proj_uid, locale === 'fr')"
                    class="mastery-thumb-badge"
                    :style="{ backgroundColor: getProjectMastery(v.proj_uid, locale === 'fr').bestTier.pillBg }"
                    :title="getProjectMastery(v.proj_uid, locale === 'fr').bestTier.label"
                  >
                    {{ getProjectMastery(v.proj_uid, locale === 'fr').bestTier.icon }} {{ getProjectMastery(v.proj_uid, locale === 'fr').bestScore }}%
                  </span>
                </div>
                <div class="sidebar-video-title">
                  {{ v.proj_youtube_title || v.proj_name || 'YouTube Video' }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right column: Community suggestions (or compact welcome hint) -->
        <div class="home-col-main">
          <div v-if="recentVideos.length > 0" class="mb-8">
            <div class="d-flex align-center justify-space-between mb-3 px-1">
              <h2 class="text-subtitle-1 font-weight-bold d-flex align-center ga-2" style="color: var(--tk-text-primary);">
                <v-icon size="20" color="primary">mdi-compass-outline</v-icon>
                <span>{{ t('home.suggestionsTitle') }}</span>
              </h2>
            </div>

            <v-row dense>
              <v-col
                v-for="vid in recentVideos"
                :key="vid.videoId"
                cols="12"
                sm="6"
                md="4"
                lg="4"
                xl="3"
                class="pa-2"
              >
                <v-card
                  class="recent-video-card h-100 d-flex flex-column rounded-xl overflow-hidden"
                  elevation="1"
                  @click="selectSuggestionAsUser(vid)"
                >
                  <div class="recent-thumb-wrapper">
                    <img
                      :src="vid.thumbnail"
                      :alt="vid.title"
                      loading="lazy"
                      class="recent-thumb-img"
                    />
                    <div class="recent-play-overlay">
                      <v-icon color="white" size="34">mdi-play-circle</v-icon>
                    </div>
                  </div>
                  <div class="pa-3 d-flex flex-column flex-grow-1 justify-space-between">
                    <div class="recent-video-title font-weight-semibold mb-2">
                      {{ vid.title }}
                    </div>
                    <div v-if="vid.createdAt" class="text-caption text-grey-darken-1">
                      {{ formatVideoDate(vid.createdAt) }}
                    </div>
                  </div>
                </v-card>
              </v-col>
            </v-row>
          </div>

          <div v-else class="d-flex flex-column align-center text-center my-8 px-3">
            <h1 class="text-h5 text-sm-h4 font-weight-bold mb-2" style="color: var(--tk-text-primary);">
              {{ t('home.welcomeTitle') }}
            </h1>
            <p class="text-body-2 text-grey-darken-2 mb-0" style="max-width: 520px; line-height: 1.55;">
              {{ t('home.welcomeSubtitleBefore') }}
              <span class="inline-plus-btn" aria-hidden="true">+</span>.
            </p>
          </div>
        </div>
      </div>

      <!-- Empty account (0 videos): centered welcome prompt + community suggestions -->
      <div v-else class="w-100" style="max-width: 1180px;">
        <div class="d-flex flex-column align-center text-center my-6 px-3">
          <h1 class="text-h5 text-sm-h4 font-weight-bold mb-2" style="color: var(--tk-text-primary);">
            {{ t('home.welcomeTitle') }}
          </h1>
          <p class="text-body-2 text-grey-darken-2 mb-0" style="max-width: 520px; line-height: 1.55;">
            {{ t('home.welcomeSubtitleBefore') }}
            <span class="inline-plus-btn" aria-hidden="true">+</span>.
          </p>
        </div>

        <div v-if="recentVideos.length > 0" class="mb-8">
          <div class="d-flex align-center justify-space-between mb-3 px-1">
            <h2 class="text-subtitle-1 font-weight-bold d-flex align-center ga-2" style="color: var(--tk-text-primary);">
              <v-icon size="20" color="primary">mdi-compass-outline</v-icon>
              <span>{{ t('home.suggestionsTitle') }}</span>
            </h2>
          </div>

          <v-row dense>
            <v-col
              v-for="vid in recentVideos"
              :key="vid.videoId"
              cols="12"
              sm="6"
              md="4"
              lg="3"
              class="pa-2"
            >
              <v-card
                class="recent-video-card h-100 d-flex flex-column rounded-xl overflow-hidden"
                elevation="1"
                @click="selectSuggestionAsUser(vid)"
              >
                <div class="recent-thumb-wrapper">
                  <img
                    :src="vid.thumbnail"
                    :alt="vid.title"
                    loading="lazy"
                    class="recent-thumb-img"
                  />
                  <div class="recent-play-overlay">
                    <v-icon color="white" size="34">mdi-play-circle</v-icon>
                  </div>
                </div>
                <div class="pa-3 d-flex flex-column flex-grow-1 justify-space-between">
                  <div class="recent-video-title font-weight-semibold mb-2">
                    {{ vid.title }}
                  </div>
                  <div v-if="vid.createdAt" class="text-caption text-grey-darken-1">
                    {{ formatVideoDate(vid.createdAt) }}
                  </div>
                </div>
              </v-card>
            </v-col>
          </v-row>
        </div>
      </div>
    </template>

    <!-- Delete confirmation dialog (for Column 1 & Homepage cards) -->
    <v-dialog v-model="deleteDialog" max-width="380" width="calc(100% - 24px)">
      <v-card rounded="xl" class="pa-2">
        <v-card-title class="text-subtitle-1 font-weight-bold">
          {{ t('drawer.deleteModalTitle') }}
        </v-card-title>
        <v-card-text class="text-body-2 text-grey-darken-1">
          {{ t('drawer.deleteModalBodyBefore') }}<strong>{{ videoToDelete?.proj_youtube_title || videoToDelete?.proj_name }}</strong>{{ t('drawer.deleteModalBodyAfter') }}
        </v-card-text>
        <v-card-actions class="justify-end ga-2">
          <v-btn variant="text" @click="deleteDialog = false">{{ t('common.cancel') }}</v-btn>
          <v-btn color="error" variant="flat" :loading="deletingVideo" @click="executeDeleteVideo">
            {{ t('common.delete') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { useVideosStore } from '../../stores/videos'
import videoService from '../services/video.service.js'
import VideoPlayerCard from '../components/video/VideoPlayerCard.vue'
import PublicLanding from '../components/landing/PublicLanding.vue'
import { useQuizMastery } from '../composables/useQuizMastery.js'
import { useTvRemote } from '../composables/useTvRemote.js'

const PENDING_URL_KEY = 'talkiz_pending_youtube_url'

const supabase = useSupabaseClient()
const authStore = useAuthStore()
const videosStore = useVideosStore()
const { getProjectMastery } = useQuizMastery()
const { tvRoomCode, isTvConnected, normalizeTvCode, getSavedTvCode, connectRemoteToTv, disconnectRemote } = useTvRemote()
const { t, locale } = useI18n()

const initializingAuth = ref(true)
const signingInGuest = ref(false)
const autoStartAgent = ref(false)
const deleteDialog = ref(false)
const videoToDelete = ref(null)
const deletingVideo = ref(false)
const myVideosSearch = ref('')

const confirmDeleteVideo = (v) => {
  videoToDelete.value = v
  deleteDialog.value = true
}

const executeDeleteVideo = async () => {
  if (!videoToDelete.value || !authStore.clientUid) return
  deletingVideo.value = true
  await videosStore.deleteVideo(authStore.clientUid, videoToDelete.value.proj_uid)
  deletingVideo.value = false
  deleteDialog.value = false
  videoToDelete.value = null
}

const youtubeUrl = computed({
  get: () => videosStore.youtubeUrlInput,
  set: (v) => { videosStore.youtubeUrlInput = v },
})
const userYoutubeIds = computed(() => {
  const ids = new Set()
  for (const v of videosStore.videos) {
    const id = videoService.extractYoutubeId(v?.proj_youtube_url || '')
    if (id) ids.add(id)
  }
  return ids
})

const recentVideos = computed(() => {
  if (!authStore.isAuthenticated || userYoutubeIds.value.size === 0) {
    return videosStore.recentVideos
  }
  return videosStore.recentVideos.filter((vid) => !userYoutubeIds.value.has(vid?.videoId))
})

const sortedMyVideos = computed(() => {
  return [...videosStore.videos].sort((a, b) => {
    const tA = Date.parse(a?.proj_updated_date || a?.proj_created_date || 0) || 0
    const tB = Date.parse(b?.proj_updated_date || b?.proj_created_date || 0) || 0
    return tB - tA
  })
})

const filteredMyVideos = computed(() => {
  const q = myVideosSearch.value.trim().toLowerCase()
  if (!q) return sortedMyVideos.value
  return sortedMyVideos.value.filter((v) => {
    const title = (v?.proj_youtube_title || v?.proj_name || '').toLowerCase()
    return title.includes(q)
  })
})

const getVideoThumbnail = (v) => {
  const id = videoService.extractYoutubeId(v?.proj_youtube_url || '')
  return id ? `https://img.youtube.com/vi/${id}/mqdefault.jpg` : ''
}

const scrollToTop = (smooth = true) => {
  if (typeof window === 'undefined') return
  try {
    if (smooth) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
    } else {
      window.scrollTo(0, 0)
      if (document?.documentElement) document.documentElement.scrollTop = 0
      if (document?.body) document.body.scrollTop = 0
    }
  } catch {
    window.scrollTo(0, 0)
  }
}

const ensureTopAfterRender = async () => {
  await nextTick()
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(() => scrollToTop(false))
  } else {
    scrollToTop(false)
  }
}

const selectUserVideo = async (v) => {
  if (!v?.proj_uid) return
  clearInfoTimer()
  infoMsg.value = ''
  errorMsg.value = ''
  autoStartAgent.value = false
  scrollToTop(true)
  await videosStore.selectVideo(v.proj_uid)
  await ensureTopAfterRender()
}

const selectSuggestionAsUser = (vid) => {
  if (!vid?.youtubeUrl) return
  scrollToTop(true)
  youtubeUrl.value = vid.youtubeUrl
  handleAddVideo({ silentIfExisting: true })
}
const errorMsg = ref('')
const infoMsg = ref('')
const processing = ref(false)
const cancelling = ref(false)
const processingUrl = ref('')
const processingPhase = ref('')
const processingSubDetail = ref('')
const elapsedSec = ref(0)

let elapsedTimer = null
let infoAutoClearTimer = null
let isUnmounted = false
let activeTaskId = null
let activeProjUid = null
let cancelledByUser = false

const clearInfoTimer = () => {
  if (infoAutoClearTimer) {
    clearTimeout(infoAutoClearTimer)
    infoAutoClearTimer = null
  }
}

const showTemporaryInfo = (msg, durationMs = 4000) => {
  clearInfoTimer()
  infoMsg.value = msg
  infoAutoClearTimer = setTimeout(() => {
    infoAutoClearTimer = null
    if (!isUnmounted) {
      infoMsg.value = ''
    }
  }, durationMs)
}

const stopTimers = () => {
  clearInfoTimer()
  if (elapsedTimer) {
    clearInterval(elapsedTimer)
    elapsedTimer = null
  }
}

const startTimer = () => {
  stopTimers()
  elapsedSec.value = 0
  const startedAt = Date.now()
  elapsedTimer = setInterval(() => {
    elapsedSec.value = Math.round((Date.now() - startedAt) / 1000)
  }, 1000)
}

const formatElapsed = (sec) => {
  if (sec < 60) return `${sec}s`
  const min = Math.floor(sec / 60)
  const s = sec % 60
  if (min < 60) return `${min}min ${s}s`
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${h}h ${m}min`
}

const formatVideoDate = (rawDate) => {
  if (!rawDate) return ''
  try {
    const d = new Date(rawDate)
    if (Number.isNaN(d.getTime())) return ''
    return new Intl.DateTimeFormat(locale.value === 'fr' ? 'fr-FR' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(d)
  } catch {
    return ''
  }
}

const clearInput = () => {
  youtubeUrl.value = ''
  errorMsg.value = ''
  infoMsg.value = ''
}

const { startGoogleSignIn } = useGoogleDirectAuth()

const triggerGoogleSignIn = async () => {
  if (signingInGuest.value) return
  signingInGuest.value = true
  try {
    const { error } = await startGoogleSignIn()
    if (error) {
      signingInGuest.value = false
      navigateTo('/login')
    }
  } catch {
    signingInGuest.value = false
    navigateTo('/login')
  }
}

const handleGuestSubmit = async () => {
  errorMsg.value = ''
  let ytUrl = youtubeUrl.value.trim()
  if (ytUrl) {
    if (!ytUrl.startsWith('http://') && !ytUrl.startsWith('https://')) {
      ytUrl = 'https://' + ytUrl
      youtubeUrl.value = ytUrl
    }
    if (!videoService.isValidYoutubeUrl(ytUrl)) {
      errorMsg.value = t('home.errors.invalidUrl')
      return
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PENDING_URL_KEY, ytUrl)
    }
  }
  await triggerGoogleSignIn()
}

const selectRecentVideoAsGuest = async (vid) => {
  if (vid?.youtubeUrl && typeof localStorage !== 'undefined') {
    localStorage.setItem(PENDING_URL_KEY, vid.youtubeUrl)
  }
  await triggerGoogleSignIn()
}

const getBrowserLanguage = () => {
  if (typeof navigator !== 'undefined' && navigator.language) {
    const lang = navigator.language.split('-')[0]
    if (lang && lang.length === 2) return lang
  }
  return 'en'
}

const waitForYoutubeTask = async (taskId) => {
  let consecutiveErrors = 0
  while (!isUnmounted && !cancelledByUser) {
    await new Promise((resolve) => setTimeout(resolve, 2500))
    if (isUnmounted || cancelledByUser) throw new Error('Cancelled')
    try {
      const task = await videoService.getYoutubeTaskStatus(taskId)
      consecutiveErrors = 0
      if (!task) continue

      if (task.status === 'cancelled') {
        throw new Error('Cancelled')
      }
      const isEngineInternalPhase = /(embedding|vector|\brag\b|chunks?\s+indexed|vanity\s*url|suggested\s+questions|indexing\s+timestamped)/i.test(task.phase || '')
      if (task.phase && task.status === 'running' && !isEngineInternalPhase) {
        processingPhase.value = task.phase
        processingSubDetail.value = task.detail || ''
      }
      if (task.status === 'completed') {
        return task
      }
      if (task.status === 'error') {
        throw new Error(task.error || 'Failed to analyze YouTube video.')
      }
    } catch (pollErr) {
      if (pollErr.message === 'Cancelled') throw pollErr
      if (pollErr.response?.status === 404) {
        throw new Error(t('home.errors.taskExpired'))
      }
      if (!pollErr.response && pollErr.message && !/network|timeout|fetch/i.test(pollErr.message)) {
        throw pollErr
      }
      consecutiveErrors++
      if (consecutiveErrors >= 6) {
        throw new Error(t('home.errors.connectionLost'))
      }
    }
  }
  throw new Error('Cancelled')
}

const handleCancelAnalysis = async () => {
  if (!processing.value || cancelling.value) return
  cancelling.value = true
  cancelledByUser = true
  stopTimers()

  const taskToCancel = activeTaskId
  const projToDelete = activeProjUid
  const clientUid = authStore.clientUid

  activeTaskId = null
  activeProjUid = null

  try {
    if (taskToCancel) {
      await videoService.cancelYoutubeTask(taskToCancel).catch(() => {})
    }
    if (projToDelete && clientUid) {
      await videoService.removeVideo(clientUid, projToDelete).catch(() => {})
    }
  } finally {
    cancelling.value = false
    processing.value = false
    processingSubDetail.value = ''
    infoMsg.value = t('home.analysisCancelled')
  }
}

const handleAddVideo = async ({ silentIfExisting = false } = {}) => {
  if (processing.value) return
  clearInfoTimer()
  errorMsg.value = ''
  infoMsg.value = ''
  cancelledByUser = false
  activeTaskId = null
  activeProjUid = null

  let ytUrl = youtubeUrl.value.trim()
  if (!ytUrl) {
    errorMsg.value = t('home.errors.emptyUrl')
    return
  }
  if (!ytUrl.startsWith('http://') && !ytUrl.startsWith('https://')) {
    ytUrl = 'https://' + ytUrl
    youtubeUrl.value = ytUrl
  }
  if (!videoService.isValidYoutubeUrl(ytUrl)) {
    errorMsg.value = t('home.errors.invalidUrl')
    return
  }

  const clientUid = authStore.clientUid
  if (!clientUid) {
    errorMsg.value = t('home.errors.sessionExpired')
    return
  }

  // Prevent duplicate scraping: if this video ID is already in My Videos, open it directly
  const targetVideoId = videoService.extractYoutubeId(ytUrl)
  if (targetVideoId) {
    if (videosStore.videos.length === 0) {
      await videosStore.fetchVideos(clientUid)
    }
    const existing = videosStore.videos.find(
      (v) => videoService.extractYoutubeId(v.proj_youtube_url || '') === targetVideoId
    )
    if (existing) {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(PENDING_URL_KEY)
      }
      if (!silentIfExisting) {
        showTemporaryInfo(t('home.alreadyExists'), 4000)
      }
      youtubeUrl.value = ''
      autoStartAgent.value = true
      await videosStore.selectVideo(existing.proj_uid)
      await ensureTopAfterRender()
      return
    }
  }

  // Enforce Free-tier limit (max 5 videos; unlimited on paid plans)
  if (!authStore.isPaidPlan && videosStore.videos.length >= (authStore.maxVideos || 5)) {
    errorMsg.value = t('home.errors.videoLimitReached', { max: authStore.maxVideos || 5 })
    return
  }

  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(PENDING_URL_KEY)
  }
  processing.value = true
  processingUrl.value = ytUrl
  processingPhase.value = t('home.phases.creatingProfile')
  processingSubDetail.value = t('home.phases.configuringRules')
  startTimer()

  const lang = getBrowserLanguage()
  let createdProjUid = null

  try {
    const createRes = await videoService.createYoutubeProject({
      clientUid,
      language: lang,
      projectName: 'YouTube Video',
    })

    if (cancelledByUser) {
      if (createRes?.results?.proj_uid) {
        videoService.removeVideo(clientUid, createRes.results.proj_uid).catch(() => {})
      }
      return
    }

    if (!createRes?.success || !createRes?.results?.proj_uid) {
      throw new Error(t('home.errors.createProjectFailed'))
    }

    const projUid = createRes.results.proj_uid
    createdProjUid = projUid
    activeProjUid = projUid

    processingPhase.value = t('home.phases.connectingYoutube')
    processingSubDetail.value = t('home.phases.checkingDuration')

    const ytRes = await videoService.startYoutubeAnalysis({
      projectUid: projUid,
      clientUid,
      youtubeUrl: ytUrl,
    })

    let ytFinalResult = ytRes?.results || {}
    if (ytFinalResult.taskId) {
      activeTaskId = ytFinalResult.taskId
      if (cancelledByUser) {
        videoService.cancelYoutubeTask(activeTaskId).catch(() => {})
        videoService.removeVideo(clientUid, projUid).catch(() => {})
        return
      }
      ytFinalResult = await waitForYoutubeTask(ytFinalResult.taskId)
    }

    if (cancelledByUser) return

    autoStartAgent.value = true
    await Promise.all([
      videosStore.fetchVideos(clientUid),
      videosStore.selectVideo(projUid),
    ])
    if (
      videosStore.activeVideo?.proj_uid === projUid &&
      !videosStore.videos.some((v) => v.proj_uid === projUid)
    ) {
      videosStore.videos = [
        {
          id: projUid,
          proj_uid: projUid,
          proj_slug: videosStore.activeVideo.proj_slug,
          proj_name: videosStore.activeVideo.proj_name,
          proj_youtube_video_id: videosStore.activeVideo.proj_youtube_video_id,
          proj_youtube_url: videosStore.activeVideo.proj_youtube_url,
          proj_youtube_title: videosStore.activeVideo.proj_youtube_title || videosStore.activeVideo.proj_name,
          proj_updated_date: videosStore.activeVideo.proj_updated_date || new Date().toISOString(),
        },
        ...videosStore.videos,
      ]
    }

    stopTimers()
    processing.value = false
    processingSubDetail.value = ''
    activeTaskId = null
    activeProjUid = null
    youtubeUrl.value = ''
    await ensureTopAfterRender()
  } catch (err) {
    if (isUnmounted || cancelledByUser || err?.message === 'Cancelled') return
    stopTimers()
    processing.value = false
    processingSubDetail.value = ''
    activeTaskId = null
    activeProjUid = null

    const errCode = err?.response?.data?.code
    const errMsg = err?.response?.data?.message || err?.message || ''
    if (createdProjUid) {
      videoService.removeVideo(clientUid, createdProjUid).catch(() => {})
    }

    if (errCode === 'EMBED_DISABLED') {
      errorMsg.value = t('home.errors.embedDisabled')
    } else if (err?.response?.status === 403 && /VIDEO_LIMIT_REACHED/i.test(errMsg)) {
      errorMsg.value = t('home.errors.videoLimitReached', { max: authStore.maxVideos || 5 })
    } else {
      errorMsg.value = errMsg || t('home.errors.genericProcessing')
    }
  }
}

const onConversationEnded = async () => {
  await authStore.refreshCredits(supabase)
}

watch(processing, (val) => {
  videosStore.isProcessingUrl = val
})

watch(
  () => videosStore.submitNonce,
  (val, prev) => {
    if (val === prev || !val) return
    if (authStore.isAuthenticated) {
      handleAddVideo()
    } else {
      handleGuestSubmit()
    }
  }
)

watch(
  () => authStore.isAuthenticated,
  async (isAuth) => {
    if (!isAuth && !initializingAuth.value && videosStore.recentVideos.length === 0) {
      await videosStore.fetchRecentVideos(10)
    }
  }
)

watch(
  [locale, () => videosStore.activeVideo],
  () => {
    if (typeof document !== 'undefined' && !videosStore.activeVideo) {
      document.title = t('meta.homeTitle')
    }
  },
  { immediate: true }
)

onMounted(async () => {
  let pendingAutoScanUrl = ''
  // Check for Second Screen / TV pairing code in URL (?tv=XXXX) or sessionStorage
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search)
    const urlTvCode = normalizeTvCode(params.get('tv') || '')
    const savedTvCode = urlTvCode || getSavedTvCode()
    if (urlTvCode) {
      params.delete('tv')
      const cleanSearch = params.toString()
      const cleanUrl = window.location.pathname + (cleanSearch ? `?${cleanSearch}` : '') + window.location.hash
      window.history.replaceState(null, '', cleanUrl)
    }
    if (savedTvCode.length === 4) {
      connectRemoteToTv(supabase, savedTvCode)
    }
  }

  // Load 10 community suggestions for both guests and authenticated users
  videosStore.fetchRecentVideos(10)

  try {
    const { data } = await supabase.auth.getSession()
    if (data?.session) {
      if (!authStore.isAuthenticated) {
        await authStore.hydrateFromSession(supabase, data.session)
      }
      if (typeof localStorage !== 'undefined') {
        const pendingUrl = localStorage.getItem(PENDING_URL_KEY)
        if (pendingUrl) {
          pendingAutoScanUrl = pendingUrl
          youtubeUrl.value = pendingUrl
        }
      }
      if (authStore.clientUid) {
        await videosStore.fetchVideos(authStore.clientUid)
        if (!pendingAutoScanUrl && !videosStore.activeVideo && sortedMyVideos.value.length > 0) {
          const savedUid = videosStore.getLastPlayedVideoUid(authStore.clientUid)
          const hasSaved = savedUid && videosStore.videos.some((v) => v.proj_uid === savedUid)
          const initialUid = hasSaved ? savedUid : sortedMyVideos.value[0]?.proj_uid
          if (initialUid) {
            autoStartAgent.value = false
            videosStore.selectVideo(initialUid)
          }
        }
      }
    }
  } finally {
    initializingAuth.value = false
  }

  // Auto-start scan right after returning from Google sign-in with a pending URL
  if (pendingAutoScanUrl && authStore.isAuthenticated && !isUnmounted) {
    handleAddVideo()
  }
})

onUnmounted(() => {
  isUnmounted = true
  stopTimers()
})
</script>

<style scoped>
.hero-headline {
  font-size: clamp(1.75rem, 6.2vw, 3.6rem);
  line-height: 1.12;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #0f172a;
}

.hero-subtitle {
  font-size: 0.95rem;
  line-height: 1.55;
  color: #475569;
}

@media (min-width: 600px) {
  .hero-subtitle {
    font-size: 1.08rem;
    line-height: 1.6;
  }
}

.yt-input-pill {
  background: #ffffff;
  border: 1.5px solid #cbd5e1;
  border-radius: 14px;
  height: 44px;
  padding: 0 12px;
  min-width: 0;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.yt-input-pill--hero {
  height: 48px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
}

.yt-input-pill:focus-within {
  border-color: #2196F3;
  box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.14);
}

.yt-input-field {
  flex: 1;
  border: none;
  outline: none;
  font-size: 0.95rem;
  color: #0f172a;
  background: transparent;
  min-width: 0;
}

.yt-input-field::placeholder {
  color: #94a3b8;
}

.yt-clear-btn {
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 16px;
  cursor: pointer;
  padding: 4px 6px;
  line-height: 1;
  border-radius: 50%;
}

.yt-clear-btn:hover {
  color: #0f172a;
  background: #f1f5f9;
}

.inline-plus-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background-color: #2196F3;
  color: #ffffff;
  font-weight: 700;
  font-size: 14px;
  line-height: 1;
  vertical-align: middle;
  margin: 0 2px;
  box-shadow: 0 2px 4px rgba(33, 150, 243, 0.3);
}

.recent-video-card {
  border: 1px solid var(--tk-border);
  background: var(--tk-bg-surface);
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}

.recent-video-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--tk-shadow-lg) !important;
  border-color: var(--tk-border-strong);
}

.recent-thumb-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #0f172a;
  overflow: hidden;
}

.recent-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.recent-play-overlay {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.18s ease;
}

.recent-video-card:hover .recent-play-overlay {
  opacity: 1;
}

/* On touch devices (tablets / phones), keep a subtle play badge visible */
@media (hover: none) {
  .recent-play-overlay {
    opacity: 0.72;
    background: rgba(15, 23, 42, 0.16);
  }
}

.recent-video-title {
  font-size: 0.88rem;
  line-height: 1.35;
  color: var(--tk-text-primary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.home-workspace-2col {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
  align-items: start;
  width: 100%;
  max-width: 100%;
}

.home-col-my-videos {
  min-width: 0;
}

.home-col-main {
  min-width: 0;
}

@media (min-width: 1024px) {
  .home-workspace-2col {
    grid-template-columns: 240px minmax(0, 1fr);
    gap: 18px;
    align-items: start;
  }

  .home-col-my-videos {
    position: sticky;
    top: 76px;
    max-height: calc(100vh - 110px);
    overflow-y: auto;
  }
}

@media (min-width: 1360px) {
  .home-workspace-2col {
    grid-template-columns: 260px minmax(0, 1fr);
    gap: 22px;
  }
}

.my-videos-sidebar {
  background: var(--tk-bg-surface-soft);
  border: 1px solid var(--tk-border);
  box-shadow: var(--tk-shadow-sm);
  min-height: 100%;
}

.my-videos-search-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--tk-bg-elevated);
  border: 1px solid var(--tk-border-strong);
  border-radius: 10px;
  padding: 6px 10px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
}

.my-videos-search-wrap:focus-within {
  background: var(--tk-bg-surface);
  border-color: #2196F3;
  box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.12);
}

.my-videos-search-wrap--home {
  max-width: 340px;
  background: var(--tk-bg-surface-soft);
}

.my-videos-search-icon {
  color: var(--tk-text-subtle);
  flex-shrink: 0;
}

.my-videos-search-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 0.82rem;
  color: var(--tk-text-primary);
  min-width: 0;
}

.my-videos-search-input::placeholder {
  color: var(--tk-text-placeholder);
}

.my-videos-search-clear {
  border: none;
  background: transparent;
  color: var(--tk-text-subtle);
  font-size: 0.78rem;
  line-height: 1;
  cursor: pointer;
  padding: 2px 4px;
}

.my-videos-search-clear:hover {
  color: var(--tk-text-primary);
}

.my-videos-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sidebar-video-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 6px;
  border-radius: 10px;
  border: 1.5px solid transparent;
  background: var(--tk-bg-elevated);
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
}

.sidebar-video-item:hover {
  background: var(--tk-bg-accent-soft);
  border-color: var(--tk-border-accent);
}

.sidebar-video-item--active {
  background: var(--tk-bg-accent-soft);
  border-color: #2196F3;
}

.sidebar-thumb-box {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 7px;
  overflow: hidden;
  background: #0f172a;
}

.card-delete-btn {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 5;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: none;
  background: rgba(15, 23, 42, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.15s ease, background-color 0.15s ease;
}

.card-delete-btn:hover {
  background: #dc2626;
}

.sidebar-video-item:hover .card-delete-btn,
.recent-video-card:hover .card-delete-btn {
  opacity: 1;
}

@media (hover: none) {
  .card-delete-btn {
    opacity: 0.9;
  }
}

.sidebar-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.sidebar-thumb-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sidebar-video-title {
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1.3;
  color: var(--tk-text-primary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.suggestions-auto-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
  gap: 12px;
}

.mastery-thumb-badge {
  position: absolute;
  left: 6px;
  bottom: 6px;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 7px;
  border-radius: 999px;
  color: #ffffff;
  font-size: 0.68rem;
  font-weight: 800;
  line-height: 1.25;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}
</style>
