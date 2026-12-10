<template>
  <div
    class="tv-screen-root"
    @mousemove="onUserActivity"
    @touchstart="onUserActivity"
    @click="onUserActivity"
  >
    <!-- 1. PAIRING SCREEN (Waiting for video selection from phone) -->
    <div v-if="!currentVideoId" class="tv-pairing-container">
      <div class="tv-brand-header">
        <img
          src="/logo-talkiz-tv-icon.svg?v=1"
          alt="Talkiz.TV"
          width="48"
          height="48"
          class="tv-brand-icon"
        />
        <span class="tv-brand-title">Talkiz<span style="color: #60a5fa;">.TV</span></span>
        <span class="tv-mode-badge">MODE TV</span>
      </div>

      <h1 class="tv-pairing-headline">
        Transformez votre téléphone en télécommande vocale
      </h1>
      <p class="tv-pairing-sub">
        Scannez ce QR code ou saisissez le code à 4 caractères sur votre mobile pour diffuser la vidéo ici en plein écran.
      </p>

      <div class="tv-pairing-card">
        <div class="tv-qr-wrapper">
          <QrcodeVue
            v-if="pairingUrl"
            :value="pairingUrl"
            :size="220"
            level="M"
            background="#ffffff"
            foreground="#0f172a"
          />
        </div>

        <div class="tv-code-section">
          <div class="tv-code-label">CODE D'ASSOCIATION</div>
          <div class="tv-code-digits">{{ spacedRoomCode }}</div>

          <div
            class="tv-status-pill"
            :class="remoteConnected ? 'tv-status-pill--connected' : 'tv-status-pill--waiting'"
          >
            <span class="tv-status-dot" />
            <span v-if="remoteConnected">
              ✅ Téléphone connecté ! Choisissez une vidéo sur votre mobile
            </span>
            <span v-else>
              En attente de connexion sur {{ originHost }}/?tv={{ roomCode }}
            </span>
          </div>

          <button
            type="button"
            class="tv-new-code-btn"
            @click="regenerateCode"
          >
            <v-icon size="16" class="mr-1">mdi-refresh</v-icon>
            Nouveau code
          </button>
        </div>
      </div>
    </div>

    <!-- 2. CINEMA PLAYBACK SCREEN (Fullscreen YouTube controlled by mobile) -->
    <div v-else class="tv-cinema-container">
      <iframe
        ref="youtubeIframe"
        :key="currentVideoId"
        :src="youtubeEmbedUrl"
        class="tv-youtube-iframe"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen
        @load="onYoutubeIframeLoad"
      />

      <!-- Top Overlay Bar (auto-hides when playing smoothly) -->
      <div
        class="tv-top-overlay"
        :class="{ 'tv-top-overlay--visible': showOverlay }"
      >
        <div class="tv-overlay-left">
          <img
            src="/logo-talkiz-tv-icon.svg?v=1"
            alt="Talkiz.TV"
            width="28"
            height="28"
          />
          <span class="tv-overlay-title">{{ currentVideoTitle || 'YouTube Video' }}</span>
        </div>

        <div class="tv-overlay-actions">
          <div class="tv-connected-chip">
            <span class="tv-status-dot tv-status-dot--green" />
            <span>📱 {{ remoteConnected ? `Connecté (${roomCode})` : `Code ${roomCode}` }}</span>
          </div>

          <button
            type="button"
            class="tv-overlay-btn"
            title="Plein écran"
            @click="toggleFullscreen"
          >
            <v-icon size="18">{{ isFullscreen ? 'mdi-fullscreen-exit' : 'mdi-fullscreen' }}</v-icon>
          </button>

          <button
            type="button"
            class="tv-overlay-btn tv-overlay-btn--danger"
            title="Changer de vidéo / Quitter la lecture"
            @click="resetToPairing"
          >
            <v-icon size="18" class="mr-1">mdi-close</v-icon>
            <span class="d-none d-sm-inline">Accueil TV</span>
          </button>
        </div>
      </div>

      <!-- Floating Agent Status Pill -->
      <div v-if="agentStatus" class="tv-agent-pill">
        <span class="tv-agent-pulse" />
        <span>🎙️ Assistant actif sur votre téléphone</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import QrcodeVue from 'qrcode.vue'
import { generateTvCode } from '../composables/useTvRemote.js'

definePageMeta({
  layout: false,
})

const SCREEN_CODE_STORAGE_KEY = 'talkiz_tv_screen_code'
const supabase = useSupabaseClient()

const roomCode = ref('')
const pairingUrl = ref('')
const originHost = ref('Talkiz.TV')
const remoteConnected = ref(false)
const currentVideoId = ref('')
const currentVideoTitle = ref('')
const agentStatus = ref('')
const tvPlaybackState = ref('paused')
const tvCurrentTime = ref(0)
const isFullscreen = ref(false)
const overlayPinnedByHover = ref(true)

const youtubeIframe = ref(null)
let tvChannel = null
let overlayHideTimer = null
let lastBroadcastTimeAt = 0

const spacedRoomCode = computed(() => roomCode.value.split('').join(' '))

const showOverlay = computed(() => {
  return overlayPinnedByHover.value || tvPlaybackState.value !== 'playing' || !!agentStatus.value
})

const youtubeEmbedUrl = computed(() => {
  if (!currentVideoId.value) return ''
  return `https://www.youtube.com/embed/${currentVideoId.value}?enablejsapi=1&autoplay=1&rel=0&modestbranding=1`
})

const onUserActivity = () => {
  overlayPinnedByHover.value = true
  if (overlayHideTimer) clearTimeout(overlayHideTimer)
  overlayHideTimer = setTimeout(() => {
    overlayPinnedByHover.value = false
  }, 3500)
}

const sendTvEvent = (payload) => {
  if (!tvChannel || !payload) return
  tvChannel
    .send({
      type: 'broadcast',
      event: 'tv-event',
      payload,
    })
    .catch((err) => {
      console.warn('[TV Screen] Failed to send tv-event:', err?.message || err)
    })
}

const sendYoutubeCommand = (func, args = []) => {
  const win = youtubeIframe.value?.contentWindow
  if (!win) return
  try {
    win.postMessage(JSON.stringify({ event: 'command', func, args }), '*')
  } catch (err) {
    console.warn('[TV Screen] Failed to send YouTube command:', err)
  }
}

const onYoutubeIframeLoad = () => {
  const win = youtubeIframe.value?.contentWindow
  if (!win) return
  try {
    win.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*')
    win.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }), '*')
    win.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onError'] }), '*')
  } catch (err) {
    console.warn('[TV Screen] Failed to register YouTube listener:', err)
  }
}

const handleYoutubeMessage = (event) => {
  if (!event.origin || !event.origin.includes('youtube.com')) return
  let data = event.data
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      return
    }
  }
  if (!data || typeof data !== 'object') return

  let updatedState = null
  if (data.event === 'onStateChange' && typeof data.info === 'number') {
    if (data.info === 1) updatedState = 'playing'
    else if (data.info === 2) updatedState = 'paused'
    else if (data.info === 0) updatedState = 'ended'
  } else if (data.event === 'infoDelivery' && data.info) {
    if (typeof data.info.currentTime === 'number' && Number.isFinite(data.info.currentTime)) {
      tvCurrentTime.value = data.info.currentTime
    }
    if (typeof data.info.playerState === 'number') {
      if (data.info.playerState === 1) updatedState = 'playing'
      else if (data.info.playerState === 2) updatedState = 'paused'
      else if (data.info.playerState === 0) updatedState = 'ended'
    }
  }

  const now = Date.now()
  if (updatedState && updatedState !== tvPlaybackState.value) {
    tvPlaybackState.value = updatedState
    lastBroadcastTimeAt = now
    sendTvEvent({
      type: 'TV_STATE',
      state: tvPlaybackState.value,
      currentTime: tvCurrentTime.value,
    })
  } else if (tvPlaybackState.value === 'playing' && now - lastBroadcastTimeAt >= 2000) {
    lastBroadcastTimeAt = now
    sendTvEvent({
      type: 'TV_STATE',
      state: tvPlaybackState.value,
      currentTime: tvCurrentTime.value,
    })
  }
}

const teardownChannel = async () => {
  if (tvChannel) {
    const oldChannel = tvChannel
    tvChannel = null
    try {
      await oldChannel.unsubscribe()
    } catch {
      // Ignore
    }
    try {
      supabase.removeChannel(oldChannel)
    } catch {
      // Ignore
    }
  }
}

const subscribeToRoom = async (code) => {
  await teardownChannel()

  roomCode.value = code
  if (typeof window !== 'undefined') {
    originHost.value = (window.location.host || 'Talkiz.TV').replace(/^talkiz\.tv$/i, 'Talkiz.TV')
    pairingUrl.value = `${window.location.origin}/?tv=${code}`
    sessionStorage.setItem(SCREEN_CODE_STORAGE_KEY, code)
  }

  tvChannel = supabase.channel(`tv-room-${code}`, {
    config: { broadcast: { self: false } },
  })

  tvChannel
    .on('broadcast', { event: 'remote-command' }, ({ payload }) => {
      if (!payload || typeof payload !== 'object') return

      switch (payload.type) {
        case 'REMOTE_JOIN':
          remoteConnected.value = true
          sendTvEvent({ type: 'TV_READY' })
          if (currentVideoId.value) {
            sendTvEvent({
              type: 'TV_STATE',
              state: tvPlaybackState.value,
              currentTime: tvCurrentTime.value,
            })
          }
          break

        case 'REMOTE_LEAVE':
          remoteConnected.value = false
          agentStatus.value = ''
          break

        case 'LOAD_VIDEO':
          if (payload.videoId) {
            currentVideoId.value = String(payload.videoId)
            currentVideoTitle.value = String(payload.title || '')
            remoteConnected.value = true
            tvCurrentTime.value = 0
            tvPlaybackState.value = 'paused'
            onUserActivity()
            sendTvEvent({ type: 'TV_READY' })
          }
          break

        case 'PLAY':
          sendYoutubeCommand('playVideo', [])
          break

        case 'PAUSE':
          sendYoutubeCommand('pauseVideo', [])
          break

        case 'SEEK': {
          const sec = Math.max(0, Math.floor(Number(payload.seconds) || 0))
          tvCurrentTime.value = sec
          onYoutubeIframeLoad()
          sendYoutubeCommand('seekTo', [sec, true])
          if (payload.autoplay !== false) {
            sendYoutubeCommand('playVideo', [])
          }
          break
        }

        case 'SEEK_RELATIVE': {
          const delta = Number(payload.delta) || 0
          const target = Math.max(0, Math.floor(tvCurrentTime.value + delta))
          tvCurrentTime.value = target
          onYoutubeIframeLoad()
          sendYoutubeCommand('seekTo', [target, true])
          break
        }

        case 'AGENT_STATUS':
          agentStatus.value = String(payload.status || '')
          break
      }
    })
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        sendTvEvent({ type: 'TV_READY' })
      }
    })
}

const regenerateCode = () => {
  remoteConnected.value = false
  subscribeToRoom(generateTvCode())
}

const resetToPairing = () => {
  currentVideoId.value = ''
  currentVideoTitle.value = ''
  tvPlaybackState.value = 'paused'
  tvCurrentTime.value = 0
  agentStatus.value = ''
}

const toggleFullscreen = async () => {
  if (typeof document === 'undefined') return
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen()
      isFullscreen.value = true
    } else {
      await document.exitFullscreen()
      isFullscreen.value = false
    }
  } catch {
    // Ignore browser fullscreen restrictions
  }
}

const onFullscreenChange = () => {
  isFullscreen.value = !!(typeof document !== 'undefined' && document.fullscreenElement)
}

onMounted(() => {
  window.addEventListener('message', handleYoutubeMessage)
  document.addEventListener('fullscreenchange', onFullscreenChange)

  const existing = typeof sessionStorage !== 'undefined'
    ? sessionStorage.getItem(SCREEN_CODE_STORAGE_KEY)
    : ''
  const code = existing && existing.length === 4 ? existing : generateTvCode()
  subscribeToRoom(code)
  onUserActivity()
})

onBeforeUnmount(() => {
  if (overlayHideTimer) clearTimeout(overlayHideTimer)
  window.removeEventListener('message', handleYoutubeMessage)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  sendTvEvent({ type: 'TV_DISCONNECTED' })
  teardownChannel()
})
</script>

<style scoped>
.tv-screen-root {
  min-height: 100vh;
  width: 100vw;
  background: radial-gradient(circle at top, #172554 0%, #0b1120 65%);
  color: #f8fafc;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  user-select: none;
}

.tv-pairing-container {
  max-width: 780px;
  width: 100%;
  padding: 28px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.tv-brand-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
}

.tv-brand-title {
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.tv-mode-badge {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.22);
  border: 1px solid rgba(96, 165, 250, 0.45);
  color: #93c5fd;
}

.tv-pairing-headline {
  font-size: clamp(1.35rem, 3vw, 2.05rem);
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: 10px;
}

.tv-pairing-sub {
  font-size: 0.96rem;
  color: #cbd5e1;
  max-width: 560px;
  margin-bottom: 28px;
  line-height: 1.5;
}

.tv-pairing-card {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 28px;
  padding: 26px 30px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(12px);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
}

.tv-qr-wrapper {
  background: #ffffff;
  padding: 14px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.28);
}

.tv-code-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 240px;
}

.tv-code-label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: #94a3b8;
  margin-bottom: 6px;
}

.tv-code-digits {
  font-size: clamp(2.2rem, 5vw, 3.1rem);
  font-weight: 900;
  letter-spacing: 0.16em;
  color: #ffffff;
  background: rgba(15, 23, 42, 0.75);
  border: 1px solid rgba(96, 165, 250, 0.4);
  padding: 10px 22px;
  border-radius: 14px;
  margin-bottom: 16px;
  font-variant-numeric: tabular-nums;
}

.tv-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 600;
  margin-bottom: 14px;
  max-width: 300px;
  line-height: 1.35;
}

.tv-status-pill--waiting {
  background: rgba(251, 191, 36, 0.14);
  border: 1px solid rgba(251, 191, 36, 0.35);
  color: #fde68a;
}

.tv-status-pill--connected {
  background: rgba(34, 197, 94, 0.18);
  border: 1px solid rgba(74, 222, 128, 0.45);
  color: #bbf7d0;
}

.tv-status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  flex-shrink: 0;
}

.tv-status-dot--green {
  background: #4ade80;
}

.tv-new-code-btn {
  display: inline-flex;
  align-items: center;
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.08);
  color: #e2e8f0;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.tv-new-code-btn:hover {
  background: rgba(255, 255, 255, 0.16);
}

/* Cinema Playback */
.tv-cinema-container {
  position: fixed;
  inset: 0;
  background: #000000;
}

.tv-youtube-iframe {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  border: 0;
}

.tv-top-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 20;
  padding: 14px 20px;
  background: linear-gradient(180deg, rgba(2, 6, 23, 0.86) 0%, rgba(2, 6, 23, 0) 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s ease;
}

.tv-top-overlay--visible {
  opacity: 1;
  pointer-events: auto;
}

.tv-overlay-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.tv-overlay-title {
  font-size: 0.98rem;
  font-weight: 700;
  color: #ffffff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tv-overlay-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.tv-connected-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.2);
  font-size: 0.78rem;
  font-weight: 600;
  color: #f8fafc;
}

.tv-overlay-btn {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  background: rgba(15, 23, 42, 0.8);
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.tv-overlay-btn:hover {
  background: rgba(30, 41, 59, 0.95);
}

.tv-overlay-btn--danger:hover {
  background: rgba(220, 38, 38, 0.85);
}

.tv-agent-pill {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 25;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 18px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(96, 165, 250, 0.5);
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 700;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
}

.tv-agent-pulse {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #3b82f6;
  animation: tv-pulse 1.2s ease-in-out infinite;
}

@keyframes tv-pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.45); opacity: 0.5; }
}
</style>
