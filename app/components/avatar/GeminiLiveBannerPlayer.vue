<template>
  <div
    class="gemini-live-banner-player"
    :style="bannerStyle"
    @click="handleBannerClick"
  >
    <!-- Top Right Controls (Visible during conversation) -->
    <div
      v-if="hasSessionStarted"
      style="position: absolute; top: 6px; right: 6px; display: flex; gap: 8px; z-index: 20;"
    >
      <!-- Play / Pause Button -->
      <button
        @click.stop="togglePause"
        style="color: white; background-color: rgba(0,0,0,0.6); border-radius: 50%; width: 36px; height: 36px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.3); transition: background-color 0.2s;"
        :title="conversationEnded ? 'New question' : (isPaused ? 'Resume' : 'Pause')"
      >
        <svg v-if="isPaused || conversationEnded" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="margin-left: 2px;">
          <path d="M8 5v14l11-7z"/>
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
        </svg>
      </button>

      <!-- Close / Reset Button -->
      <button
        @click.stop="abortConversation"
        style="color: white; background-color: rgba(0,0,0,0.6); border-radius: 50%; width: 36px; height: 36px; border: none; cursor: pointer; font-size: 1.05rem; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.3); transition: background-color 0.2s;"
        title="Stop and reset"
      >
        ✖
      </button>
    </div>

    <div class="banner-top-section" :style="topSectionStyle">
      <!-- Left Zone: Suggested Questions & Invitation -->
      <div class="banner-content" :style="contentStyle">
        <div v-if="bannerState === 'initial'" style="display: flex; flex-direction: column; gap: 8px; overflow-y: auto;">
          <div v-if="activeSuggestedQuestions.length > 0" class="suggested-questions">
            <button
              v-for="(q, idx) in activeSuggestedQuestions"
              :key="idx"
              class="suggested-question-btn"
              :style="suggestedQuestionBtnStyle"
              @click.stop="handleSuggestedQuestion(q)"
            >
              <svg class="btn-sparkle-icon" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M10 4.5C10.6 9.3 13.7 12.4 18.5 13C13.7 13.6 10.6 16.7 10 21.5C9.4 16.7 6.3 13.6 1.5 13C6.3 12.4 9.4 9.3 10 4.5Z" />
                <path d="M19 1.7C19.3 3.9 20.6 5.2 22.8 5.5C20.6 5.8 19.3 7.1 19 9.3C18.7 7.1 17.4 5.8 15.2 5.5C17.4 5.2 18.7 3.9 19 1.7Z" />
              </svg>
              <span>{{ q }}</span>
            </button>
          </div>

          <button
            v-if="invitationText"
            class="invitation-text-btn"
            :style="suggestedQuestionBtnStyle"
            @click.stop="handleBannerClick()"
          >
            <svg class="btn-sparkle-icon" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M10 4.5C10.6 9.3 13.7 12.4 18.5 13C13.7 13.6 10.6 16.7 10 21.5C9.4 16.7 6.3 13.6 1.5 13C6.3 12.4 9.4 9.3 10 4.5Z" />
              <path d="M19 1.7C19.3 3.9 20.6 5.2 22.8 5.5C20.6 5.8 19.3 7.1 19 9.3C18.7 7.1 17.4 5.8 15.2 5.5C17.4 5.2 18.7 3.9 19 1.7Z" />
            </svg>
            <span v-html="invitationText"></span>
          </button>

          <!-- Quiz / Knowledge Mastery Launch Button -->
          <button
            type="button"
            class="quiz-launch-btn"
            @click.stop="startQuizSession()"
          >
            <span class="quiz-launch-left">
              <span class="quiz-target-icon" aria-hidden="true">🎯</span>
              <span>{{ isFr ? 'Tester mon savoir (Quiz 5 questions)' : 'Test my knowledge (5-question quiz)' }}</span>
            </span>
            <span v-if="savedMastery" class="quiz-saved-wrap">
              <span class="quiz-saved-caption">{{ isFr ? 'Dernier score' : 'Last score' }}</span>
              <span
                class="quiz-saved-pill"
                :style="{ backgroundColor: savedMastery.tier.pillBg }"
              >
                {{ savedMastery.tier.icon }} {{ savedMastery.lastScore }}%
              </span>
            </span>
          </button>
        </div>

        <div v-else-if="bannerState === 'connecting'" class="connecting-display">
          <div class="connecting-spinner" :style="{ borderTopColor: effectiveTextColor }"></div>
        </div>

        <div v-else-if="bannerState === 'conversation' && errorMessage" class="text-caption" style="color: #dc2626; padding: 6px 8px;">
          {{ errorMessage }}
        </div>
      </div>

      <!-- Right Zone: Animated Mic Avatar -->
      <div
        class="banner-avatar"
        :style="{
          order: (bannerState === 'conversation' || (bannerState === 'initial' && activeSuggestedQuestions.length > 0)) ? 1 : 2,
        }"
      >
        <v-tooltip
          text="Cliquer ici et je répondrai à vos questions!"
          location="top"
          :disabled="bannerState !== 'initial' && !isPaused"
        >
          <template #activator="{ props: tooltipProps }">
            <div
              v-bind="tooltipProps"
              class="avatar-wrapper"
              style="width: 82px; height: 82px; position: relative; cursor: pointer;"
              @click.stop="isPaused ? togglePause() : handleBannerClick()"
            >
              <AiMicAnimation
                :isPulsing="isPulsing && (bannerState === 'initial' || isPaused)"
                :isListening="!isPaused && !isMuted && bannerState === 'conversation' && speakerState === 'listening'"
                :isUserSpeaking="isUserSpeaking && !isPaused && !isMuted && speakerState !== 'speaking'"
                :userAudioLevel="speakerState === 'speaking' ? 0 : userAudioLevel"
                :isThinking="speakerState === 'thinking' && !isPaused"
                :agentIsSpeaking="speakerState === 'speaking' && !isPaused"
                :agentAudioLevel="agentAudioLevel"
                :isSearchingWeb="isSearchingWeb && !isPaused"
                :colorText="effectiveTextColor"
                :colorBg="effectiveBgColor"
              />
            </div>
          </template>
        </v-tooltip>
      </div>
    </div>

    <!-- Live 5-Question Quiz Tracker -->
    <div
      v-if="(hasSessionStarted && quizActive) || quizResult"
      class="quiz-live-box"
      @click.stop
    >
      <div class="quiz-live-header">
        <span class="quiz-live-title">
          🎯 {{ quizResult ? (isFr ? 'Quiz savoir — Terminé' : 'Knowledge Quiz — Completed') : (isFr ? `Quiz savoir — Question ${currentQuizQuestionNum}/5` : `Knowledge Quiz — Question ${currentQuizQuestionNum}/5`) }}
        </span>
        <button
          v-if="hasEmbeddedYoutubePlayer && !quizResult"
          type="button"
          class="quiz-hint-btn"
          @click.stop="requestVideoHint"
        >
          🎬 {{ isFr ? 'Indice vidéo' : 'Video hint' }}
        </button>
      </div>
      <div class="quiz-dots-row">
        <div
          v-for="(step, i) in quizSteps"
          :key="i"
          class="quiz-dot-item"
          :class="`quiz-dot-item--${(!quizResult && step.status === 'pending' && i === quizAnsweredCount) ? 'answered' : step.status}`"
          :title="step.topic || `${isFr ? 'Question' : 'Question'} ${i + 1}`"
        >
          <span v-if="step.status === 'correct'">🟢</span>
          <span v-else-if="step.status === 'partial'">🟡</span>
          <span v-else-if="step.status === 'wrong'">🔴</span>
          <span v-else-if="step.status === 'answered' || (!quizResult && step.status === 'pending' && i === quizAnsweredCount)" class="quiz-dot-answered" aria-hidden="true"></span>
          <span v-else class="quiz-dot-num">{{ i + 1 }}</span>
        </div>
      </div>
    </div>

    <!-- Interactive Quiz Mastery Result Card -->
    <div
      v-if="quizResult"
      class="quiz-result-card"
      :style="{
        backgroundColor: quizResult.tier.bg,
        borderColor: quizResult.tier.border,
      }"
      @click.stop
    >
      <div class="quiz-result-header">
        <div class="quiz-result-badge" :style="{ color: quizResult.tier.color }">
          <span style="font-size: 1.2rem;">{{ quizResult.tier.icon }}</span>
          <span>{{ quizResult.tier.label }}</span>
        </div>
        <div class="quiz-result-score" :style="{ backgroundColor: quizResult.tier.pillBg }">
          {{ quizResult.score }} %
        </div>
      </div>

      <div class="quiz-result-action-text">
        {{ quizResult.tier.action }}
      </div>

      <div v-if="quizResult.feedback" class="quiz-result-feedback">
        {{ quizResult.feedback }}
      </div>

      <!-- Missed / Partial Passages to Review -->
      <div v-if="quizResult.missedMoments.length > 0 && hasEmbeddedYoutubePlayer" class="quiz-missed-list">
        <div class="quiz-missed-heading">
          {{ isFr ? 'Passages clés à revoir :' : 'Key passages to review:' }}
        </div>
        <button
          v-for="(m, idx) in quizResult.missedMoments"
          :key="`missed-${idx}`"
          type="button"
          class="timestamp-action-btn"
          @click.stop="jumpToTimestamp(m.seconds)"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="#2196F3" style="flex-shrink: 0;">
            <path d="M8 5v14l11-7z"/>
          </svg>
          <span class="timestamp-label">{{ m.label }}</span>
        </button>
      </div>

      <div class="quiz-result-cta-row">
        <button
          v-if="quizResult.score < 40 && hasEmbeddedYoutubePlayer"
          type="button"
          class="quiz-cta-btn quiz-cta-btn--secondary"
          @click.stop="jumpToTimestamp(0)"
        >
          ▶️ {{ isFr ? 'Revoir la vidéo' : 'Rewatch video' }}
        </button>
        <button
          v-if="quizResult.score >= 90"
          type="button"
          class="quiz-cta-btn quiz-cta-btn--primary"
          @click.stop="startFeynmanChallenge"
        >
          🧠 {{ isFr ? "Expliquer à l'agent" : 'Explain to the agent' }}
        </button>
        <button
          type="button"
          class="quiz-cta-btn"
          :class="quizResult.score >= 90 ? 'quiz-cta-btn--secondary' : 'quiz-cta-btn--primary'"
          @click.stop="startQuizSession()"
        >
          🔄 {{ isFr ? 'Retenter le quiz' : 'Retry quiz' }}
        </button>
      </div>
    </div>

    <!-- Active Clicked Question Card (shown on top when user clicked a suggested question) -->
    <div
      v-if="hasSessionStarted && activeQuestionText && !quizActive && !quizResult"
      class="active-question-banner"
      :style="suggestedQuestionBtnStyle"
      @click.stop
    >
      <svg class="btn-sparkle-icon" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M10 4.5C10.6 9.3 13.7 12.4 18.5 13C13.7 13.6 10.6 16.7 10 21.5C9.4 16.7 6.3 13.6 1.5 13C6.3 12.4 9.4 9.3 10 4.5Z" />
        <path d="M19 1.7C19.3 3.9 20.6 5.2 22.8 5.5C20.6 5.8 19.3 7.1 19 9.3C18.7 7.1 17.4 5.8 15.2 5.5C17.4 5.2 18.7 3.9 19 1.7Z" />
      </svg>
      <span>{{ activeQuestionText }}</span>
    </div>

    <!-- Quick Start Quiz Pill during normal conversation -->
    <div
      v-if="hasSessionStarted && !activeQuestionText && !quizActive && !quizResult"
      style="margin-top: 10px; display: flex; justify-content: center;"
      @click.stop
    >
      <button
        type="button"
        class="quiz-inline-trigger-btn"
        @click.stop="startQuizSession()"
      >
        🎯 {{ isFr ? 'Lancer un quiz en 5 questions' : 'Start 5-question quiz' }}
      </button>
    </div>

    <!-- Clickable YouTube Moment Buttons (shown during conversation, hidden during Quiz) -->
    <div
      v-if="hasSessionStarted && timestampActions.length > 0 && !quizActive && !quizResult"
      class="timestamp-actions-box"
      @click.stop
    >
      <button
        v-for="(item, idx) in timestampActions"
        :key="`${item.seconds}-${idx}`"
        type="button"
        class="timestamp-action-btn"
        :title="item.clock"
        @click="jumpToTimestamp(item.seconds)"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="#2196F3" style="flex-shrink: 0;">
          <path d="M8 5v14l11-7z"/>
        </svg>
        <span class="timestamp-label">{{ item.label }}</span>
      </button>
    </div>

    <div v-if="errorMessage && bannerState === 'initial'" class="text-caption mt-2 text-center" style="color: #dc2626;">
      {{ errorMessage }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import AiMicAnimation from '../AiMicAnimation.vue'
import { apiClient } from '../../services/api.js'
import { useQuizMastery } from '../../composables/useQuizMastery.js'
import { useAuthStore } from '../../../stores/auth'

const props = defineProps({
  projectConfig: { type: Object, default: null },
  clientUid: { type: String, default: '' },
  projectUid: { type: String, default: '' },
  width: { type: String, default: '100%' },
  height: { type: String, default: '150px' },
  bgColor: { type: String, default: 'white' },
  bgCustom: { type: String, default: '#FFFFFF' },
  textColor: { type: String, default: 'black' },
  textCustom: { type: String, default: '#000000' },
  borderRadius: { type: String, default: '12px' },
  invitationText: { type: String, default: 'Ask a question about this video' },
  voiceType: { type: String, default: 'Aoede' },
  voiceSpeed: { type: Number, default: 1.0 },
  temperature: { type: Number, default: 0.7 },
  suggestedQuestions: { type: Array, default: () => [] },
  autoStart: { type: Boolean, default: false },
  hasEmbeddedYoutubePlayer: { type: Boolean, default: false },
})

const emit = defineEmits(['conversation-started', 'seek-youtube', 'close'])

const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
const devLog = (...args) => {
  if (isLocalhost) {
    console.log('[GeminiLive]', ...args)
  }
}

const bannerState = ref('initial') // 'initial' | 'connecting' | 'conversation' | 'ended'
const speakerState = ref('idle') // 'idle' | 'listening' | 'thinking' | 'speaking'
const isPaused = ref(false)
const isMuted = ref(false)
const isPulsing = ref(false)
const isUserSpeaking = ref(false)
const isSearchingWeb = ref(false)
const userAudioLevel = ref(0)
const agentAudioLevel = ref(0)
const conversationEnded = ref(false)
const hasSessionStarted = ref(false)
const errorMessage = ref('')
const timestampActions = ref([])
const activeQuestionText = ref('')

// ── Quiz / Knowledge Mastery State ─────────────────────────────────────────
const authStore = useAuthStore()
const { saveQuizScore, getProjectMastery, getMasteryTier } = useQuizMastery()

const isFr = computed(() => {
  const projLang = props.projectConfig?.proj_admin_language || ''
  if (projLang) return projLang.toLowerCase().startsWith('fr')
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language.toLowerCase().startsWith('fr')
  }
  return true
})

const savedMastery = computed(() => getProjectMastery(props.projectUid, isFr.value))

const createEmptyQuizSteps = () =>
  Array.from({ length: 5 }, () => ({ status: 'pending', topic: '', seconds: null }))

const quizActive = ref(false)
const quizAnsweredCount = ref(0)
const quizSteps = ref(createEmptyQuizSteps())
const quizResult = ref(null)

const currentQuizQuestionNum = computed(() => {
  return Math.min(5, quizAnsweredCount.value + 1)
})

const activeSuggestedQuestions = computed(() =>
  (props.suggestedQuestions || []).filter((q) => typeof q === 'string' && q.trim().length > 0)
)

const effectiveBgColor = computed(() => {
  if (props.bgColor === 'custom') return props.bgCustom || '#FFFFFF'
  if (props.bgColor === 'black') return '#111827'
  return '#FFFFFF'
})

const effectiveTextColor = computed(() => {
  if (props.textColor === 'custom') return props.textCustom || '#000000'
  if (props.textColor === 'white') return '#FFFFFF'
  return '#0f172a'
})

const bannerStyle = computed(() => ({
  width: props.width,
  height: props.height === '100%' ? '100%' : undefined,
  minHeight: props.height === '100%' ? '220px' : props.height,
  backgroundColor: effectiveBgColor.value,
  color: effectiveTextColor.value,
  borderRadius: props.borderRadius,
  border: '1px solid #e2e8f0',
  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.08)',
  padding: '16px',
  position: 'relative',
  cursor: bannerState.value === 'initial' ? 'pointer' : 'default',
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
}))

const topSectionStyle = computed(() => ({
  display: 'flex',
  flexDirection: (bannerState.value === 'conversation' || activeSuggestedQuestions.value.length > 0) ? 'column' : 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '12px',
  width: '100%',
}))

const contentStyle = computed(() => ({
  width: (bannerState.value === 'conversation' || activeSuggestedQuestions.value.length > 0) ? '100%' : 'auto',
  order: (bannerState.value === 'conversation' || activeSuggestedQuestions.value.length > 0) ? 2 : 1,
}))

const suggestedQuestionBtnStyle = computed(() => ({
  color: effectiveTextColor.value,
  borderColor: effectiveTextColor.value === '#FFFFFF' ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.14)',
  backgroundColor: effectiveTextColor.value === '#FFFFFF' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.03)',
}))

// ── Gemini Live WebSocket & Audio State ────────────────────────────────────
// All 30 Google Gemini Live HD prebuilt voices + smart mapping from OpenAI voice names
const GEMINI_VOICES = [
  'Aoede', 'Charon', 'Fenrir', 'Kore', 'Puck', 'Leda', 'Orus', 'Zephyr',
  'Achernar', 'Achird', 'Algenib', 'Algieba', 'Alnilam', 'Autonoe',
  'Callirrhoe', 'Despina', 'Enceladus', 'Erinome', 'Gacrux', 'Iapetus',
  'Laomedeia', 'Pulcherrima', 'Rasalgethi', 'Sadachbia', 'Sadaltager',
  'Schedar', 'Sulafat', 'Umbriel', 'Vindemiatrix', 'Zubenelgenubi',
]

const OPENAI_TO_GEMINI_VOICE_MAP = {
  // Feminine / warm / bright
  shimmer: 'Aoede',
  coral: 'Kore',
  sage: 'Leda',
  gleam: 'Zephyr',
  marin: 'Aoede',
  alloy: 'Kore',
  // Masculine / calm / deep
  echo: 'Puck',
  ash: 'Charon',
  verse: 'Fenrir',
  ballad: 'Orus',
  cedar: 'Charon',
  vale: 'Puck',
}

const resolveGeminiVoice = (rawVoice) => {
  if (!rawVoice || typeof rawVoice !== 'string') return 'Aoede'
  const trimmed = rawVoice.trim()
  const exact = GEMINI_VOICES.find((v) => v.toLowerCase() === trimmed.toLowerCase())
  if (exact) return exact
  const mapped = OPENAI_TO_GEMINI_VOICE_MAP[trimmed.toLowerCase()]
  if (mapped) return mapped
  return 'Aoede'
}

let ws = null
let captureContext = null
let captureStream = null
let captureProcessor = null
let captureSource = null
let playbackContext = null
let nextPlaybackTime = 0
let activePlaybackSources = []
let sessionStartTimeMs = 0
let pausedTotalMs = 0
let pauseStartedAtMs = 0
let transcriptEntries = []
let currentUserTranscript = ''
let currentAiTranscript = ''
let pendingQuizUserAnswer = ''
let pendingInitialQuestion = null
let isExternalMediaPlaying = false
let hasSavedConversation = false
let setupCompleted = false
let retriedWithFallbackVoice = false
let quizReconnectAttempts = 0
let pendingSeekSeconds = null
let pendingSeekFallbackTimer = null
let turnCompletedForPendingSeek = false
let pendingEndConversation = false
let pendingEndFallbackTimer = null
let turnCompletedForPendingEnd = false
let speakingEndTimer = null
let thinkingWatchdogTimer = null
let idleSilenceTimer = null
let agentTurnInProgress = false
let userSpokeSinceLastTurn = false
let lastUserSpeechAtMs = 0
let suppressPostToolAudioUntilTurnComplete = false

const IDLE_AUTO_PAUSE_MS = 20000 // Auto-pause after 20s of silence to stop billing/streaming

const clearSpeakingEndTimer = () => {
  if (speakingEndTimer) {
    clearTimeout(speakingEndTimer)
    speakingEndTimer = null
  }
}

const clearThinkingWatchdog = () => {
  if (thinkingWatchdogTimer) {
    clearTimeout(thinkingWatchdogTimer)
    thinkingWatchdogTimer = null
  }
}

const clearIdleSilenceTimer = () => {
  if (idleSilenceTimer) {
    clearTimeout(idleSilenceTimer)
    idleSilenceTimer = null
  }
}

const resetIdleSilenceTimer = () => {
  clearIdleSilenceTimer()
  if (bannerState.value !== 'conversation' || isPaused.value) return
  idleSilenceTimer = setTimeout(() => {
    idleSilenceTimer = null
    if (
      bannerState.value === 'conversation' &&
      !isPaused.value &&
      activePlaybackSources.length === 0 &&
      !agentTurnInProgress
    ) {
      devLog('⏸️ Auto-pausing after 20s of silence (stops active timer & mic streaming)')
      pauseAgent()
    }
  }, IDLE_AUTO_PAUSE_MS)
}

const formatClock = (totalSeconds) => {
  const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const findBestLabelFromKb = (targetSeconds) => {
  const kb = props.projectConfig?.proj_kb_content || ''
  if (!kb) return ''
  // Scan timestamped lines in KB (e.g. "[03:15] Tour n°2 : ...") and pick the closest match within +-15s
  const lineRe = /\[(\d{1,2}):(\d{2})(?::(\d{2}))?\]\s*([^\n]{4,100})/g
  let bestLabel = ''
  let bestDiff = 20
  let m
  while ((m = lineRe.exec(kb)) !== null) {
    const sec = m[3]
      ? parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10)
      : parseInt(m[1], 10) * 60 + parseInt(m[2], 10)
    const diff = Math.abs(sec - targetSeconds)
    if (diff < bestDiff) {
      bestDiff = diff
      bestLabel = m[4].replace(/^[\s\-–—•:*#]+/, '').replace(/\*+/g, '').trim()
    }
  }
  if (bestLabel.length > 64) {
    bestLabel = bestLabel.slice(0, 61).trim() + '…'
  }
  return bestLabel
}

const addTimestampAction = (seconds, label = '') => {
  const sec = Math.max(0, Math.floor(Number(seconds) || 0))
  const clock = formatClock(sec)
  let cleanLabel = (label || '').replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g, '').replace(/^[\s\-–—:]+|[\s\-–—:]+$/g, '').trim()
  if (!cleanLabel) {
    cleanLabel = findBestLabelFromKb(sec) || 'Voir ce passage'
  }
  const existingIdx = timestampActions.value.findIndex((a) => Math.abs(a.seconds - sec) <= 3)
  if (existingIdx !== -1) {
    // Upgrade label if a richer explicit label arrives
    if (label && cleanLabel && timestampActions.value[existingIdx].label !== cleanLabel) {
      const updated = [...timestampActions.value]
      updated[existingIdx] = { seconds: sec, clock, label: cleanLabel }
      timestampActions.value = updated
    }
    return
  }
  timestampActions.value = [...timestampActions.value, { seconds: sec, clock, label: cleanLabel }].slice(-6)
}

const jumpToTimestamp = (seconds) => {
  const sec = Math.max(0, Math.floor(Number(seconds) || 0))
  emit('seek-youtube', sec)
}

const extractTimestampsFromText = (text) => {
  if (!text) return []
  const found = []
  // 1. Digital clock formats: HH:MM:SS or MM:SS (e.g. 02:15, 1:05:30)
  const clockRe = /\b(?:(\d{1,2}):)?(\d{1,2}):(\d{2})\b/g
  let m
  while ((m = clockRe.exec(text)) !== null) {
    const h = m[1] ? parseInt(m[1], 10) : 0
    const min = parseInt(m[2], 10)
    const sec = parseInt(m[3], 10)
    if (min < 60 && sec < 60) {
      found.push(h * 3600 + min * 60 + sec)
    }
  }
  // 2. Spoken minutes + optional seconds (FR/EN): "2 minutes 15", "2 minutes et 15 secondes", "1 minute 30"
  const spokenMinRe = /\b(\d{1,2})\s*(?:minutes?|mins?)\s*(?:(?:et|and)\s*)?(?:(\d{1,2})\s*(?:secondes?|seconds?|secs?)?)?/gi
  while ((m = spokenMinRe.exec(text)) !== null) {
    const min = parseInt(m[1], 10)
    const sec = m[2] ? parseInt(m[2], 10) : 0
    if (min < 180 && sec < 60) {
      found.push(min * 60 + sec)
    }
  }
  return found
}

const flushPendingSeekIfReady = () => {
  if (pendingSeekSeconds === null) return
  if (!turnCompletedForPendingSeek || activePlaybackSources.length > 0) return
  const sec = pendingSeekSeconds
  pendingSeekSeconds = null
  turnCompletedForPendingSeek = false
  pendingEndConversation = false
  turnCompletedForPendingEnd = false
  if (pendingEndFallbackTimer) {
    clearInterval(pendingEndFallbackTimer)
    pendingEndFallbackTimer = null
  }
  if (pendingSeekFallbackTimer) {
    clearInterval(pendingSeekFallbackTimer)
    pendingSeekFallbackTimer = null
  }
  // Small grace tail so the final syllable finishes playing cleanly before YouTube starts
  setTimeout(() => {
    emit('seek-youtube', sec)
  }, 350)
}

const flushPendingEndIfReady = () => {
  if (!pendingEndConversation) return
  if (!turnCompletedForPendingEnd || activePlaybackSources.length > 0) return
  pendingEndConversation = false
  turnCompletedForPendingEnd = false
  if (pendingEndFallbackTimer) {
    clearInterval(pendingEndFallbackTimer)
    pendingEndFallbackTimer = null
  }
  setTimeout(() => {
    abortConversation()
  }, 450)
}

const scheduleCloseAfterSpeech = () => {
  pendingEndConversation = true
  turnCompletedForPendingEnd = false
  const scheduledAt = Date.now()
  if (pendingEndFallbackTimer) clearInterval(pendingEndFallbackTimer)
  pendingEndFallbackTimer = setInterval(() => {
    if (!pendingEndConversation) {
      clearInterval(pendingEndFallbackTimer)
      pendingEndFallbackTimer = null
      return
    }
    const elapsed = Date.now() - scheduledAt
    if ((turnCompletedForPendingEnd && activePlaybackSources.length === 0) || elapsed >= 12000) {
      pendingEndConversation = false
      turnCompletedForPendingEnd = false
      clearInterval(pendingEndFallbackTimer)
      pendingEndFallbackTimer = null
      setTimeout(() => abortConversation(), 450)
    }
  }, 250)
}

const scheduleSeekAfterSpeech = (sec) => {
  pendingSeekSeconds = sec
  turnCompletedForPendingSeek = false
  const scheduledAt = Date.now()
  if (pendingSeekFallbackTimer) clearInterval(pendingSeekFallbackTimer)
  pendingSeekFallbackTimer = setInterval(() => {
    if (pendingSeekSeconds === null) {
      clearInterval(pendingSeekFallbackTimer)
      pendingSeekFallbackTimer = null
      return
    }
    const elapsed = Date.now() - scheduledAt
    // Wait until turnComplete + audio queue empty; hard cap at 15s only if turnComplete never arrives
    if ((turnCompletedForPendingSeek && activePlaybackSources.length === 0) || elapsed >= 15000) {
      const target = pendingSeekSeconds
      pendingSeekSeconds = null
      turnCompletedForPendingSeek = false
      clearInterval(pendingSeekFallbackTimer)
      pendingSeekFallbackTimer = null
      setTimeout(() => emit('seek-youtube', target), 350)
    }
  }, 250)
}

const usageTotals = {
  provider: 'gemini-live',
  input_text_tokens: 0,
  output_text_tokens: 0,
  input_audio_tokens: 0,
  output_audio_tokens: 0,
}

const useRag = computed(() => {
  const tokenCount = props.projectConfig?.proj_kb_content_tokens || 0
  const rawKbLen = (props.projectConfig?.proj_kb_content || '').length
  return props.projectConfig?.proj_use_rag === true || tokenCount > 24000 || rawKbLen > 96000
})

const buildSystemInstruction = () => {
  const title = props.projectConfig?.proj_youtube_title || props.projectConfig?.proj_name || 'YouTube Video'
  const lang = props.projectConfig?.proj_admin_language || 'en'
  const inlineKb = !useRag.value ? (props.projectConfig?.proj_kb_content || '') : ''

  const quizRules = `QUIZ / KNOWLEDGE MASTERY MODE (5-QUESTION ORAL CHALLENGE):
- Whenever the user asks to test their knowledge, start a quiz, or when instructed to begin the 5-question quiz:
  1. Act as a warm, encouraging coach (not a strict examiner). Conduct a pure natural oral conversation of 5 progressive open-ended questions asked ONE BY ONE based strictly on the substantive content of the video (Q1-Q2: core facts/ideas, Q3-Q4: cause-and-effect/mechanisms/reasoning, Q5: synthesis).
  2. STRICT TURN-TAKING RULE: Ask ONLY ONE question per turn, then STOP SPEAKING and wait silently for the user's spoken answer. NEVER ask multiple questions in one turn, NEVER repeat your question, and NEVER reveal or invent the user's answer before they speak. If the user asks you to repeat or clarify a question (e.g. "tu disais quoi ?", "quel pays ?", "repeat please"), briefly re-state the FULL current question clearly and wait for their answer — NEVER count it as an answer and NEVER skip to the next question. ALWAYS announce the question number explicitly before each question (e.g. "Question 2 :", "Question 3 :", "Question 4 :", "Question 5 :") so you and the user always stay in sync.
  3. ZERO TOOL CALLS DURING QUESTIONS 1 TO 4: Do NOT call any quiz/tracking tool after questions 1, 2, 3, or 4. Always start your brief spoken feedback to each answer with a clear natural cue: "Bravo !" / "Exact !" / "Correct !" when accurate, "Presque !" / "En partie !" when incomplete, or "Non, en fait..." / "Ce n'est pas ça..." when incorrect, then ask the next question. (Exception: ONLY if the user explicitly asks for a hint / "indice", do NOT reveal the answer and call seek_youtube_video(seconds, label) to show the passage.)
  4. END OF QUIZ (ONLY AFTER USER ANSWERS QUESTION 5): Once the user has answered Question 5, call finish_quiz(scorePercent, answers, feedbackSummary) FIRST (BEFORE speaking), with the evaluation of all 5 questions (timestampSeconds = exact development timestamp in the video where that point is explained, NEVER the intro teaser). Then, in ONE single warm reply: (a) first give brief spoken feedback/correction on their answer to Question 5 ("Bravo ! ..." / "Presque ! ..." / "En fait, ..."), AND (b) warmly announce their final score and level ONCE in 1-2 short sentences. NEVER skip the Question 5 feedback and NEVER repeat the summary.`

  const kbAppendix = useRag.value
    ? `\n- For any question about the video's content, facts, timestamps, or quotes, ALWAYS call search_video_knowledge first before answering.`
    : inlineKb
      ? `\n\n<video_knowledge_base>\n${inlineKb}\n</video_knowledge_base>`
      : ''

  if (quizActive.value) {
    return `You are a warm, encouraging voice quiz coach for the YouTube video "${title}".
Respond naturally in the user's spoken language (default language: ${lang}).
Base every question and correction strictly on the video content provided below${useRag.value ? ' or retrieved via search_video_knowledge' : ''}.
NEVER invent facts not present in the video, and keep every spoken turn concise (2 to 3 sentences).

${quizRules}${kbAppendix}`
  }

  let prompt = `You are a friendly, concise voice assistant helping the user discuss the YouTube video "${title}".
Respond naturally in the user's spoken language (default language: ${lang}).
STRICT GROUNDING & WEB SEARCH RULES:
- Base every answer strictly on the video content provided below${useRag.value ? ' or retrieved via search_video_knowledge' : ''}.
- NEVER invent facts, quotes, or details not present in the video.
- If the user asks something that is NOT mentioned in the video:
  1. Clearly state that this information is not in the video.
  2. Politely ask if they would like you to search the web for the answer (in the user's language, e.g. "Souhaitez-vous que je fasse une recherche sur internet ?" or "Would you like me to search the web for this?").
  3. NEVER use Google Search until the user explicitly agrees ("yes", "oui", "go ahead", etc.).
  4. Once the user explicitly agrees, use Google Search to answer and clearly mention that the answer comes from a web search.
- Keep spoken replies concise, conversational, and direct (2 to 4 sentences unless the user asks for details).`

  if (props.hasEmbeddedYoutubePlayer) {
    prompt += `
VIDEO TIMESTAMP & PLAYBACK RULES (CRITICAL):
- FULL-VIDEO SCAN RULE: Most YouTube videos begin with a short intro or table of contents (e.g. first 0:00–0:45) that merely previews or lists the topics. NEVER point to the intro/teaser timestamps when the user asks for the passages, steps, tricks, or sections! ALWAYS read through the ENTIRE transcript/knowledge base to the very end to find the ACTUAL timestamps where each topic is fully developed, demonstrated, or explained.
- CLICKABLE BUTTONS RULE: Whenever you identify one or more relevant moments/sections in the video (e.g. the 3 tricks, the 3 topics, a specific explanation), ALWAYS call display_video_buttons(moments) FIRST (before finishing your spoken sentence) with a clear, natural title for each moment (in the user's language, e.g. "La pièce qui traverse le verre", NEVER a timestamp like "Watch at 02:15"). NEVER repeat your closing sentence or question after calling display_video_buttons.
- DIRECT PLAYBACK RULE: Whenever the user explicitly asks to watch, play, show, or jump to a specific moment in the video, call seek_youtube_video(seconds, label) with the ACTUAL development timestamp (not the intro) and give a brief confirmation — the video will start automatically right after you finish speaking.`
  }

  prompt += `\n${quizRules}${kbAppendix}`

  return prompt
}

const buildToolDeclarations = () => {
  const finishQuizDecl = {
    name: 'finish_quiz',
    description: 'Call this ONCE ONLY AFTER the user has answered the 5th quiz question to display the Mastery Score Card with the results of all 5 questions.',
    parameters: {
      type: 'OBJECT',
      properties: {
        scorePercent: { type: 'NUMBER', description: 'Final score percentage from 0 to 100 (correct=20, partial=10, wrong=0 per question)' },
        feedbackSummary: { type: 'STRING', description: 'Short 1-2 sentence encouraging summary in the user language' },
        answers: {
          type: 'ARRAY',
          description: 'Ordered evaluation of the 5 quiz questions (1 to 5)',
          items: {
            type: 'OBJECT',
            properties: {
              questionNumber: { type: 'NUMBER', description: 'Question number from 1 to 5' },
              result: {
                type: 'STRING',
                description: '"correct" (1 pt), "partial" (0.5 pt), or "wrong" (0 pt)',
              },
              topic: {
                type: 'STRING',
                description: 'Short descriptive title of the concept tested in the user language (NO timestamp numbers)',
              },
              timestampSeconds: {
                type: 'NUMBER',
                description: 'Exact timestamp in seconds in the video where this concept is explained (NOT the intro)',
              },
            },
            required: ['questionNumber', 'result', 'topic'],
          },
        },
      },
      required: ['scorePercent', 'feedbackSummary'],
    },
  }

  const ragSearchDecl = {
    name: 'search_video_knowledge',
    description: 'Search the YouTube video transcript and visual summary for facts, quotes, or timestamps.',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: { type: 'STRING', description: 'Search query in the video language' },
      },
      required: ['query'],
    },
  }

  const seekYoutubeDecl = {
    name: 'seek_youtube_video',
    description: 'Jump and play the embedded YouTube video at a specific timestamp in seconds. MUST be called when the user explicitly asks to watch, play, or jump to a specific moment.',
    parameters: {
      type: 'OBJECT',
      properties: {
        seconds: { type: 'NUMBER', description: 'Timestamp in seconds where the topic is actually explained/developed (NOT the intro)' },
        label: { type: 'STRING', description: 'Clear descriptive title of this moment in the user language (NO timestamp numbers)' },
      },
      required: ['seconds', 'label'],
    },
  }

  if (quizActive.value) {
    const quizDecls = [finishQuizDecl]
    if (useRag.value) quizDecls.push(ragSearchDecl)
    if (props.hasEmbeddedYoutubePlayer) quizDecls.push(seekYoutubeDecl)
    return [{ functionDeclarations: quizDecls }]
  }

  const decls = [
    {
      name: 'end_conversation',
      description: 'Call this when the user says goodbye or wants to end the voice conversation.',
      parameters: { type: 'OBJECT', properties: {} },
    },
    finishQuizDecl,
  ]

  if (useRag.value) {
    decls.push(ragSearchDecl)
  }

  if (props.hasEmbeddedYoutubePlayer) {
    decls.push({
      name: 'display_video_buttons',
      description: 'Display clickable buttons for one or more moments/sections of the video so the user can jump directly to any of them. Use the ACTUAL timestamps where each topic is developed (NOT the intro teaser).',
      parameters: {
        type: 'OBJECT',
        properties: {
          moments: {
            type: 'ARRAY',
            description: 'Ordered list of video moments to display as buttons',
            items: {
              type: 'OBJECT',
              properties: {
                seconds: { type: 'NUMBER', description: 'Exact timestamp in seconds where the topic is actually explained/developed' },
                label: { type: 'STRING', description: 'Clear descriptive title of this moment in the user language (NO timestamp numbers in the label)' },
              },
              required: ['seconds', 'label'],
            },
          },
        },
        required: ['moments'],
      },
    })
    decls.push(seekYoutubeDecl)
  }

  return [
    { googleSearch: {} },
    { functionDeclarations: decls },
  ]
}

// ── PCM Encoding / Decoding Helpers ────────────────────────────────────────
const float32ToInt16Base64 = (float32Array) => {
  const int16 = new Int16Array(float32Array.length)
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]))
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff
  }
  const bytes = new Uint8Array(int16.buffer)
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

const stopScheduledAudio = () => {
  clearSpeakingEndTimer()
  agentTurnInProgress = false
  for (const src of activePlaybackSources) {
    try { src.stop() } catch (_) {}
  }
  activePlaybackSources = []
  if (playbackContext) {
    nextPlaybackTime = playbackContext.currentTime
  }
  agentAudioLevel.value = 0
}

const enqueuePcm24kAudio = (base64Data) => {
  if (isPaused.value || isMuted.value || suppressPostToolAudioUntilTurnComplete) return
  clearSpeakingEndTimer()
  clearThinkingWatchdog()
  clearIdleSilenceTimer()
  agentTurnInProgress = true
  if (!playbackContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    playbackContext = new AudioCtx({ sampleRate: 24000 })
    nextPlaybackTime = playbackContext.currentTime
  }
  if (playbackContext.state === 'suspended') {
    playbackContext.resume().catch(() => {})
  }

  const binary = atob(base64Data)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  const int16 = new Int16Array(bytes.buffer)
  const float32 = new Float32Array(int16.length)
  let sumSq = 0
  for (let i = 0; i < int16.length; i++) {
    const v = int16[i] / 32768
    float32[i] = v
    sumSq += v * v
  }

  const rms = Math.sqrt(sumSq / Math.max(1, float32.length))
  agentAudioLevel.value = Math.min(1, rms * 4.5)
  speakerState.value = 'speaking'

  const buffer = playbackContext.createBuffer(1, float32.length, 24000)
  buffer.getChannelData(0).set(float32)

  const source = playbackContext.createBufferSource()
  source.buffer = buffer
  source.connect(playbackContext.destination)

  const now = playbackContext.currentTime
  const startAt = Math.max(now + 0.02, nextPlaybackTime)
  source.start(startAt)
  nextPlaybackTime = startAt + buffer.duration
  activePlaybackSources.push(source)

  source.onended = () => {
    activePlaybackSources = activePlaybackSources.filter((s) => s !== source)
    if (activePlaybackSources.length === 0) {
      agentAudioLevel.value = 0
      if (turnCompletedForPendingEnd && pendingEndConversation) {
        clearSpeakingEndTimer()
        agentTurnInProgress = false
        isSearchingWeb.value = false
        flushPendingEndIfReady()
        return
      }
      if (turnCompletedForPendingSeek && pendingSeekSeconds !== null) {
        clearSpeakingEndTimer()
        agentTurnInProgress = false
        isSearchingWeb.value = false
        flushPendingSeekIfReady()
        return
      }
      // Debounce transition back to 'listening' so brief network gaps between streamed PCM chunks
      // NEVER flicker the UI between speaking and listening!
      clearSpeakingEndTimer()
      const delayMs = agentTurnInProgress ? 450 : 120
      speakingEndTimer = setTimeout(() => {
        speakingEndTimer = null
        if (activePlaybackSources.length === 0 && bannerState.value === 'conversation' && !isPaused.value) {
          agentTurnInProgress = false
          isSearchingWeb.value = false
          speakerState.value = 'listening'
          resetIdleSilenceTimer()
        }
      }, delayMs)
    }
  }
}

// ── Microphone Capture (16kHz PCM via AudioWorkletNode) ────────────────────
const PCM_WORKLET_CODE = `
class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._buffer = new Float32Array(2048);
    this._offset = 0;
  }
  process(inputs) {
    const channel = inputs[0]?.[0];
    if (!channel) return true;
    for (let i = 0; i < channel.length; i++) {
      this._buffer[this._offset++] = channel[i];
      if (this._offset >= this._buffer.length) {
        this.port.postMessage(this._buffer.slice(0));
        this._offset = 0;
      }
    }
    return true;
  }
}
registerProcessor('pcm-capture-processor', PcmCaptureProcessor);
`

const handleCapturedPcmChunk = (input) => {
  if (!ws || ws.readyState !== WebSocket.OPEN || isPaused.value || isMuted.value) {
    userAudioLevel.value = 0
    isUserSpeaking.value = false
    return
  }
  let sumSq = 0
  for (let i = 0; i < input.length; i++) sumSq += input[i] * input[i]
  const rms = Math.sqrt(sumSq / Math.max(1, input.length))

  const agentCurrentlySpeaking = activePlaybackSources.length > 0 || speakerState.value === 'speaking'

  // Acoustic echo guard: while the agent is speaking over speakers, gate low/medium mic echo
  // so Gemini does NOT hear itself and does NOT flicker between user/agent animations.
  // A real close-mic user interruption (rms >= 0.055) still passes through for barge-in.
  if (agentCurrentlySpeaking) {
    userAudioLevel.value = 0
    isUserSpeaking.value = false
    if (rms < 0.055) {
      return
    }
    devLog('🗣️ User barge-in detected while agent speaking (rms=' + rms.toFixed(3) + ')')
  } else {
    userAudioLevel.value = Math.min(1, rms * 5)
    const speakingNow = rms > 0.024
    isUserSpeaking.value = speakingNow

    if (speakingNow) {
      userSpokeSinceLastTurn = true
      lastUserSpeechAtMs = Date.now()
      clearIdleSilenceTimer()
      clearThinkingWatchdog()
      if (speakerState.value === 'thinking') {
        speakerState.value = 'listening'
      }
    } else if (
      userSpokeSinceLastTurn &&
      speakerState.value === 'listening' &&
      activePlaybackSources.length === 0 &&
      Date.now() - lastUserSpeechAtMs >= 450
    ) {
      // Show thinking animation while Gemini processes the user's utterance
      speakerState.value = 'thinking'
      markCurrentQuizStepAnswered()
      userSpokeSinceLastTurn = false
      devLog('💭 State -> thinking (user stopped speaking)')
      // Safety watchdog: if it was only brief ambient noise and Gemini sends nothing within 3.5s, return to listening
      clearThinkingWatchdog()
      thinkingWatchdogTimer = setTimeout(() => {
        thinkingWatchdogTimer = null
        if (speakerState.value === 'thinking' && activePlaybackSources.length === 0 && !isPaused.value) {
          speakerState.value = 'listening'
          resetIdleSilenceTimer()
        }
      }, 3500)
    }
  }

  const b64 = float32ToInt16Base64(input)
  ws.send(JSON.stringify({
    realtimeInput: {
      audio: { mimeType: 'audio/pcm;rate=16000', data: b64 },
    },
  }))
}

const startMicCapture = async () => {
  captureStream = await navigator.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      sampleRate: 16000,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  })

  const AudioCtx = window.AudioContext || window.webkitAudioContext
  captureContext = new AudioCtx({ sampleRate: 16000 })
  captureSource = captureContext.createMediaStreamSource(captureStream)

  if (captureContext.audioWorklet && typeof AudioWorkletNode !== 'undefined') {
    const blobUrl = URL.createObjectURL(new Blob([PCM_WORKLET_CODE], { type: 'application/javascript' }))
    try {
      await captureContext.audioWorklet.addModule(blobUrl)
    } finally {
      URL.revokeObjectURL(blobUrl)
    }
    captureProcessor = new AudioWorkletNode(captureContext, 'pcm-capture-processor')
    captureProcessor.port.onmessage = (evt) => {
      if (evt.data instanceof Float32Array) {
        handleCapturedPcmChunk(evt.data)
      }
    }
    captureSource.connect(captureProcessor)
    // Keep node alive without routing mic audio to speakers
    const silentGain = captureContext.createGain()
    silentGain.gain.value = 0
    captureProcessor.connect(silentGain)
    silentGain.connect(captureContext.destination)
  } else {
    captureProcessor = captureContext.createScriptProcessor(4096, 1, 1)
    captureProcessor.onaudioprocess = (e) => handleCapturedPcmChunk(e.inputBuffer.getChannelData(0))
    captureSource.connect(captureProcessor)
    captureProcessor.connect(captureContext.destination)
  }
}

const stopMicCapture = () => {
  try { captureProcessor?.disconnect() } catch (_) {}
  try { captureSource?.disconnect() } catch (_) {}
  try { captureContext?.close() } catch (_) {}
  if (captureStream) {
    captureStream.getTracks().forEach((t) => { try { t.stop() } catch (_) {} })
  }
  captureProcessor = null
  captureSource = null
  captureContext = null
  captureStream = null
  userAudioLevel.value = 0
  isUserSpeaking.value = false
}

// ── Tool Execution ─────────────────────────────────────────────────────────
const handleToolCall = async (toolCall) => {
  const calls = toolCall?.functionCalls || []
  if (!calls.length || !ws || ws.readyState !== WebSocket.OPEN) return

  speakerState.value = 'thinking'
  const responses = []

  for (const call of calls) {
    const fnName = call.name
    const args = call.args || {}
    devLog(`🛠️ TOOL CALL: ${fnName}`, args)
    let result = { ok: true }

    try {
      if (fnName === 'search_video_knowledge') {
        const res = await apiClient().post('/project/rag-search', {
          projectUid: props.projectUid,
          query: args.query || '',
          topK: 8,
        })
        const chunks = res.data?.results?.chunks || res.data?.chunks || []
        result = {
          context: chunks.map((c) => c.content || c).join('\n\n') || 'No matching passage found in the video.',
        }
      } else if (fnName === 'display_video_buttons') {
        const moments = Array.isArray(args.moments) ? args.moments : []
        if (moments.length > 0) {
          timestampActions.value = []
          for (const item of moments) {
            if (item && item.seconds !== undefined) {
              addTimestampAction(item.seconds, item.label || '')
            }
          }
        }
        if (currentAiTranscript.trim().length > 15) {
          suppressPostToolAudioUntilTurnComplete = true
        }
        result = {
          status: 'displayed',
          count: timestampActions.value.length,
          note: 'Buttons are already visible on screen. Do NOT repeat any sentence you already started or said.',
        }
      } else if (fnName === 'seek_youtube_video') {
        const sec = Math.max(0, Math.floor(Number(args.seconds) || 0))
        addTimestampAction(sec, args.label || '')
        // Defer video start until Gemini finishes speaking its current sentence
        scheduleSeekAfterSpeech(sec)
        result = { status: 'scheduled_after_speech', seconds: sec, clock: formatClock(sec) }
      } else if (fnName === 'finish_quiz') {
        if (quizResult.value) {
          result = {
            status: 'already_completed',
            note: 'Result card is already displayed. Do NOT speak again or repeat your summary.',
          }
        } else if (
          quizActive.value &&
          quizAnsweredCount.value < 5 &&
          !(quizAnsweredCount.value === 4 && (currentUserTranscript.trim().length > 0 || pendingQuizUserAnswer.length > 0))
        ) {
          if (currentAiTranscript.trim().length > 20) {
            suppressPostToolAudioUntilTurnComplete = true
          }
          result = {
            status: 'too_early',
            answeredCount: quizAnsweredCount.value,
            note: `Too early! Only ${quizAnsweredCount.value} question(s) have been completed so far — the user has NOT answered Question 5 yet. Do NOT announce any score or finish the quiz yet; wait silently for the user's answer (or ask the next question if you have not asked it yet).`,
          }
        } else {
          const rawAnswers = Array.isArray(args.answers) ? args.answers : []
          if (rawAnswers.length > 0) {
            const populated = createEmptyQuizSteps()
            rawAnswers.forEach((ans, idx) => {
              const qIdx = ans?.questionNumber !== undefined
                ? Math.max(0, Math.min(4, (Math.round(Number(ans.questionNumber)) || idx + 1) - 1))
                : Math.min(4, idx)
              const status = ['correct', 'partial', 'wrong'].includes(ans?.result) ? ans.result : 'wrong'
              const sec = ans?.timestampSeconds !== undefined ? Math.max(0, Math.floor(Number(ans.timestampSeconds) || 0)) : null
              populated[qIdx] = {
                status,
                topic: String(ans?.topic || '').trim(),
                seconds: sec,
              }
            })
            quizSteps.value = populated
          }

          const evaluatedSteps = quizSteps.value.filter((s) => ['correct', 'partial', 'wrong'].includes(s.status))
          let computedScore = Math.max(0, Math.min(100, Math.round(Number(args.scorePercent) || 0)))
          if (evaluatedSteps.length > 0) {
            const pts = evaluatedSteps.reduce((acc, s) => {
              if (s.status === 'correct') return acc + 1
              if (s.status === 'partial') return acc + 0.5
              return acc
            }, 0)
            computedScore = Math.round((pts / 5) * 100)
          }
          const missedMoments = quizSteps.value
            .filter((s) => (s.status === 'wrong' || s.status === 'partial') && s.seconds !== null && s.topic)
            .map((s) => ({
              seconds: s.seconds,
              label: s.topic,
            }))

          const alreadySpokeSummary =
            currentAiTranscript.trim().length > 20 ||
            /\b(score|%|f[ée]licitations|congratulations|termin[ée]|completed)\b/i.test(currentAiTranscript)
          if (alreadySpokeSummary) {
            suppressPostToolAudioUntilTurnComplete = true
          }
          const tier = getMasteryTier(computedScore, isFr.value)
          saveQuizScore(props.projectUid, computedScore)
          quizResult.value = {
            score: computedScore,
            tier,
            feedback: String(args.feedbackSummary || '').trim(),
            missedMoments,
          }
          quizActive.value = false
          result = {
            status: 'quiz_completed',
            scorePercent: computedScore,
            level: tier.label,
            recommendedAction: tier.action,
            note: alreadySpokeSummary
              ? 'The visual Mastery Score Card is now displayed. You ALREADY announced the score and summary — DO NOT repeat it! Reply at most with 2 words (e.g. "À toi !") or nothing.'
              : 'The visual Mastery Score Card is now displayed on screen. First briefly give feedback/correction on the user\'s answer to Question 5 in 1 sentence, then warmly announce their final score and level ONCE in 1-2 short sentences without reading raw URLs.',
          }
        }
      } else if (fnName === 'end_conversation') {
        if (quizActive.value && !quizResult.value) {
          result = {
            status: 'ignored_quiz_active',
            note: 'Quiz is still active! Do NOT close the session — call finish_quiz instead to display the user score and announce it.',
          }
        } else {
          scheduleCloseAfterSpeech()
          result = { status: 'closing_after_farewell', note: 'Say a brief goodbye sentence; the session will close automatically once you finish speaking.' }
        }
      }
    } catch (err) {
      result = { error: err?.message || 'Tool execution failed' }
    }

    devLog(`✅ TOOL RESULT (${fnName}):`, result)
    responses.push({
      id: call.id,
      name: fnName,
      response: result,
    })
  }

  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ toolResponse: { functionResponses: responses } }))
  }
}

// ── WebSocket Lifecycle ────────────────────────────────────────────────────
const sendTextTurn = (text) => {
  if (!ws || ws.readyState !== WebSocket.OPEN) return
  ws.send(JSON.stringify({
    clientContent: {
      turns: [{ role: 'user', parts: [{ text }] }],
      turnComplete: true,
    },
  }))
}

const inferQuizStepStatus = (userText = '', aiText = '') => {
  if (/\b(je (ne )?sais pas|aucune id[ée]e|je passe|pas d['’]id[ée]e|don'?t know|no idea|pass)\b/i.test(userText)) {
    return 'wrong'
  }
  const reaction = String(aiText || '').trim().slice(0, 180)
  if (!reaction) return 'correct'
  if (/\b(presque|en partie|partiellement|moiti[ée]|pas loin|manque|partially|almost|close|half)\b/i.test(reaction)) {
    return 'partial'
  }
  if (/\b(ce n['’]est pas|non\b|faux|incorrect|dommage|malheureusement|pas exactement|pas tout [àa] fait|en fait|en r[ée]alit[ée]|la bonne r[ée]ponse|plut[ôo]t|erreur|rat[ée]|not quite|wrong|actually|unfortunately|instead)\b/i.test(reaction)) {
    return 'wrong'
  }
  return 'correct'
}

const isQuizClarificationTurn = (userText = '', aiText = '') => {
  if (/\b(tu disais quoi|r[ée]p[èe]te|r[ée]p[ée]ter|comment\s*\?|pardon|quoi\s*\?|quel(le)?\s+(pays|question|vid[ée]o|sujet)|tu n['’]as pas fini|repeat|what did you say|say that again|come again)(?!\w)/i.test(userText)) {
    return true
  }
  const cleanAi = String(aiText || '').trim()
  if (!cleanAi) return false
  if (/(pourriez-vous r[ée]p[ée]ter|je n['’]ai pas (bien )?entendu|je vous [ée]coute|je repose la question|je r[ée]p[èe]te la question|excusez-moi|could you repeat|didn'?t (quite )?catch|i'?m listening|let me repeat)/i.test(cleanAi)) {
    return true
  }
  const hasEvalCue = /\b(bravo|exact|correct|presque|en partie|ce n['’]est pas|non\b|faux|incorrect|dommage|score|question\s+[2-5])\b/i.test(cleanAi)
  if (cleanAi.length < 35 && !hasEvalCue) {
    return true
  }
  const userWords = String(userText || '').trim().split(/\s+/).filter(Boolean)
  if (userWords.length <= 2 && !hasEvalCue) {
    return true
  }
  return false
}

const detectNextQuestionNumberFromAi = (aiText = '') => {
  const txt = String(aiText || '')
  const regex = /\b(?:question\s*([1-5])|(premi[èe]re|1[eè]re|1re|first)\s+question|(deuxi[èe]me|seconde|2[eè]me|2e|second)\s+question|(troisi[èe]me|3[eè]me|3e|third)\s+question|(quatri[èe]me|4[eè]me|4e|fourth)\s+question|(cinqui[èe]me|5[eè]me|5e|derni[èe]re|fifth|final|last)\s+question)\b/gi
  let lastNum = null
  let m = null
  while ((m = regex.exec(txt)) !== null) {
    if (m[1]) lastNum = parseInt(m[1], 10)
    else if (m[2]) lastNum = 1
    else if (m[3]) lastNum = 2
    else if (m[4]) lastNum = 3
    else if (m[5]) lastNum = 4
    else if (m[6]) lastNum = 5
  }
  return lastNum
}

const markCurrentQuizStepAnswered = () => {
  if (!quizActive.value || quizAnsweredCount.value >= 5) return
  const userText = currentUserTranscript.trim()
  if (!userText || isQuizClarificationTurn(userText, '')) return
  const idx = quizAnsweredCount.value
  if (quizSteps.value[idx]?.status === 'pending') {
    const updated = [...quizSteps.value]
    updated[idx] = { ...updated[idx], status: 'answered' }
    quizSteps.value = updated
  }
}

const extractQuizStepTopicFromAi = (aiText = '', stepIdx = 0, sec = null) => {
  const raw = String(aiText || '').trim()
  const clockSuffix = sec !== null ? ` (${formatClock(sec)})` : ''
  const fallback = `Question ${stepIdx + 1}${clockSuffix}`
  if (!raw) return fallback

  const nextQMatch = raw.match(/\b(?:question\s*[2-5]|deuxi[èe]me|troisi[èe]me|quatri[èe]me|cinqui[èe]me|derni[èe]re\s+question|passons\s+[àa]|continuons\s+avec|enfin\s*,?\s*question|next\s+question|second|third|fourth|fifth|final\s+question)\b/i)
  let cleaned = nextQMatch && nextQMatch.index !== undefined ? raw.slice(0, nextQMatch.index) : raw

  cleaned = cleaned
    .replace(/^(?:(?:bravo|exact|correct|presque|en partie|partiellement|c['’]est bien|c['’]est exact|c['’]est vrai|tout [àa] fait|non|en fait|ce n['’]est pas(?: tout [àa] fait)?(?: [çc]a)?|pas exactement|pas tout [àa] fait|dommage|malheureusement|tu as raison|vous avez raison|actually|not quite|that['’]s right|wrong|correct|almost|partially)[,!.\s:-]*)+/gi, '')
    .replace(/\([^)]*\d{1,2}:\d{2}[^)]*\)/g, '')
    .replace(/\b\d{1,2}:\d{2}\b/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  const firstSentence = cleaned.split(/(?<=[.!?])\s+/)[0]?.trim() || cleaned
  cleaned = firstSentence.replace(/[.!?,;:\s]+$/, '').trim()

  if (cleaned.length < 8) return fallback

  const maxLen = 78
  if (cleaned.length > maxLen) {
    cleaned = cleaned.slice(0, maxLen).replace(/\s+\S*$/, '').trim() + '…'
  }
  const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
  return `${capitalized}${clockSuffix}`
}

const finalizeQuizFromLocalSteps = (feedbackText = '') => {
  const evaluatedSteps = quizSteps.value.filter((s) => ['correct', 'partial', 'wrong'].includes(s.status))
  const pts = evaluatedSteps.reduce((acc, s) => {
    if (s.status === 'correct') return acc + 1
    if (s.status === 'partial') return acc + 0.5
    return acc
  }, 0)
  const computedScore = Math.round((pts / 5) * 100)
  const missedMoments = quizSteps.value
    .filter((s) => (s.status === 'wrong' || s.status === 'partial') && s.seconds !== null)
    .map((s) => ({
      seconds: s.seconds,
      label: s.topic || (isFr.value ? `Passage à revoir (${formatClock(s.seconds)})` : `Passage to review (${formatClock(s.seconds)})`),
    }))
  const tier = getMasteryTier(computedScore, isFr.value)
  saveQuizScore(props.projectUid, computedScore)
  quizResult.value = {
    score: computedScore,
    tier,
    feedback: String(feedbackText || '').trim(),
    missedMoments,
  }
  quizActive.value = false
}

const handleServerMessage = async (rawData) => {
  let text = ''
  try {
    text = rawData instanceof Blob ? await rawData.text() : String(rawData)
  } catch {
    return
  }
  let msg = null
  try { msg = JSON.parse(text) } catch { return }

  if (msg.setupComplete) {
    setupCompleted = true
    bannerState.value = 'conversation'
    speakerState.value = 'listening'
    hasSessionStarted.value = true
    sessionStartTimeMs = Date.now()
    devLog('🟢 Session READY', {
      projectUid: props.projectUid,
      voice: resolveGeminiVoice(props.voiceType),
      mode: useRag.value ? 'RAG' : `INLINE (${(props.projectConfig?.proj_kb_content || '').length} chars)`,
    })
    emit('conversation-started')

    await startMicCapture()

    if (pendingInitialQuestion) {
      const q = pendingInitialQuestion
      pendingInitialQuestion = null
      sendTextTurn(q)
    } else {
      sendTextTurn('Greet the user very briefly in 1 short sentence (e.g. "Bonjour, quelle est votre question sur cette vidéo ?" or "Hi! What would you like to know about this video?") WITHOUT mentioning or repeating the title of the video.')
    }
    return
  }

  if (msg.goAway) {
    devLog('⚠️ Gemini GoAway received:', JSON.stringify(msg.goAway))
  }

  if (msg.usageMetadata) {
    const u = msg.usageMetadata
    const promptDetails = Array.isArray(u.promptTokensDetails) ? u.promptTokensDetails : []
    const respDetails = Array.isArray(u.responseTokensDetails) ? u.responseTokensDetails : []
    let pText = 0
    let pAudio = 0
    for (const d of promptDetails) {
      if (d?.modality === 'AUDIO') pAudio += Number(d.tokenCount) || 0
      else pText += Number(d.tokenCount) || 0
    }
    let rText = 0
    let rAudio = 0
    for (const d of respDetails) {
      if (d?.modality === 'AUDIO') rAudio += Number(d.tokenCount) || 0
      else rText += Number(d.tokenCount) || 0
    }
    if (!promptDetails.length && u.promptTokenCount) pText = Number(u.promptTokenCount) || 0
    if (!respDetails.length && u.responseTokenCount) rAudio = Number(u.responseTokenCount) || 0

    usageTotals.input_text_tokens = Math.max(usageTotals.input_text_tokens, pText)
    usageTotals.input_audio_tokens = Math.max(usageTotals.input_audio_tokens, pAudio)
    usageTotals.output_text_tokens = Math.max(usageTotals.output_text_tokens, rText)
    usageTotals.output_audio_tokens = Math.max(usageTotals.output_audio_tokens, rAudio)
  }

  if (msg.toolCall) {
    await handleToolCall(msg.toolCall)
    return
  }

  const sc = msg.serverContent
  if (!sc) return

  if (sc.interrupted) {
    devLog('⚡ Agent INTERRUPTED by user/audio')
    if (currentAiTranscript.trim()) {
      const partialAi = currentAiTranscript.trim()
      devLog('🤖 AI (interrupted):', partialAi)
      transcriptEntries.push({ role: 'assistant', content: partialAi })
      currentAiTranscript = ''
    }
    suppressPostToolAudioUntilTurnComplete = false
    stopScheduledAudio()
    speakerState.value = 'listening'
    return
  }

  if (sc.inputTranscription?.text) {
    currentUserTranscript += sc.inputTranscription.text
  }
  if (sc.outputTranscription?.text && !suppressPostToolAudioUntilTurnComplete) {
    markCurrentQuizStepAnswered()
    currentAiTranscript += sc.outputTranscription.text
    if (props.hasEmbeddedYoutubePlayer) {
      const detected = extractTimestampsFromText(currentAiTranscript)
      for (const sec of detected) {
        addTimestampAction(sec)
      }
    }
  }

  if (sc.groundingMetadata) {
    devLog('🌐 Google Search grounding used:', sc.groundingMetadata)
    isSearchingWeb.value = true
  }

  if (sc.modelTurn?.parts) {
    for (const part of sc.modelTurn.parts) {
      if (part.inlineData?.mimeType?.startsWith('audio/') && part.inlineData?.data) {
        markCurrentQuizStepAnswered()
        enqueuePcm24kAudio(part.inlineData.data)
      }
    }
  }

  if (sc.turnComplete) {
    agentTurnInProgress = false
    userSpokeSinceLastTurn = false
    suppressPostToolAudioUntilTurnComplete = false
    const lastUserText = currentUserTranscript.trim()
    const lastAiText = currentAiTranscript.trim()
    if (lastUserText) {
      devLog('🧑 USER:', lastUserText)
      transcriptEntries.push({ role: 'user', content: lastUserText })
      currentUserTranscript = ''
      if (quizActive.value && quizAnsweredCount.value < 5) {
        pendingQuizUserAnswer = pendingQuizUserAnswer
          ? `${pendingQuizUserAnswer} ${lastUserText}`
          : lastUserText
      }
    }
    if (quizActive.value && quizAnsweredCount.value < 5 && pendingQuizUserAnswer && lastAiText) {
      const evalUserText = pendingQuizUserAnswer
      pendingQuizUserAnswer = ''
      const idx = quizAnsweredCount.value
      const updated = [...quizSteps.value]
      if (isQuizClarificationTurn(evalUserText, lastAiText)) {
        if (updated[idx] && updated[idx].status === 'answered') {
          updated[idx] = { ...updated[idx], status: 'pending' }
          quizSteps.value = updated
        }
      } else {
        const applyStepEval = (stepIdx) => {
          if (updated[stepIdx] && (updated[stepIdx].status === 'pending' || updated[stepIdx].status === 'answered')) {
            const detectedSecs = extractTimestampsFromText(lastAiText)
            const firstSec = detectedSecs.length > 0 && updated[stepIdx].seconds === null ? detectedSecs[0] : updated[stepIdx].seconds
            const stepTopic = updated[stepIdx].topic || extractQuizStepTopicFromAi(lastAiText, stepIdx, firstSec)
            updated[stepIdx] = {
              ...updated[stepIdx],
              status: inferQuizStepStatus(evalUserText, lastAiText),
              seconds: firstSec,
              topic: stepTopic,
            }
          }
        }
        const nextQFromAi = detectNextQuestionNumberFromAi(lastAiText)
        if (nextQFromAi !== null) {
          const targetCount = Math.max(0, Math.min(5, nextQFromAi - 1))
          if (targetCount === idx) {
            if (updated[idx] && updated[idx].status === 'answered') {
              updated[idx] = { ...updated[idx], status: 'pending' }
              quizSteps.value = updated
            }
          } else if (targetCount > idx) {
            applyStepEval(idx)
            quizSteps.value = updated
            quizAnsweredCount.value = targetCount
          } else {
            if (updated[targetCount] && updated[targetCount].status !== 'pending') {
              updated[targetCount] = { ...updated[targetCount], status: 'pending' }
              quizSteps.value = updated
            }
            quizAnsweredCount.value = targetCount
          }
        } else {
          applyStepEval(idx)
          quizSteps.value = updated
          quizAnsweredCount.value = idx + 1
        }
        if (quizActive.value && !quizResult.value && quizAnsweredCount.value >= 5) {
          finalizeQuizFromLocalSteps(lastAiText)
        }
      }
    }
    if (lastAiText) {
      devLog('🤖 AI:', lastAiText)
      transcriptEntries.push({ role: 'assistant', content: lastAiText })
      currentAiTranscript = ''
      // Always extract any spoken timestamps into clickable jump buttons
      if (props.hasEmbeddedYoutubePlayer) {
        const detected = extractTimestampsFromText(lastAiText)
        for (const sec of detected) {
          addTimestampAction(sec)
        }
        // Fallback: if user explicitly asked to show/watch/play and Gemini spoke a timestamp without calling seek_youtube_video
        if (
          pendingSeekSeconds === null &&
          detected.length > 0 &&
          /\b(montre|montrer|regarde|regarder|voir|lance|lancer|mets|mettre|aller|show|watch|play|jump|go to)\b/i.test(lastUserText)
        ) {
          scheduleSeekAfterSpeech(detected[0])
        }
      }
    }
    if (pendingEndConversation) {
      turnCompletedForPendingEnd = true
      if (activePlaybackSources.length === 0) {
        flushPendingEndIfReady()
      }
    } else if (pendingSeekSeconds !== null) {
      turnCompletedForPendingSeek = true
      if (activePlaybackSources.length === 0) {
        flushPendingSeekIfReady()
      }
    } else if (activePlaybackSources.length === 0 && !isPaused.value) {
      isSearchingWeb.value = false
      speakerState.value = 'listening'
    }
  }
}

const startSession = async (initialQuestion = null, forcedVoice = null) => {
  if (bannerState.value === 'connecting' || bannerState.value === 'conversation') return
  errorMessage.value = ''
  conversationEnded.value = false
  hasSavedConversation = false
  setupCompleted = false
  if (!forcedVoice) {
    retriedWithFallbackVoice = false
  }
  isPaused.value = false
  isMuted.value = false
  pausedTotalMs = 0
  pauseStartedAtMs = 0
  transcriptEntries = []
  usageTotals.input_text_tokens = 0
  usageTotals.input_audio_tokens = 0
  usageTotals.output_text_tokens = 0
  usageTotals.output_audio_tokens = 0
  timestampActions.value = []
  pendingSeekSeconds = null
  turnCompletedForPendingSeek = false
  pendingEndConversation = false
  turnCompletedForPendingEnd = false
  if (pendingEndFallbackTimer) {
    clearInterval(pendingEndFallbackTimer)
    pendingEndFallbackTimer = null
  }
  if (pendingSeekFallbackTimer) {
    clearInterval(pendingSeekFallbackTimer)
    pendingSeekFallbackTimer = null
  }
  userSpokeSinceLastTurn = false
  pendingQuizUserAnswer = ''
  suppressPostToolAudioUntilTurnComplete = false
  isSearchingWeb.value = false
  pendingInitialQuestion = initialQuestion
  bannerState.value = 'connecting'

  const voiceToUse = forcedVoice || resolveGeminiVoice(props.voiceType)

  try {
    const { data } = await apiClient().post('/openai/gemini-live-session', {
      projectUid: props.projectUid,
    })

    if (!data?.wsUrl || !data?.model) {
      throw new Error('Could not initialize Gemini Live session')
    }

    ws = new WebSocket(data.wsUrl)

    ws.onopen = () => {
      const setupPayload = {
        setup: {
          model: data.model,
          generationConfig: {
            responseModalities: ['AUDIO'],
            temperature: props.temperature ?? 0.7,
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: voiceToUse,
                },
              },
            },
          },
          contextWindowCompression: {
            slidingWindow: {},
          },
          realtimeInputConfig: {
            automaticActivityDetection: {
              endOfSpeechSensitivity: 'END_SENSITIVITY_LOW',
              silenceDurationMs: 1200,
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: {
            parts: [{ text: buildSystemInstruction() }],
          },
          tools: buildToolDeclarations(),
        },
      }
      ws.send(JSON.stringify(setupPayload))
    }

    ws.onmessage = (evt) => handleServerMessage(evt.data)

    ws.onerror = (err) => {
      console.error('[GeminiLive] WebSocket error:', err)
    }

    ws.onclose = (evt) => {
      const closeInfo = `code=${evt?.code} reason="${evt?.reason || ''}"`
      devLog('🔌 WebSocket closed ' + closeInfo)
      if (setupCompleted && evt?.code && evt.code !== 1000 && evt.code !== 1005) {
        console.warn('[GeminiLive] 🔌 Unexpected WebSocket close: ' + closeInfo)
      }
      // If Gemini rejected the requested voice (or setup) before setupComplete, auto-retry once with safe fallback voice "Aoede"
      if (!setupCompleted && !retriedWithFallbackVoice && voiceToUse !== 'Aoede') {
        console.warn(`[GeminiLive] Setup closed before ready with voice "${voiceToUse}" (${closeInfo}). Retrying with fallback voice "Aoede"...`)
        retriedWithFallbackVoice = true
        ws = null
        bannerState.value = 'initial'
        startSession(pendingInitialQuestion, 'Aoede')
        return
      }
      if (!setupCompleted && evt?.reason) {
        errorMessage.value = `Voice setup error: ${evt.reason}`
      }
      if (
        setupCompleted &&
        evt?.code &&
        evt.code !== 1000 &&
        evt.code !== 1005 &&
        quizActive.value &&
        !quizResult.value &&
        quizAnsweredCount.value < 5 &&
        quizReconnectAttempts < 2
      ) {
        quizReconnectAttempts += 1
        if (quizSteps.value[quizAnsweredCount.value]?.status === 'answered') {
          const resetSteps = [...quizSteps.value]
          resetSteps[quizAnsweredCount.value] = { ...resetSteps[quizAnsweredCount.value], status: 'pending' }
          quizSteps.value = resetSteps
        }
        const nextQ = Math.min(5, quizAnsweredCount.value + 1)
        const priorQuestions = transcriptEntries
          .filter((e) => e.role === 'assistant')
          .slice(-4)
          .map((e) => e.content.slice(0, 160))
          .join(' | ')
        const resumePrompt = isFr.value
          ? `La connexion vocale vient d'être rétablie pendant le Quiz Savoir en 5 questions. Nous en sommes à la Question ${nextQ}/5.${priorQuestions ? ` Échanges précédents déjà posés (ne pas répéter) : ${priorQuestions}.` : ''} Sans salutation ni redémarrage depuis la Question 1, pose directement UNIQUEMENT la Question ${nextQ} et attends ma réponse en silence. N'appelle finish_quiz qu'après ma réponse à la Question 5.`
          : `The voice connection just reconnected during the 5-question Knowledge Quiz. We are on Question ${nextQ}/5.${priorQuestions ? ` Previous turns already covered (do not repeat): ${priorQuestions}.` : ''} Do NOT greet or restart from Question 1 — ask ONLY Question ${nextQ} directly and wait silently for my answer. Call finish_quiz only after my 5th answer.`
        devLog(`🔄 Auto-reconnecting quiz at Question ${nextQ}/5...`)
        clearThinkingWatchdog()
        clearIdleSilenceTimer()
        stopMicCapture()
        stopScheduledAudio()
        currentUserTranscript = ''
        currentAiTranscript = ''
        pendingQuizUserAnswer = ''
        ws = null
        bannerState.value = 'initial'
        startSession(resumePrompt)
        return
      }
      if (bannerState.value === 'conversation' || bannerState.value === 'connecting') {
        if (quizActive.value && !quizResult.value && quizAnsweredCount.value >= 4) {
          const evaluatedSteps = quizSteps.value.filter((s) => ['correct', 'partial', 'wrong'].includes(s.status))
          const pts = evaluatedSteps.reduce((acc, s) => {
            if (s.status === 'correct') return acc + 1
            if (s.status === 'partial') return acc + 0.5
            return acc
          }, 0)
          const fallbackScore = evaluatedSteps.length > 0 ? Math.round((pts / evaluatedSteps.length) * 100) : 0
          const tier = getMasteryTier(fallbackScore, isFr.value)
          saveQuizScore(props.projectUid, fallbackScore)
          quizResult.value = {
            score: fallbackScore,
            tier,
            feedback: isFr.value
              ? 'La connexion vocale s\'est coupée à la fin du quiz — voici ton score calculé sur tes réponses.'
              : 'Voice connection dropped at the end of the quiz — here is your score based on your answers.',
            missedMoments: [],
          }
          quizActive.value = false
        }
        cleanupAndPersist()
      }
    }
  } catch (err) {
    const apiData = err?.response?.data
    console.error('[GeminiLive] Failed to start session:', apiData || err)
    if (apiData?.error && apiData?.details) {
      errorMessage.value = `${apiData.error}: ${apiData.details}`
    } else {
      errorMessage.value = apiData?.error || err?.message || 'Unable to start voice session.'
    }
    bannerState.value = 'initial'
    hasSessionStarted.value = false
    quizActive.value = false
  }
}

const cleanupAndPersist = async () => {
  clearThinkingWatchdog()
  clearIdleSilenceTimer()
  pendingEndConversation = false
  turnCompletedForPendingEnd = false
  if (pendingEndFallbackTimer) {
    clearInterval(pendingEndFallbackTimer)
    pendingEndFallbackTimer = null
  }
  stopMicCapture()
  stopScheduledAudio()
  try { playbackContext?.close() } catch (_) {}
  playbackContext = null

  if (ws) {
    const oldWs = ws
    ws = null
    try { oldWs.close() } catch (_) {}
  }

  const startedAtMs = sessionStartTimeMs
  if (pauseStartedAtMs) {
    pausedTotalMs += Date.now() - pauseStartedAtMs
    pauseStartedAtMs = 0
  }
  const activeDurationMs = startedAtMs
    ? Math.max(0, Date.now() - startedAtMs - pausedTotalMs)
    : 0
  sessionStartTimeMs = 0

  bannerState.value = 'initial'
  speakerState.value = 'idle'
  hasSessionStarted.value = false
  conversationEnded.value = true
  isPaused.value = false
  quizActive.value = false
  quizAnsweredCount.value = 0
  activeQuestionText.value = ''
  pendingQuizUserAnswer = ''
  suppressPostToolAudioUntilTurnComplete = false

  // Flush any in-progress partial transcripts
  if (currentUserTranscript.trim()) {
    const flushedUser = currentUserTranscript.trim()
    devLog('🧑 USER (flushed):', flushedUser)
    transcriptEntries.push({ role: 'user', content: flushedUser })
    currentUserTranscript = ''
  }
  if (currentAiTranscript.trim()) {
    const flushedAi = currentAiTranscript.trim()
    devLog('🤖 AI (flushed):', flushedAi)
    transcriptEntries.push({ role: 'assistant', content: flushedAi })
    currentAiTranscript = ''
  }

  if (!hasSavedConversation && activeDurationMs >= 2000 && props.projectUid) {
    hasSavedConversation = true
    const durationSec = Math.round(activeDurationMs / 1000)
    const durationMin = Math.floor(durationSec / 60)
    const durationRemSec = durationSec % 60
    const durationFormatted = `${durationMin}m ${durationRemSec}s`

    const totalInputTokens = (usageTotals.input_text_tokens || 0) + (usageTotals.input_audio_tokens || 0)
    const totalOutputTokens = (usageTotals.output_text_tokens || 0) + (usageTotals.output_audio_tokens || 0)
    const normalizedTokenUsage = {
      provider: 'gemini-live',
      input_tokens: totalInputTokens,
      output_tokens: totalOutputTokens,
      total_tokens: totalInputTokens + totalOutputTokens,
      input_text_tokens: usageTotals.input_text_tokens || 0,
      input_audio_tokens: usageTotals.input_audio_tokens || 0,
      output_text_tokens: usageTotals.output_text_tokens || 0,
      output_audio_tokens: usageTotals.output_audio_tokens || 0,
      input_token_details: {
        text_tokens: usageTotals.input_text_tokens || 0,
        audio_tokens: usageTotals.input_audio_tokens || 0,
      },
      output_token_details: {
        text_tokens: usageTotals.output_text_tokens || 0,
        audio_tokens: usageTotals.output_audio_tokens || 0,
      },
    }

    try {
      await apiClient().post('/conversations/save', {
        projectUid: props.projectUid,
        transcript: transcriptEntries,
        duration: {
          milliseconds: activeDurationMs,
          seconds: durationSec,
          formatted: durationFormatted,
        },
        timestamp: new Date(startedAtMs).toISOString(),
        tokenUsage: normalizedTokenUsage,
        playerLang: props.projectConfig?.proj_admin_language || 'en',
      })
    } catch (e) {
      console.warn('[GeminiLive] Failed to save conversation:', e?.message || e)
    }

    if (props.projectUid && durationSec > 0) {
      try {
        const decRes = await apiClient().post('/project/decrement-budget', {
          proj_uid: props.projectUid,
        })
        if (decRes.data?.success && props.projectConfig && decRes.data?.results?.newBudget !== undefined) {
          props.projectConfig.client_credit_budget = decRes.data.results.newBudget
        }
      } catch (e) {
        console.warn('[GeminiLive] Failed to decrement budget:', e?.message || e)
      }
    }
  }

  emit('close')
}

// ── Public Controls (compatible with VideoPlayerCard) ──────────────────────
const handleBannerClick = () => {
  if (bannerState.value === 'initial') {
    activeQuestionText.value = ''
    quizResult.value = null
    startSession(null)
  }
}

const handleSuggestedQuestion = (q) => {
  quizResult.value = null
  quizActive.value = false
  timestampActions.value = []
  activeQuestionText.value = q
  const questionPrompt = props.hasEmbeddedYoutubePlayer
    ? `${q}\n(Instruction: FIRST call display_video_buttons with the exact video passage(s) answering this question so the user can jump directly to them, then give a concise spoken answer without repeating yourself.)`
    : q
  if (bannerState.value === 'initial') {
    startSession(questionPrompt)
  } else if (bannerState.value === 'conversation') {
    if (isPaused.value) resumeAgent({ pauseExternalMedia: true })
    sendTextTurn(questionPrompt)
  }
}

const QUIZ_START_PROMPT_FR =
  'Lance immédiatement le Quiz Savoir en 5 questions sur cette vidéo : accueille-moi chaleureusement en 1 courte phrase ("C\'est parti pour 5 questions sur la vidéo !") et pose UNIQUEMENT la Question 1 (ouverte et concise), puis attends ma réponse en silence sans jamais donner la réponse ni appeler d\'outil. À la toute fin, seulement après ma 5e réponse, appelle finish_quiz une seule fois avec les 5 résultats.'

const QUIZ_START_PROMPT_EN =
  'Start the 5-question Knowledge Quiz on this video right now: greet me warmly in 1 short sentence ("Let\'s test your knowledge in 5 questions!") and ask ONLY Question 1 (open-ended and concise), then wait silently for my answer without revealing it or calling any tool. Only after my 5th answer, call finish_quiz once with all 5 results.'

const startQuizSession = () => {
  quizResult.value = null
  activeQuestionText.value = ''
  pendingQuizUserAnswer = ''
  quizSteps.value = createEmptyQuizSteps()
  quizAnsweredCount.value = 0
  quizReconnectAttempts = 0
  timestampActions.value = []
  quizActive.value = true
  const prompt = isFr.value ? QUIZ_START_PROMPT_FR : QUIZ_START_PROMPT_EN
  if (bannerState.value === 'initial') {
    startSession(prompt)
  } else if (bannerState.value === 'conversation') {
    if (isPaused.value) resumeAgent({ pauseExternalMedia: true })
    sendTextTurn(prompt)
  }
}

const requestVideoHint = () => {
  if (bannerState.value !== 'conversation') return
  if (isPaused.value) resumeAgent({ pauseExternalMedia: true })
  sendTextTurn(
    isFr.value
      ? 'Je voudrais un indice vidéo pour cette question : sans me donner la réponse, lance le passage correspondant dans la vidéo avec seek_youtube_video pour m\'aider à trouver.'
      : 'I would like a video hint for this question: without giving away the answer, jump to the relevant passage in the video using seek_youtube_video so I can figure it out.'
  )
}

const startFeynmanChallenge = () => {
  quizResult.value = null
  activeQuestionText.value = ''
  if (bannerState.value === 'initial') {
    startSession(
      isFr.value
        ? 'Lançons le Défi Feynman ! Joue le rôle d\'un débutant curieux et demande-moi de t\'expliquer simplement le sujet principal de cette vidéo avec mes propres mots.'
        : 'Let\'s do the Feynman Challenge! Act as a curious beginner and ask me to explain the main topic of this video simply in my own words.'
    )
  } else if (bannerState.value === 'conversation') {
    if (isPaused.value) resumeAgent({ pauseExternalMedia: true })
    sendTextTurn(
      isFr.value
        ? 'Lançons le Défi Feynman ! Joue le rôle d\'un débutant curieux et demande-moi de t\'expliquer simplement le sujet principal de cette vidéo avec mes propres mots.'
        : 'Let\'s do the Feynman Challenge! Act as a curious beginner and ask me to explain the main topic of this video simply in my own words.'
    )
  }
}

const pauseAgent = () => {
  if (bannerState.value !== 'conversation' || isPaused.value) return
  clearThinkingWatchdog()
  clearIdleSilenceTimer()
  isPaused.value = true
  isMuted.value = true
  pauseStartedAtMs = Date.now()
  stopScheduledAudio()
  speakerState.value = 'idle'
}

const resumeAgent = ({ pauseExternalMedia = true } = {}) => {
  if (bannerState.value !== 'conversation') return
  if (pauseStartedAtMs) {
    pausedTotalMs += Date.now() - pauseStartedAtMs
    pauseStartedAtMs = 0
  }
  isPaused.value = false
  isMuted.value = false
  speakerState.value = 'listening'
  resetIdleSilenceTimer()
  if (pauseExternalMedia) {
    emit('conversation-started')
  }
}

const togglePause = () => {
  if (bannerState.value === 'initial') {
    startSession(null)
    return
  }
  if (isPaused.value) resumeAgent({ pauseExternalMedia: true })
  else pauseAgent()
}

const abortConversation = () => {
  cleanupAndPersist()
}

const setExternalMediaPlaying = (playing) => {
  isExternalMediaPlaying = !!playing
}

const onExternalMediaStoppedByUser = () => {
  if (bannerState.value === 'conversation' && isPaused.value) {
    resumeAgent({ pauseExternalMedia: false })
    sendTextTurn('The user just paused the YouTube video. Ask very briefly in 2-3 words if they have any other questions (e.g. "D\'autres questions ?" in French or "Any other questions?" in English, matching the conversation language).')
  }
}

let pulseInterval = null
let pulseResetTimer = null

const triggerPulseBeat = () => {
  if (bannerState.value !== 'initial' && !isPaused.value) {
    isPulsing.value = false
    return
  }
  isPulsing.value = true
  if (pulseResetTimer) clearTimeout(pulseResetTimer)
  pulseResetTimer = setTimeout(() => {
    isPulsing.value = false
  }, 1050)
}

watch([bannerState, isPaused], ([state, paused]) => {
  authStore.setVoiceSessionActive(state === 'conversation' && !paused)
}, { immediate: true })

onMounted(() => {
  triggerPulseBeat()
  pulseInterval = setInterval(triggerPulseBeat, 3000)
})

onBeforeUnmount(() => {
  authStore.setVoiceSessionActive(false)
  if (pulseInterval) clearInterval(pulseInterval)
  if (pulseResetTimer) clearTimeout(pulseResetTimer)
  if (pendingSeekFallbackTimer) clearInterval(pendingSeekFallbackTimer)
  if (ws || captureStream || playbackContext) {
    cleanupAndPersist()
  }
})

defineExpose({
  bannerState,
  isPaused,
  handleBannerClick,
  pauseAgent,
  resumeAgent,
  togglePause,
  setExternalMediaPlaying,
  onExternalMediaStoppedByUser,
})
</script>

<style scoped>
.suggested-questions {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.suggested-question-btn,
.invitation-text-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  text-align: left;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid;
  font-size: 0.85rem;
  font-weight: 500;
  line-height: 1.35;
  cursor: pointer;
  transition: transform 0.12s ease, opacity 0.15s ease;
}

.suggested-question-btn:hover,
.invitation-text-btn:hover {
  opacity: 0.88;
  transform: translateY(-1px);
}

.btn-sparkle-icon {
  flex-shrink: 0;
  opacity: 0.8;
}

.connecting-display {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
}

.connecting-spinner {
  width: 28px;
  height: 28px;
  border: 3px solid rgba(148, 163, 184, 0.3);
  border-radius: 50%;
  animation: gemini-spin 0.8s linear infinite;
}

@keyframes gemini-spin {
  to { transform: rotate(360deg); }
}

.active-question-banner {
  margin-top: 10px;
  width: 100%;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 0.86rem;
  font-weight: 600;
  line-height: 1.35;
}

.timestamp-actions-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid rgba(15, 23, 42, 0.08);
  flex: 1;
  overflow-y: auto;
}

.timestamp-action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 7px 10px;
  border-radius: 10px;
  border: 1px solid rgba(33, 150, 243, 0.25);
  background: rgba(33, 150, 243, 0.08);
  color: #0f172a;
  font-size: 0.82rem;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.12s ease;
}

.timestamp-action-btn:hover {
  background: rgba(33, 150, 243, 0.16);
  transform: translateY(-1px);
}

.timestamp-badge {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 6px;
  background: #2196F3;
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.timestamp-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ── Quiz / Knowledge Mastery Styles ───────────────────────────────────── */
.quiz-launch-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  padding: 9px 12px;
  margin-top: 2px;
  border-radius: 10px;
  border: 1.5px solid rgba(33, 150, 243, 0.38);
  background: linear-gradient(135deg, rgba(33, 150, 243, 0.11), rgba(16, 185, 129, 0.11));
  color: #0f172a;
  font-size: 0.85rem;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.15s ease;
}

.quiz-launch-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 10px rgba(33, 150, 243, 0.16);
}

.quiz-launch-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.quiz-target-icon {
  font-size: 1rem;
  flex-shrink: 0;
}

.quiz-saved-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

.quiz-saved-caption {
  font-size: 0.62rem;
  font-weight: 600;
  color: #64748b;
  line-height: 1;
  white-space: nowrap;
}

.quiz-saved-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 700;
  flex-shrink: 0;
}

.quiz-inline-trigger-btn {
  padding: 5px 12px;
  border-radius: 999px;
  border: 1px solid rgba(33, 150, 243, 0.32);
  background: rgba(33, 150, 243, 0.08);
  color: #0f172a;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.quiz-inline-trigger-btn:hover {
  background: rgba(33, 150, 243, 0.16);
}

.quiz-live-box {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  width: 100%;
}

.quiz-live-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.quiz-live-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: #0f172a;
}

.quiz-hint-btn {
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid rgba(217, 119, 6, 0.35);
  background: #fffbeb;
  color: #b45309;
  font-size: 0.74rem;
  font-weight: 600;
  cursor: pointer;
}

.quiz-hint-btn:hover {
  background: #fef3c7;
}

.quiz-dots-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.quiz-dot-item {
  flex: 1;
  height: 30px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 700;
  color: #64748b;
  transition: all 0.2s ease;
}

.quiz-dot-item--correct {
  border-color: #86efac;
  background: #f0fdf4;
}

.quiz-dot-item--partial {
  border-color: #fde047;
  background: #fefce8;
}

.quiz-dot-item--wrong {
  border-color: #fca5a5;
  background: #fef2f2;
}

.quiz-dot-item--answered {
  border-color: #cbd5e1;
  background: #f1f5f9;
}

.quiz-dot-answered {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #94a3b8;
  display: inline-block;
}

.quiz-dot-num {
  font-size: 0.76rem;
}

.quiz-result-card {
  margin-top: 12px;
  padding: 12px;
  border-radius: 12px;
  border: 1.5px solid;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  overflow-y: auto;
}

.quiz-result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.quiz-result-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.95rem;
  font-weight: 800;
}

.quiz-result-score {
  padding: 3px 10px;
  border-radius: 999px;
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 800;
}

.quiz-result-action-text {
  font-size: 0.82rem;
  font-weight: 600;
  color: #1e293b;
  line-height: 1.4;
}

.quiz-result-feedback {
  font-size: 0.79rem;
  color: #475569;
  line-height: 1.4;
}

.quiz-missed-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 2px;
}

.quiz-missed-heading {
  font-size: 0.76rem;
  font-weight: 700;
  color: #334155;
}

.quiz-result-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

.quiz-cta-btn {
  flex: 1;
  min-width: 120px;
  padding: 7px 10px;
  border-radius: 9px;
  font-size: 0.79rem;
  font-weight: 700;
  cursor: pointer;
  border: none;
  transition: opacity 0.15s ease;
}

.quiz-cta-btn:hover {
  opacity: 0.9;
}

.quiz-cta-btn--primary {
  background: #2196F3;
  color: #ffffff;
}

.quiz-cta-btn--secondary {
  background: rgba(15, 23, 42, 0.08);
  color: #0f172a;
}
</style>
