<template>
  <div class="gemini-agent-stack" :style="stackStyle">
    <!-- Cadre 1 : Micro, questions suggérées, quiz et boutons de passages -->
    <div
      ref="bannerCardEl"
      class="gemini-live-banner-player"
      :class="{ 'gemini-live-banner-player--quiz-result': Boolean(quizResult) }"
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
        <div v-if="showLauncherMenu" style="display: flex; flex-direction: column; gap: 8px; overflow-y: auto;">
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
            @click.stop="handleBannerClick()"
          >
            <svg class="btn-mic-icon" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a1 1 0 1 0-2 0 3 3 0 0 1-6 0 1 1 0 1 0-2 0 5 5 0 0 0 4 4.9V19H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.1A5 5 0 0 0 17 11z"/>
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
              <span>{{ isFr ? `Tester mon savoir (Quiz ${configuredQuizTotal} questions)` : `Test my knowledge (${configuredQuizTotal}-question quiz)` }}</span>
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
          order: (bannerState === 'conversation' || activeSuggestedQuestions.length > 0) ? 1 : 2,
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
              style="width: 58px; height: 58px; position: relative; cursor: pointer;"
              @click.stop="isPaused ? togglePause() : handleBannerClick()"
            >
              <AiMicAnimation
                :isPulsing="isPulsing && (bannerState === 'initial' || isPaused)"
                :isListening="!isPaused && !isMuted && bannerState === 'conversation' && speakerState === 'listening'"
                :isUserSpeaking="isUserSpeaking && !isPaused && !isMuted && speakerState === 'listening'"
                :userAudioLevel="speakerState === 'listening' ? userAudioLevel : 0"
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
          🎯 {{ quizResult ? (isFr ? 'Quiz savoir — Terminé' : 'Knowledge Quiz — Completed') : (isFr ? `Quiz savoir — Question ${currentQuizQuestionNum}/${activeQuizTotal}` : `Knowledge Quiz — Question ${currentQuizQuestionNum}/${activeQuizTotal}`) }}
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
      <div
        class="quiz-dots-row"
        :style="{ gridTemplateColumns: `repeat(${Math.min(5, Math.max(1, quizSteps.length))}, 1fr)` }"
      >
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
        backgroundColor: isDark ? quizResult.tier.darkBg : quizResult.tier.bg,
        borderColor: isDark ? quizResult.tier.darkBorder : quizResult.tier.border,
      }"
      @click.stop
    >
      <div class="quiz-result-header">
        <div class="quiz-result-badge" :style="{ color: isDark ? quizResult.tier.darkColor : quizResult.tier.color }">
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
          type="button"
          class="quiz-cta-btn quiz-cta-btn--primary"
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
      v-if="hasSessionStarted && !showLauncherMenu && !activeQuestionText && !quizActive && !quizResult"
      style="margin-top: 10px; display: flex; justify-content: center;"
      @click.stop
    >
      <button
        type="button"
        class="quiz-inline-trigger-btn"
        @click.stop="startQuizSession()"
      >
        🎯 {{ isFr ? `Lancer un quiz en ${configuredQuizTotal} questions` : `Start ${configuredQuizTotal}-question quiz` }}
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

    <div v-if="errorMessage && showLauncherMenu" class="text-caption mt-2 text-center" style="color: #dc2626;">
      {{ errorMessage }}
    </div>
    </div>

    <!-- Cadre 2 : Conversation en direct (utilisateur / assistant) -->
    <div class="conversation-panel-card" :style="conversationCardStyle" @click.stop="showShareMenu = false">
      <div class="conversation-panel-header">
        <div class="conversation-panel-title-wrap">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="#2196F3" aria-hidden="true">
            <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-3 10H7v-2h10v2zm0-4H7V6h10v2z"/>
          </svg>
          <span class="conversation-panel-title">Conversation</span>
        </div>
        <div class="conversation-panel-header-actions">
          <span v-if="conversationStatusLabel" class="conversation-status-pill">
            {{ conversationStatusLabel }}
          </span>
          <button
            type="button"
            class="conversation-action-btn"
            :class="{ 'conversation-action-btn--success': copyFeedback }"
            :disabled="!hasShareableConversation"
            :title="isFr ? 'Copier la conversation' : 'Copy conversation'"
            @click.stop="copyConversationText"
          >
            <svg v-if="copyFeedback" xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z"/>
            </svg>
            <span v-if="copyFeedback">{{ isFr ? 'Copié' : 'Copied' }}</span>
          </button>
          <button
            type="button"
            class="conversation-action-btn"
            :disabled="!hasShareableConversation"
            :title="isFr ? 'Envoyer via Gmail' : 'Send via Gmail'"
            @click.stop="shareViaGmailWeb"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/>
            </svg>
          </button>
          <button
            type="button"
            class="conversation-action-btn"
            :disabled="!hasShareableConversation"
            :title="isFr ? 'Partager la conversation' : 'Share conversation'"
            @click.stop="shareConversation"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/>
            </svg>
          </button>
          <button
            v-if="!hasSessionStarted && conversationMessages.length > 0"
            type="button"
            class="conversation-clear-btn"
            :title="isFr ? 'Effacer l’historique' : 'Clear history'"
            @click.stop="resetConversationUI"
          >
            ✕
          </button>
        </div>
      </div>

      <!-- Desktop Share Menu Fallback (when Web Share API is unavailable) -->
      <div
        v-if="showShareMenu && hasShareableConversation"
        class="conversation-share-menu"
        @click.stop
      >
        <button type="button" class="conversation-share-item" @click.stop="shareViaGmailWeb">
          <span>✉️ Gmail</span>
        </button>
        <button type="button" class="conversation-share-item" @click.stop="shareViaWhatsApp">
          <span>💬 WhatsApp</span>
        </button>
        <button type="button" class="conversation-share-item" @click.stop="shareViaTelegram">
          <span>✈️ Telegram</span>
        </button>
        <button type="button" class="conversation-share-item" @click.stop="copyConversationText(); showShareMenu = false">
          <span>📋 {{ isFr ? 'Copier le texte' : 'Copy text' }}</span>
        </button>
      </div>

      <div ref="conversationListEl" class="conversation-messages-list">
        <div
          v-if="conversationMessages.length === 0 && !liveUserTranscript && !liveAiTranscript"
          class="conversation-empty"
        >
          {{ isFr ? 'La conversation avec l’assistant s’affichera ici.' : 'Your conversation with the assistant will appear here.' }}
        </div>

        <div
          v-for="msg in conversationMessages"
          :key="msg.id"
          class="conv-msg"
          :class="msg.role === 'user' ? 'conv-msg--user' : 'conv-msg--assistant'"
        >
          <strong class="conv-msg-role">{{ msg.role === 'user' ? userDisplayName : 'Talkiz Assistant' }}</strong>
          <div v-if="msg.content" class="conv-msg-text">{{ msg.content }}</div>
          <div v-if="msg.moments && msg.moments.length > 0" class="conv-msg-moments">
            <div v-for="(m, mIdx) in msg.moments" :key="`${msg.id}-m-${mIdx}`" class="conv-moment-row">
              <button
                type="button"
                class="conv-moment-jump-btn"
                :title="isFr ? `Voir le passage à ${m.clock}` : `Jump to ${m.clock}`"
                @click.stop="jumpToTimestamp(m.seconds)"
              >
                <span class="conv-moment-clock">▶ {{ m.clock }}</span>
                <span v-if="m.label" class="conv-moment-label">{{ m.label }}</span>
              </button>
              <a
                v-if="m.url"
                :href="m.url"
                target="_blank"
                rel="noopener noreferrer"
                class="conv-moment-ext-link"
                :title="isFr ? `Ouvrir sur YouTube (${m.clock})` : `Open on YouTube (${m.clock})`"
                @click.stop
              >
                ↗
              </a>
            </div>
          </div>
        </div>

        <div v-if="liveUserTranscript" class="conv-msg conv-msg--user conv-msg--live">
          <strong class="conv-msg-role">{{ userDisplayName }}</strong>
          <div class="conv-msg-text">{{ liveUserTranscript }}</div>
        </div>

        <div v-if="liveAiTranscript" class="conv-msg conv-msg--assistant conv-msg--live">
          <strong class="conv-msg-role">Talkiz Assistant</strong>
          <div class="conv-msg-text">{{ liveAiTranscript }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import AiMicAnimation from '../AiMicAnimation.vue'
import { apiClient, getAccessToken, getHost } from '../../services/api.js'
import { useQuizMastery } from '../../composables/useQuizMastery.js'
import { useThemeMode } from '../../composables/useThemeMode.js'
import { useAuthStore } from '../../../stores/auth'
import {
  GEMINI_VOICE_IDS,
  DEFAULT_GEMINI_VOICE,
  DEFAULT_QUIZ_QUESTIONS,
  MIN_QUIZ_QUESTIONS,
  MAX_QUIZ_QUESTIONS,
  normalizeGeminiVoice,
} from '../../constants/geminiVoices.js'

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
  voiceType: { type: String, default: DEFAULT_GEMINI_VOICE },
  voiceSpeed: { type: Number, default: 1.0 },
  temperature: { type: Number, default: 0.7 },
  suggestedQuestions: { type: Array, default: () => [] },
  autoStart: { type: Boolean, default: false },
  hasEmbeddedYoutubePlayer: { type: Boolean, default: false },
})

const emit = defineEmits(['conversation-started', 'seek-youtube', 'close'])

const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
const formatLogTimestamp = () => {
  const d = new Date()
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  const ss = String(d.getSeconds()).padStart(2, '0')
  const ms = String(d.getMilliseconds()).padStart(3, '0')
  return `${hh}:${mm}:${ss}.${ms}`
}
const devLog = (...args) => {
  if (isLocalhost) {
    console.log(`[${formatLogTimestamp()}] [GeminiLive]`, ...args)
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
const hasUserInteractedInSession = ref(false)
const showLauncherMenu = computed(() => {
  if (bannerState.value === 'initial') return true
  if (quizActive.value || quizResult.value) return false
  if (activeQuestionText.value) return false
  if (timestampActions.value.length > 0) return false
  if (hasUserInteractedInSession.value) return false
  return true
})

// ── Quiz / Knowledge Mastery State ─────────────────────────────────────────
const authStore = useAuthStore()
const { isDark } = useThemeMode()
const { saveQuizScore, getProjectMastery, getMasteryTier } = useQuizMastery()

const userBrowserLang = computed(() => {
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language
  }
  return props.projectConfig?.proj_admin_language || 'en'
})

const isFr = computed(() => {
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language.toLowerCase().startsWith('fr')
  }
  const projLang = props.projectConfig?.proj_admin_language || ''
  if (projLang) return projLang.toLowerCase().startsWith('fr')
  return true
})

const savedMastery = computed(() => getProjectMastery(props.projectUid, isFr.value))

const userDisplayName = computed(() => {
  const raw = String(authStore.fullName || '').trim()
  if (raw) {
    const firstName = raw.split(/\s+/)[0]
    if (firstName) {
      return firstName.charAt(0).toUpperCase() + firstName.slice(1)
    }
  }
  return isFr.value ? 'Vous' : 'You'
})

const conversationMessages = ref([])
const liveUserTranscript = ref('')
const liveAiTranscript = ref('')
const bannerCardEl = ref(null)
const conversationListEl = ref(null)
const copyFeedback = ref(false)
const showShareMenu = ref(false)
let copyFeedbackTimer = null
let conversationMsgSeq = 0
let pendingTurnMoments = []

const extractYoutubeIdFromProject = () => {
  const directId = String(props.projectConfig?.proj_youtube_video_id || '').trim()
  if (/^[a-zA-Z0-9_-]{11}$/.test(directId)) return directId
  const url = String(props.projectConfig?.proj_youtube_url || '').trim()
  const match = url.match(/(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
  return match ? match[1] : ''
}

const buildYoutubeTimestampUrl = (seconds) => {
  const sec = Math.max(0, Math.floor(Number(seconds) || 0))
  const vid = extractYoutubeIdFromProject()
  if (vid) {
    return sec > 0 ? `https://youtu.be/${vid}?t=${sec}` : `https://youtu.be/${vid}`
  }
  const rawUrl = String(props.projectConfig?.proj_youtube_url || '').trim()
  if (!rawUrl) return ''
  if (sec <= 0) return rawUrl
  return `${rawUrl}${rawUrl.includes('?') ? '&' : '?'}t=${sec}s`
}

const queueTurnMoment = (seconds, label = '') => {
  const sec = Math.max(0, Math.floor(Number(seconds) || 0))
  const url = buildYoutubeTimestampUrl(sec)
  if (!url) return
  const cleanLabel = String(label || '')
    .replace(/[\[(][^\]()]*\d{1,2}:\d{2}[^\]()]*[\])]/g, '')
    .replace(/\b(?:\d{1,2}:)?\d{1,2}:\d{2}\b/g, '')
    .replace(/^[\s\-–—:]+|[\s\-–—:]+$/g, '')
    .trim() || findBestLabelFromKb(sec) || ''
  const existingIdx = pendingTurnMoments.findIndex((m) => Math.abs(m.seconds - sec) <= 12)
  const entry = { seconds: sec, clock: formatClock(sec), label: cleanLabel, url }
  if (existingIdx !== -1) {
    if (cleanLabel && !pendingTurnMoments[existingIdx].label) {
      pendingTurnMoments[existingIdx] = entry
    }
    return
  }
  pendingTurnMoments.push(entry)
}

const hasShareableConversation = computed(
  () => conversationMessages.value.length > 0 || Boolean(liveUserTranscript.value) || Boolean(liveAiTranscript.value)
)

const scrollConversationToBottom = () => {
  nextTick(() => {
    const el = conversationListEl.value
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  })
}

const extractLeakedPipeLabels = (rawText) => {
  const noCtrl = String(rawText || '').replace(/<ctrl\d+>/gi, '')
  const pipeLineRe = /(?:^|\n)\s*([^\n|]{2,90}(?:\|[^\n|]{2,90})+)\s*$/
  const match = noCtrl.match(pipeLineRe)
  if (!match) {
    return { cleanedText: noCtrl.trim(), leakedLabels: [] }
  }
  const leakedLabels = match[1]
    .split('|')
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 90)
  const cleanedText = noCtrl.slice(0, match.index).trim()
  return { cleanedText, leakedLabels }
}

const sanitizeAiDisplayText = (rawText) => extractLeakedPipeLabels(rawText).cleanedText

const appendConversationMessage = (role, content, { persist = true, moments = null } = {}) => {
  const clean = role === 'assistant'
    ? sanitizeAiDisplayText(content)
    : String(content || '').replace(/<ctrl\d+>/gi, '').trim()
  const attachedMoments = role === 'assistant'
    ? (Array.isArray(moments) ? moments : (pendingTurnMoments.length > 0 ? [...pendingTurnMoments] : []))
    : []
  if (role === 'assistant' && moments === null) {
    pendingTurnMoments = []
  }
  if (!clean && attachedMoments.length === 0) return
  if (persist) {
    const momentSummary = attachedMoments
      .map((m) => (m?.label ? `[${m.clock}] ${m.label}` : `[${m.clock}]`))
      .filter(Boolean)
      .join(' | ')
    const persistedContent = clean || momentSummary
    if (persistedContent) {
      transcriptEntries.push({
        role,
        content: persistedContent,
        ...(attachedMoments.length > 0
          ? {
              moments: attachedMoments.map((m) => ({
                seconds: m.seconds,
                clock: m.clock,
                label: m.label,
              })),
            }
          : {}),
      })
    }
  }
  conversationMessages.value.push({
    id: ++conversationMsgSeq,
    role,
    content: clean,
    moments: attachedMoments,
  })
  scrollConversationToBottom()
}

const resetConversationUI = () => {
  conversationMessages.value = []
  liveUserTranscript.value = ''
  liveAiTranscript.value = ''
  pendingTurnMoments = []
  showShareMenu.value = false
  copyFeedback.value = false
  resetLogicalConversationState()
}

const escapeHtml = (str) =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const buildConversationShareText = ({ boldStyle = 'markdown' } = {}) => {
  const title = (props.projectConfig?.proj_youtube_title || props.projectConfig?.proj_name || '').trim()
  const videoUrl = (props.projectConfig?.proj_youtube_url || '').trim()
  const fmtBold = (name) => {
    if (boldStyle === 'plain') return name
    if (boldStyle === 'whatsapp') return `*${name}*`
    return `**${name}**`
  }
  const lines = []
  if (title) lines.push(`🎬 ${title}`)
  if (videoUrl) lines.push(videoUrl)
  if (lines.length > 0) lines.push('')

  const userLabel = userDisplayName.value
  for (const msg of conversationMessages.value) {
    const speaker = msg.role === 'user' ? userLabel : 'Talkiz Assistant'
    if (msg.content) {
      lines.push(`${fmtBold(speaker)} : ${msg.content}`)
    } else if (msg.moments && msg.moments.length > 0) {
      lines.push(`${fmtBold(speaker)} :`)
    }
    if (msg.moments && msg.moments.length > 0) {
      for (const m of msg.moments) {
        lines.push(`▶️ ${m.clock}${m.label ? ` — ${m.label}` : ''} : ${m.url}`)
      }
    }
  }
  if (liveUserTranscript.value.trim()) {
    lines.push(`${fmtBold(userLabel)} : ${liveUserTranscript.value.trim()}`)
  }
  if (liveAiTranscript.value.trim()) {
    lines.push(`${fmtBold('Talkiz Assistant')} : ${liveAiTranscript.value.trim()}`)
  }

  if (quizResult.value) {
    lines.push('')
    lines.push(
      isFr.value
        ? `🎯 Score Quiz : ${quizResult.value.score}% (${quizResult.value.tier?.label || ''})`
        : `🎯 Quiz Score: ${quizResult.value.score}% (${quizResult.value.tier?.label || ''})`
    )
  }

  lines.push('')
  lines.push('— Via Talkiz.TV (https://talkiz.tv)')
  return lines.join('\n')
}

const buildConversationShareHtml = () => {
  const title = (props.projectConfig?.proj_youtube_title || props.projectConfig?.proj_name || '').trim()
  const videoUrl = (props.projectConfig?.proj_youtube_url || '').trim()
  const parts = []
  if (title) parts.push(`<p><strong>🎬 ${escapeHtml(title)}</strong></p>`)
  if (videoUrl) parts.push(`<p><a href="${escapeHtml(videoUrl)}">${escapeHtml(videoUrl)}</a></p>`)

  const userLabel = userDisplayName.value
  for (const msg of conversationMessages.value) {
    const speaker = msg.role === 'user' ? userLabel : 'Talkiz Assistant'
    const textHtml = msg.content ? ` ${escapeHtml(msg.content)}` : ''
    let block = `<p><strong>${escapeHtml(speaker)}</strong> :${textHtml}`
    if (msg.moments && msg.moments.length > 0) {
      for (const m of msg.moments) {
        const desc = m.label ? ` — ${escapeHtml(m.label)}` : ''
        block += `<br><a href="${escapeHtml(m.url)}">▶️ ${escapeHtml(m.clock)}${desc}</a>`
      }
    }
    block += '</p>'
    parts.push(block)
  }
  if (liveUserTranscript.value.trim()) {
    parts.push(`<p><strong>${escapeHtml(userLabel)}</strong> : ${escapeHtml(liveUserTranscript.value.trim())}</p>`)
  }
  if (liveAiTranscript.value.trim()) {
    parts.push(`<p><strong>Talkiz Assistant</strong> : ${escapeHtml(liveAiTranscript.value.trim())}</p>`)
  }
  if (quizResult.value) {
    const quizLine = isFr.value
      ? `🎯 Score Quiz : ${quizResult.value.score}% (${quizResult.value.tier?.label || ''})`
      : `🎯 Quiz Score: ${quizResult.value.score}% (${quizResult.value.tier?.label || ''})`
    parts.push(`<p><strong>${escapeHtml(quizLine)}</strong></p>`)
  }
  parts.push('<p>— Via <a href="https://talkiz.tv">Talkiz.TV</a></p>')
  return parts.join('\n')
}

const copyTextToClipboard = async (plainText, htmlText = '') => {
  if (
    htmlText &&
    typeof navigator !== 'undefined' &&
    navigator.clipboard?.write &&
    typeof ClipboardItem !== 'undefined'
  ) {
    try {
      const item = new ClipboardItem({
        'text/plain': new Blob([plainText], { type: 'text/plain' }),
        'text/html': new Blob([htmlText], { type: 'text/html' }),
      })
      await navigator.clipboard.write([item])
      return
    } catch {
      // Fallback to writeText below
    }
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(plainText)
    return
  }
  if (typeof document !== 'undefined') {
    const ta = document.createElement('textarea')
    ta.value = plainText
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
}

const copyConversationText = async () => {
  if (!hasShareableConversation.value) return
  try {
    await copyTextToClipboard(
      buildConversationShareText({ boldStyle: 'markdown' }),
      buildConversationShareHtml()
    )
    copyFeedback.value = true
    if (copyFeedbackTimer) clearTimeout(copyFeedbackTimer)
    copyFeedbackTimer = setTimeout(() => {
      copyFeedback.value = false
      copyFeedbackTimer = null
    }, 2200)
  } catch (err) {
    console.warn('[GeminiLive] Copy failed:', err)
  }
}

const shareConversation = async () => {
  if (!hasShareableConversation.value) return
  const text = buildConversationShareText({ boldStyle: 'whatsapp' })
  const title = (props.projectConfig?.proj_youtube_title || props.projectConfig?.proj_name || 'Talkiz.TV').trim()
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text })
      showShareMenu.value = false
      return
    } catch (err) {
      if (err?.name === 'AbortError') return
    }
  }
  showShareMenu.value = !showShareMenu.value
}

const shareViaGmailWeb = () => {
  if (typeof window === 'undefined' || !hasShareableConversation.value) return
  const title = (props.projectConfig?.proj_youtube_title || props.projectConfig?.proj_name || 'Talkiz.TV').trim()
  const subject = `Talkiz.TV — ${title}`
  const rawBody = buildConversationShareText({ boldStyle: 'plain' })
  const safeBody = rawBody.length > 6500 ? `${rawBody.slice(0, 6500)}\n…` : rawBody
  const url = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(safeBody)}`
  window.open(url, '_blank', 'noopener,noreferrer')
  showShareMenu.value = false
}

const shareViaWhatsApp = () => {
  if (typeof window === 'undefined') return
  const url = `https://wa.me/?text=${encodeURIComponent(buildConversationShareText({ boldStyle: 'whatsapp' }))}`
  window.open(url, '_blank', 'noopener,noreferrer')
  showShareMenu.value = false
}

const shareViaTelegram = () => {
  if (typeof window === 'undefined') return
  const videoUrl = props.projectConfig?.proj_youtube_url || 'https://talkiz.tv'
  const url = `https://t.me/share/url?url=${encodeURIComponent(videoUrl)}&text=${encodeURIComponent(buildConversationShareText({ boldStyle: 'markdown' }))}`
  window.open(url, '_blank', 'noopener,noreferrer')
  showShareMenu.value = false
}

const conversationStatusLabel = computed(() => {
  if (bannerState.value === 'connecting') {
    return isFr.value ? 'Connexion...' : 'Connecting...'
  }
  if (bannerState.value !== 'conversation') return ''
  if (isPaused.value) {
    return isFr.value ? 'En pause' : 'Paused'
  }
  if (speakerState.value === 'speaking') {
    return isFr.value ? 'Parle...' : 'Speaking...'
  }
  if (speakerState.value === 'thinking') {
    return isFr.value ? 'Réflexion...' : 'Thinking...'
  }
  return isFr.value ? 'Écoute...' : 'Listening...'
})

const configuredQuizTotal = computed(() =>
  Math.min(MAX_QUIZ_QUESTIONS, Math.max(MIN_QUIZ_QUESTIONS, Math.round(Number(authStore.quizQuestionCount) || DEFAULT_QUIZ_QUESTIONS)))
)
const activeQuizTotal = ref(configuredQuizTotal.value)

const createEmptyQuizSteps = (total = configuredQuizTotal.value) =>
  Array.from({ length: total }, () => ({ status: 'pending', topic: '', seconds: null }))

const quizActive = ref(false)
const quizAnsweredCount = ref(0)
const quizSteps = ref(createEmptyQuizSteps())
const quizResult = ref(null)

const currentQuizQuestionNum = computed(() => {
  return Math.min(activeQuizTotal.value, quizAnsweredCount.value + 1)
})

watch(configuredQuizTotal, (nextTotal) => {
  if (!quizActive.value) {
    activeQuizTotal.value = nextTotal
    if (!quizResult.value) {
      quizSteps.value = createEmptyQuizSteps(nextTotal)
    }
  }
})

const activeSuggestedQuestions = computed(() =>
  (props.suggestedQuestions || []).filter((q) => typeof q === 'string' && q.trim().length > 0)
)

const effectiveBgColor = computed(() => {
  if (isDark.value) return '#131c2e'
  if (props.bgColor === 'custom') return props.bgCustom || '#FFFFFF'
  if (props.bgColor === 'black') return '#111827'
  return '#FFFFFF'
})

const effectiveTextColor = computed(() => {
  if (isDark.value) return '#f1f5f9'
  if (props.textColor === 'custom') return props.textCustom || '#000000'
  if (props.textColor === 'white') return '#FFFFFF'
  return '#0f172a'
})

const stackStyle = computed(() => ({
  width: props.width,
  height: props.height === '100%' ? '100%' : undefined,
}))

const bannerStyle = computed(() => ({
  width: '100%',
  backgroundColor: effectiveBgColor.value,
  color: effectiveTextColor.value,
  borderRadius: props.borderRadius,
  border: '1px solid var(--tk-border)',
  boxShadow: 'var(--tk-shadow-md)',
  padding: '12px 14px',
  position: 'relative',
  cursor: bannerState.value === 'initial' ? 'pointer' : 'default',
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
}))

const conversationCardStyle = computed(() => ({
  backgroundColor: effectiveBgColor.value,
  color: effectiveTextColor.value,
  borderRadius: props.borderRadius,
  border: '1px solid var(--tk-border)',
  boxShadow: 'var(--tk-shadow-md)',
}))

const topSectionStyle = computed(() => ({
  display: 'flex',
  flexDirection: (bannerState.value === 'conversation' || activeSuggestedQuestions.value.length > 0) ? 'column' : 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  width: '100%',
}))

const contentStyle = computed(() => ({
  width: (bannerState.value === 'conversation' || activeSuggestedQuestions.value.length > 0) ? '100%' : 'auto',
  order: (bannerState.value === 'conversation' || activeSuggestedQuestions.value.length > 0) ? 2 : 1,
}))

const suggestedQuestionBtnStyle = computed(() => {
  if (isDark.value) {
    return {
      color: '#f1f5f9',
      borderColor: 'rgba(148, 163, 184, 0.24)',
      backgroundColor: 'rgba(30, 41, 59, 0.85)',
    }
  }
  return {
    color: effectiveTextColor.value,
    borderColor: effectiveTextColor.value === '#FFFFFF' ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.14)',
    backgroundColor: effectiveTextColor.value === '#FFFFFF' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.03)',
  }
})

// ── Gemini Live WebSocket & Audio State ────────────────────────────────────
// Binary voice resolution: Male = Zubenelgenubi (default), Female = Laomedeia
const resolveGeminiVoice = (rawVoice) => normalizeGeminiVoice(rawVoice)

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
let billingSessionId = ''
let logicalConversationId = ''
let conversationStartedAtMs = 0
let accumulatedActiveDurationMs = 0
const cumulativeUsageTotals = {
  input_text_tokens: 0,
  input_audio_tokens: 0,
  output_text_tokens: 0,
  output_audio_tokens: 0,
  rag_embedding_tokens: 0,
  google_search_calls: 0,
}
let pendingTurnUsage = null
let turnCountedGoogleSearch = false
let lastAckedServerSeconds = 0
let lastHeartbeatSentAtSec = 0
let lastLocalPersistSec = 0
let billingSyncInFlight = false
let liveBillingInterval = null
let depletedCutoffTriggered = false
const BILLING_HEARTBEAT_SEC = 15
const BILLING_LOCAL_PERSIST_SEC = 5

const createBillingSessionId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `s_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

const getCurrentActiveDurationMs = () => {
  if (!sessionStartTimeMs) return 0
  const currentPause = pauseStartedAtMs ? (Date.now() - pauseStartedAtMs) : 0
  return Math.max(0, Date.now() - sessionStartTimeMs - pausedTotalMs - currentPause)
}

const getTotalConversationActiveDurationMs = () => {
  return accumulatedActiveDurationMs + getCurrentActiveDurationMs()
}

const getPendingBillingStorageKey = () => `talkiz_pending_billing_${authStore.clientUid || 'anon'}`

const upsertPendingLocalBilling = (sid, totalSec) => {
  if (typeof localStorage === 'undefined' || !authStore.clientUid || !sid || !props.projectUid || totalSec <= 0) return
  try {
    const key = getPendingBillingStorageKey()
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    const list = Array.isArray(parsed) ? parsed : []
    const idx = list.findIndex((item) => item?.sessionId === sid)
    const nextEntry = {
      sessionId: sid,
      projUid: props.projectUid,
      totalSeconds: totalSec,
      updatedAt: Date.now(),
    }
    if (idx >= 0) {
      if (Number(list[idx].totalSeconds || 0) < totalSec) {
        list[idx] = nextEntry
      }
    } else {
      list.push(nextEntry)
    }
    localStorage.setItem(key, JSON.stringify(list.slice(-10)))
  } catch {}
}

const removePendingLocalBilling = (sid) => {
  if (typeof localStorage === 'undefined' || !authStore.clientUid || !sid) return
  try {
    const key = getPendingBillingStorageKey()
    const raw = localStorage.getItem(key)
    if (!raw) return
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      localStorage.removeItem(key)
      return
    }
    const filtered = parsed.filter((item) => item?.sessionId && item.sessionId !== sid)
    if (filtered.length > 0) {
      localStorage.setItem(key, JSON.stringify(filtered))
    } else {
      localStorage.removeItem(key)
    }
  } catch {}
}

const syncBillingTime = async ({ final = false, useBeacon = false, snapshotTotalSec = null, snapshotSessionId = null } = {}) => {
  const sid = snapshotSessionId || billingSessionId
  const totalSec = snapshotTotalSec !== null
    ? Math.floor(snapshotTotalSec)
    : Math.floor(getCurrentActiveDurationMs() / 1000)

  if (!sid || !props.projectUid || totalSec <= 0) {
    if (final && sid) removePendingLocalBilling(sid)
    return
  }

  if (sid === billingSessionId && totalSec <= lastAckedServerSeconds) {
    if (final) removePendingLocalBilling(sid)
    return
  }

  if (useBeacon) {
    upsertPendingLocalBilling(sid, totalSec)
    if (typeof window === 'undefined') return
    const url = `${getHost()}/project/consume-time`
    const json = JSON.stringify({
      proj_uid: props.projectUid,
      session_id: sid,
      total_seconds: totalSec,
      access_token: getAccessToken() || '',
    })
    let sent = false
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        sent = navigator.sendBeacon(url, new Blob([json], { type: 'text/plain;charset=UTF-8' }))
      }
    } catch {
      sent = false
    }
    if (!sent && typeof fetch === 'function') {
      fetch(url, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: json,
      }).catch(() => {})
    }
    return
  }

  if (billingSyncInFlight && !final) return
  billingSyncInFlight = true
  upsertPendingLocalBilling(sid, totalSec)

  try {
    const res = await apiClient().post('/project/consume-time', {
      proj_uid: props.projectUid,
      session_id: sid,
      total_seconds: totalSec,
    })
    if (res.data?.success) {
      const results = res.data.results || {}
      if (sid === billingSessionId) {
        const acked = Math.max(lastAckedServerSeconds, Number(results.totalBilledSeconds ?? totalSec))
        const newlyBilled = Math.max(0, acked - lastAckedServerSeconds)
        lastAckedServerSeconds = acked
        authStore.applyServerBudgetSync(results.newBudget, newlyBilled)
      } else if (results.newBudget !== undefined && results.newBudget !== null) {
        authStore.applyServerBudgetSync(results.newBudget, 0)
      }
      if (props.projectConfig && results.newBudget !== undefined) {
        props.projectConfig.client_credit_budget = results.newBudget
      }
      if (final) {
        removePendingLocalBilling(sid)
      }
      if (results.depleted && !depletedCutoffTriggered && !final && sid === billingSessionId) {
        depletedCutoffTriggered = true
        devLog('⏱️ Server reported 0 credits remaining — ending voice session cleanly')
        cleanupAndPersist()
      }
    }
  } catch (e) {
    console.warn('[GeminiLive] Failed to sync billing time:', e?.message || e)
  } finally {
    billingSyncInFlight = false
  }
}

const stopLiveBillingLoop = () => {
  if (liveBillingInterval) {
    clearInterval(liveBillingInterval)
    liveBillingInterval = null
  }
}

const startLiveBillingLoop = () => {
  stopLiveBillingLoop()
  liveBillingInterval = setInterval(() => {
    if (bannerState.value !== 'conversation' || isPaused.value || !sessionStartTimeMs) return
    const totalSec = Math.floor(getCurrentActiveDurationMs() / 1000)
    authStore.setLiveUnbilledSeconds(Math.max(0, totalSec - lastAckedServerSeconds))

    if (totalSec - lastLocalPersistSec >= BILLING_LOCAL_PERSIST_SEC) {
      lastLocalPersistSec = totalSec
      upsertPendingLocalBilling(billingSessionId, totalSec)
    }

    if (totalSec - lastHeartbeatSentAtSec >= BILLING_HEARTBEAT_SEC) {
      lastHeartbeatSentAtSec = totalSec
      syncBillingTime({ final: false })
    }

    if (
      authStore.creditBudget !== null &&
      authStore.liveRemainingSeconds !== null &&
      authStore.liveRemainingSeconds <= 0 &&
      !depletedCutoffTriggered
    ) {
      depletedCutoffTriggered = true
      devLog('⏱️ Remaining time reached 0m 00s — ending voice session cleanly')
      cleanupAndPersist()
    }
  }, 250)
}

const flushCurrentSegmentOnReconnect = () => {
  stopLiveBillingLoop()
  commitPendingTurnUsage()
  const snapSid = billingSessionId
  const segActiveMs = getCurrentActiveDurationMs()
  const snapSec = Math.floor(segActiveMs / 1000)
  accumulatedActiveDurationMs += segActiveMs
  cumulativeUsageTotals.input_text_tokens += usageTotals.input_text_tokens || 0
  cumulativeUsageTotals.input_audio_tokens += usageTotals.input_audio_tokens || 0
  cumulativeUsageTotals.output_text_tokens += usageTotals.output_text_tokens || 0
  cumulativeUsageTotals.output_audio_tokens += usageTotals.output_audio_tokens || 0
  cumulativeUsageTotals.rag_embedding_tokens += usageTotals.rag_embedding_tokens || 0
  cumulativeUsageTotals.google_search_calls += usageTotals.google_search_calls || 0
  usageTotals.input_text_tokens = 0
  usageTotals.input_audio_tokens = 0
  usageTotals.output_text_tokens = 0
  usageTotals.output_audio_tokens = 0
  usageTotals.rag_embedding_tokens = 0
  usageTotals.google_search_calls = 0
  turnCountedGoogleSearch = false
  billingSessionId = ''
  sessionStartTimeMs = 0
  pausedTotalMs = 0
  pauseStartedAtMs = 0
  lastAckedServerSeconds = 0
  lastHeartbeatSentAtSec = 0
  lastLocalPersistSec = 0
  authStore.setLiveUnbilledSeconds(0)
  if (snapSid && snapSec >= 1) {
    syncBillingTime({ final: true, snapshotSessionId: snapSid, snapshotTotalSec: snapSec })
  } else if (snapSid) {
    removePendingLocalBilling(snapSid)
  }
}

const handlePageHide = () => {
  if (sessionStartTimeMs && billingSessionId) {
    syncBillingTime({ final: true, useBeacon: true })
  }
  flushPendingPartialTranscripts({ logSuffix: 'pagehide' })
  const totalActiveMs = getTotalConversationActiveDurationMs()
  if (
    !hasSavedConversation &&
    props.projectUid &&
    logicalConversationId &&
    (transcriptEntries.length > 0 || totalActiveMs >= 2000) &&
    typeof window !== 'undefined'
  ) {
    const startedAtMs = conversationStartedAtMs || sessionStartTimeMs || Date.now()
    const url = `${getHost()}/conversations/save`
    const json = JSON.stringify(buildConversationSavePayload(totalActiveMs, startedAtMs))
    let sent = false
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        sent = navigator.sendBeacon(url, new Blob([json], { type: 'text/plain;charset=UTF-8' }))
      }
    } catch {
      sent = false
    }
    if (!sent && typeof fetch === 'function') {
      fetch(url, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: json,
      }).catch(() => {})
    }
  }
}

const handleVisibilityChange = () => {
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden' && sessionStartTimeMs && billingSessionId && !isPaused.value) {
    syncBillingTime({ final: false, useBeacon: true })
  }
}
let transcriptEntries = []
let currentUserTranscript = ''
let currentAiTranscript = ''
let pendingQuizUserAnswer = ''
let pendingInitialQuestion = null
let isExternalMediaPlaying = false
let hasSavedConversation = false

const resetLogicalConversationState = () => {
  transcriptEntries = []
  logicalConversationId = ''
  conversationStartedAtMs = 0
  accumulatedActiveDurationMs = 0
  hasSavedConversation = false
  pendingTurnUsage = null
  turnCountedGoogleSearch = false
  cumulativeUsageTotals.input_text_tokens = 0
  cumulativeUsageTotals.input_audio_tokens = 0
  cumulativeUsageTotals.output_text_tokens = 0
  cumulativeUsageTotals.output_audio_tokens = 0
  cumulativeUsageTotals.rag_embedding_tokens = 0
  cumulativeUsageTotals.google_search_calls = 0
}

const flushPendingPartialTranscripts = ({ logSuffix = 'flushed' } = {}) => {
  liveUserTranscript.value = ''
  liveAiTranscript.value = ''
  const pendingUser = currentUserTranscript.replace(/<ctrl\d+>/gi, '').trim()
  if (pendingUser) {
    devLog(`🧑 USER (${logSuffix}):`, pendingUser)
    appendConversationMessage('user', pendingUser)
  }
  currentUserTranscript = ''
  const pendingAi = currentAiTranscript.replace(/<ctrl\d+>/gi, '').trim()
  if (pendingAi) {
    devLog(`🤖 AI (${logSuffix}):`, pendingAi)
    appendConversationMessage('assistant', pendingAi)
  } else if (pendingTurnMoments.length > 0) {
    appendConversationMessage('assistant', '')
  }
  currentAiTranscript = ''
  pendingTurnMoments = []
}
let setupCompleted = false
let retriedWithFallbackVoice = false
let quizReconnectAttempts = 0
let normalReconnectAttempts = 0
let lastInitialQuestion = null
let lastTruncatedQuizRetryStep = -1
let lastQuizQuestionText = ''
let quizFinalizing = false
let quizJustActivatedThisTurn = false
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
let turnReceivedAudio = false
let turnHadToolCall = false
let silentTurnRetryCount = 0
let lastSentTextTurn = ''
let disableThinkingConfigFallback = false
let disableGoogleSearchFallback = false
let pendingReconnectUserQuestion = ''
let reconnectDelayTimer = null
let emptyTurnReconnectCount = 0
let explicitThinkingActive = false
let thinkingBargeInFrames = 0
let enteredThinkingAtMs = 0
let turnDisplayedVideoButtons = false
let turnWasInterrupted = false
let turnSawControlToken = false
let speechFramesInTurn = 0
let consecutiveUnansweredAudioEnds = 0
let zombieReconnectAttempts = 0
let activeSessionId = 0

const closeSocketQuietly = (sock) => {
  if (!sock) return
  sock.onopen = null
  sock.onmessage = null
  sock.onerror = null
  sock.onclose = null
  try { sock.close() } catch (_) {}
}

const IDLE_AUTO_PAUSE_MS = 20000 // Auto-pause after 20s of silence to stop billing/streaming

const buildQuizResumePrompt = (nextQ, includePrior = false) => {
  const totalQ = activeQuizTotal.value
  const priorQuestions = includePrior
    ? transcriptEntries
        .filter((e) => e.role === 'assistant')
        .slice(-4)
        .map((e) => e.content.slice(0, 160))
        .join(' | ')
    : ''
  if (isFr.value) {
    return `Nous reprenons le Quiz Savoir en ${totalQ} questions à la Question ${nextQ}/${totalQ}.${priorQuestions ? ` Échanges précédents déjà posés (ne pas répéter) : ${priorQuestions}.` : ''} Sans salutation ni redémarrage depuis la Question 1, pose directement UNIQUEMENT la Question ${nextQ} et attends ma réponse en silence.`
  }
  return `We are resuming the ${totalQ}-question Knowledge Quiz at Question ${nextQ}/${totalQ}.${priorQuestions ? ` Previous turns already covered (do not repeat): ${priorQuestions}.` : ''} Do NOT greet or restart from Question 1 — ask ONLY Question ${nextQ} directly and wait silently for my answer.`
}

const stripInternalInstruction = (text = '') => {
  return String(text || '')
    .replace(/\n\(Instruction:[^)]*\)\s*$/i, '')
    .trim()
}

const recoverFromPoisonedSession = (questionText = '') => {
  const cleanQ = stripInternalInstruction(questionText)
  if (!cleanQ || emptyTurnReconnectCount >= 1 || bannerState.value !== 'conversation' || isPaused.value) {
    return false
  }
  emptyTurnReconnectCount += 1
  silentTurnRetryCount = 0
  lastSentTextTurn = ''
  clearThinkingWatchdog()
  clearIdleSilenceTimer()
  devLog('🔄 WebSocket session stuck on empty turns — reconnecting fresh session to answer:', cleanQ.slice(0, 120))

  const oldWs = ws
  ws = null
  activeSessionId += 1
  closeSocketQuietly(oldWs)
  stopMicCapture()
  stopScheduledAudio()
  flushPendingPartialTranscripts({ logSuffix: 'pre-reconnect' })
  pendingQuizUserAnswer = ''
  bannerState.value = 'initial'
  flushCurrentSegmentOnReconnect()

  const noToolFreshPrompt = isFr.value
    ? `L'utilisateur demande : "${cleanQ}". Réponds directement à voix haute et de façon concise en te basant sur la vidéo, SANS saluer à nouveau et SANS appeler d'outil.`
    : `The user asks: "${cleanQ}". Answer directly out loud and concisely based on the video, WITHOUT greeting again and WITHOUT calling any tool.`
  startSession(noToolFreshPrompt)
  return true
}

const recoverUnresponsiveSession = () => {
  if (zombieReconnectAttempts >= 2 || bannerState.value !== 'conversation' || isPaused.value) {
    return false
  }
  zombieReconnectAttempts += 1
  speechFramesInTurn = 0
  consecutiveUnansweredAudioEnds = 0
  clearThinkingWatchdog()
  clearIdleSilenceTimer()
  devLog('🔄 Gemini unresponsive to mic audio (zombie VAD) — auto-reconnecting...')

  const oldWs = ws
  ws = null
  activeSessionId += 1
  closeSocketQuietly(oldWs)
  stopMicCapture()
  stopScheduledAudio()
  flushPendingPartialTranscripts({ logSuffix: 'pre-reconnect' })
  pendingQuizUserAnswer = ''
  bannerState.value = 'initial'
  flushCurrentSegmentOnReconnect()

  if (quizActive.value && !quizResult.value && quizAnsweredCount.value < activeQuizTotal.value) {
    if (quizSteps.value[quizAnsweredCount.value]?.status === 'answered') {
      const resetSteps = [...quizSteps.value]
      resetSteps[quizAnsweredCount.value] = { ...resetSteps[quizAnsweredCount.value], status: 'pending' }
      quizSteps.value = resetSteps
    }
    const nextQ = Math.min(activeQuizTotal.value, quizAnsweredCount.value + 1)
    startSession(buildQuizResumePrompt(nextQ, true))
  } else {
    startSession(
      isFr.value
        ? '(Instruction système : la connexion audio vient d\'être rétablie. Dis uniquement en une courte phrase : "Je vous écoute, pouvez-vous répéter ?" — ne lance PAS de quiz et ne pose PAS de question sur la vidéo.)'
        : '(System instruction: the audio connection just reconnected. Say ONLY in one short sentence: "I\'m listening, could you repeat that?" — do NOT start a quiz and do NOT ask a question about the video.)'
    )
  }
  return true
}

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

const armThinkingWatchdog = (timeoutMs = 6000) => {
  clearThinkingWatchdog()
  thinkingWatchdogTimer = setTimeout(() => {
    thinkingWatchdogTimer = null
    if (speakerState.value === 'thinking' && activePlaybackSources.length === 0 && !isPaused.value) {
      const pendingTxt = currentUserTranscript.trim()
      if (pendingTxt.length >= 4 && !explicitThinkingActive && silentTurnRetryCount < 1 && ws && ws.readyState === WebSocket.OPEN) {
        silentTurnRetryCount += 1
        devLog('🔄 Thinking watchdog: Gemini transcribed user without replying — nudging via text turn:', pendingTxt)
        sendTextTurn(pendingTxt)
        return
      }
      if (explicitThinkingActive && lastSentTextTurn && silentTurnRetryCount < 1 && ws && ws.readyState === WebSocket.OPEN) {
        silentTurnRetryCount += 1
        devLog('🔄 Thinking watchdog: no response to button/text turn — retrying:', (activeQuestionText.value || lastSentTextTurn).slice(0, 120))
        sendTextTurn(activeQuestionText.value || lastSentTextTurn)
        return
      }
      if (quizActive.value && !quizResult.value && !pendingTxt && consecutiveUnansweredAudioEnds >= 1 && !explicitThinkingActive && zombieReconnectAttempts < 2) {
        if (recoverUnresponsiveSession()) return
      }
      explicitThinkingActive = false
      thinkingBargeInFrames = 0
      speakerState.value = 'listening'
      devLog('⏱️ Thinking watchdog expired -> listening')
      resetIdleSilenceTimer()
    }
  }, timeoutMs)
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

const parseTimestampToSeconds = (rawTimestamp, fallbackSeconds = null) => {
  if (typeof rawTimestamp === 'string') {
    const trimmed = rawTimestamp.trim().replace(/^[\[(]+|[\])]+$/g, '').trim()
    // Exact HH:MM:SS or MM:SS
    const clockMatch = trimmed.match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/)
    if (clockMatch) {
      const h = clockMatch[1] ? parseInt(clockMatch[1], 10) : 0
      const m = parseInt(clockMatch[2], 10)
      const s = parseInt(clockMatch[3], 10)
      if (m < 60 && s < 60) return h * 3600 + m * 60 + s
    }
    // Dotted MM.SS (e.g. "17.36" when LLM uses dot instead of colon)
    const dotMatch = trimmed.match(/^(\d{1,2})\.([0-5]\d)$/)
    if (dotMatch) {
      return parseInt(dotMatch[1], 10) * 60 + parseInt(dotMatch[2], 10)
    }
    // Spoken/compact minutes + seconds (e.g. "17m36s", "17 min 36", "17 minutes")
    const minMatch = trimmed.match(/^(\d{1,3})\s*(?:minutes?|mins?|m)\s*(?:(?:et|and)\s*)?(?:(\d{1,2})\s*(?:secondes?|seconds?|secs?|s)?)?$/i)
    if (minMatch) {
      const m = parseInt(minMatch[1], 10)
      const s = minMatch[2] ? parseInt(minMatch[2], 10) : 0
      if (s < 60) return m * 60 + s
    }
    // Plain numeric string fallback
    if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
      return Math.max(0, Math.floor(Number(trimmed) || 0))
    }
  }
  if (typeof rawTimestamp === 'number' && Number.isFinite(rawTimestamp)) {
    return Math.max(0, Math.floor(rawTimestamp))
  }
  if (fallbackSeconds !== undefined && fallbackSeconds !== null && Number.isFinite(Number(fallbackSeconds))) {
    return Math.max(0, Math.floor(Number(fallbackSeconds)))
  }
  return null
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

const QUIZ_KB_STOP_WORDS = new Set([
  'les', 'des', 'une', 'par', 'pour', 'dans', 'sur', 'avec', 'que', 'qui', 'est',
  'son', 'ses', 'aux', 'pas', 'mais', 'ont', 'ete', 'sont', 'tout', 'tous', 'ces',
  'chez', 'entre', 'plus', 'aussi', 'comme', 'elle', 'lui', 'nous', 'vous', 'leur',
  'leurs', 'tres', 'bien', 'peut', 'meme', 'fait', 'encore', 'quand', 'dont', 'etre',
  'avoir', 'faire', 'quel', 'quelle', 'quels', 'quelles', 'comment', 'autre', 'autres',
  'cette', 'video', 'selon', 'alors', 'ainsi', 'donc', 'mais', 'car', 'depuis', 'vers',
  'the', 'and', 'for', 'are', 'was', 'with', 'has', 'have', 'this', 'that', 'from',
  'not', 'but', 'can', 'all', 'been', 'will', 'would', 'could', 'should', 'about', 'what',
])

const normalizeMatchText = (str) =>
  String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

const findBestTimestampFromKb = (searchText) => {
  const kb = props.projectConfig?.proj_kb_content || ''
  if (!kb || !searchText) return null

  const normalizedQuery = normalizeMatchText(searchText)
  const rawTokens = normalizedQuery.match(/[a-z0-9]{2,}/g) || []
  const tokens = [...new Set(rawTokens)].filter((w) => {
    if (/^\d{2,}$/.test(w)) return true
    return w.length >= 3 && !QUIZ_KB_STOP_WORDS.has(w)
  })
  if (tokens.length === 0) return null

  // Parse timestamped blocks in KB: "[MM:SS]" or "[HH:MM:SS]" followed by text until next timestamp
  const blockRe = /\[(\d{1,2}):(\d{2})(?::(\d{2}))?\]/g
  const markers = []
  let m
  while ((m = blockRe.exec(kb)) !== null) {
    const sec = m[3]
      ? parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10)
      : parseInt(m[1], 10) * 60 + parseInt(m[2], 10)
    markers.push({ sec, idx: m.index, endIdx: blockRe.lastIndex })
  }
  if (markers.length === 0) return null

  const hasNonIntroMarkers = markers.some((mk) => mk.sec >= 25)
  let bestSec = null
  let bestScore = 0

  for (let i = 0; i < markers.length; i++) {
    const start = markers[i].endIdx
    const end = i + 1 < markers.length ? markers[i + 1].idx : Math.min(kb.length, start + 600)
    const blockNorm = normalizeMatchText(kb.slice(start, Math.min(end, start + 600)))
    if (!blockNorm) continue

    let score = 0
    for (const tok of tokens) {
      if (blockNorm.includes(tok)) {
        if (/^\d{2,}$/.test(tok)) {
          score += 2.2
        } else if (tok.length >= 6) {
          score += 1.6
        } else {
          score += 1.0
        }
      }
    }
    if (hasNonIntroMarkers && markers[i].sec < 25) {
      score -= 0.4
    }
    if (score > bestScore) {
      bestScore = score
      bestSec = markers[i].sec
    }
  }

  return bestScore >= 1.8 ? bestSec : null
}

const addTimestampAction = (seconds, label = '') => {
  const sec = Math.max(0, Math.floor(Number(seconds) || 0))
  const clock = formatClock(sec)
  let cleanLabel = (label || '')
    .replace(/[\[(][^\]()]*\d{1,2}:\d{2}[^\]()]*[\])]/g, '')
    .replace(/\b(?:\d{1,2}:)?\d{1,2}:\d{2}\b/g, '')
    .replace(/^[\s\-–—:]+|[\s\-–—:]+$/g, '')
    .trim()
  if (!cleanLabel) {
    cleanLabel = findBestLabelFromKb(sec) || 'Voir ce passage'
  }
  const normalizedNew = cleanLabel.toLowerCase()
  const existingIdx = timestampActions.value.findIndex(
    (a) => Math.abs(a.seconds - sec) <= 12 || (cleanLabel !== 'Voir ce passage' && a.label.toLowerCase() === normalizedNew)
  )
  if (existingIdx !== -1) {
    // Upgrade label/timestamp if a richer explicit label arrives from tool call
    if (label && cleanLabel) {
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
  rag_embedding_tokens: 0,
  google_search_calls: 0,
}

const commitPendingTurnUsage = () => {
  if (!pendingTurnUsage) return
  usageTotals.input_text_tokens += pendingTurnUsage.input_text_tokens || 0
  usageTotals.input_audio_tokens += pendingTurnUsage.input_audio_tokens || 0
  usageTotals.output_text_tokens += pendingTurnUsage.output_text_tokens || 0
  usageTotals.output_audio_tokens += pendingTurnUsage.output_audio_tokens || 0
  pendingTurnUsage = null
}

const getCombinedUsageTotals = () => ({
  input_text_tokens: (cumulativeUsageTotals.input_text_tokens || 0) + (usageTotals.input_text_tokens || 0) + (pendingTurnUsage?.input_text_tokens || 0),
  input_audio_tokens: (cumulativeUsageTotals.input_audio_tokens || 0) + (usageTotals.input_audio_tokens || 0) + (pendingTurnUsage?.input_audio_tokens || 0),
  output_text_tokens: (cumulativeUsageTotals.output_text_tokens || 0) + (usageTotals.output_text_tokens || 0) + (pendingTurnUsage?.output_text_tokens || 0),
  output_audio_tokens: (cumulativeUsageTotals.output_audio_tokens || 0) + (usageTotals.output_audio_tokens || 0) + (pendingTurnUsage?.output_audio_tokens || 0),
  rag_embedding_tokens: (cumulativeUsageTotals.rag_embedding_tokens || 0) + (usageTotals.rag_embedding_tokens || 0),
  google_search_calls: (cumulativeUsageTotals.google_search_calls || 0) + (usageTotals.google_search_calls || 0),
})

const buildConversationSavePayload = (totalActiveMs, startedAtMs) => {
  const durationSec = Math.round(totalActiveMs / 1000)
  const durationMin = Math.floor(durationSec / 60)
  const durationRemSec = durationSec % 60
  const durationFormatted = `${durationMin}m ${durationRemSec}s`

  const combinedUsage = getCombinedUsageTotals()
  const totalInputTokens = (combinedUsage.input_text_tokens || 0) + (combinedUsage.input_audio_tokens || 0)
  const totalOutputTokens = (combinedUsage.output_text_tokens || 0) + (combinedUsage.output_audio_tokens || 0)

  return {
    projectUid: props.projectUid,
    conversationSessionId: logicalConversationId || undefined,
    transcript: [...transcriptEntries],
    duration: {
      milliseconds: totalActiveMs,
      seconds: durationSec,
      formatted: durationFormatted,
    },
    timestamp: new Date(startedAtMs || Date.now()).toISOString(),
    tokenUsage: {
      provider: 'gemini-live',
      input_tokens: totalInputTokens,
      output_tokens: totalOutputTokens,
      total_tokens: totalInputTokens + totalOutputTokens,
      input_text_tokens: combinedUsage.input_text_tokens || 0,
      input_audio_tokens: combinedUsage.input_audio_tokens || 0,
      output_text_tokens: combinedUsage.output_text_tokens || 0,
      output_audio_tokens: combinedUsage.output_audio_tokens || 0,
      rag_embedding_tokens: combinedUsage.rag_embedding_tokens || 0,
      google_search_calls: combinedUsage.google_search_calls || 0,
      input_token_details: {
        text_tokens: combinedUsage.input_text_tokens || 0,
        audio_tokens: combinedUsage.input_audio_tokens || 0,
      },
      output_token_details: {
        text_tokens: combinedUsage.output_text_tokens || 0,
        audio_tokens: combinedUsage.output_audio_tokens || 0,
      },
    },
    playerLang: props.projectConfig?.proj_admin_language || 'en',
    billingMode: 'per_second',
  }
}

const useRag = computed(() => {
  const tokenCount = props.projectConfig?.proj_kb_content_tokens || 0
  const rawKbLen = (props.projectConfig?.proj_kb_content || '').length
  return props.projectConfig?.proj_use_rag === true || tokenCount > 24000 || rawKbLen > 96000
})

const buildSystemInstruction = () => {
  const title = props.projectConfig?.proj_youtube_title || props.projectConfig?.proj_name || 'YouTube Video'
  const lang = userBrowserLang.value
  const inlineKb = !useRag.value ? (props.projectConfig?.proj_kb_content || '') : ''

  const totalQ = quizActive.value ? activeQuizTotal.value : configuredQuizTotal.value
  const prevLastQ = Math.max(1, totalQ - 1)
  const exampleNextNums = Array.from({ length: Math.min(4, totalQ - 1) }, (_, idx) => `"Question ${idx + 2}:"`).join(', ')

  const quizRules = `QUIZ / KNOWLEDGE MASTERY MODE (${totalQ}-QUESTION ORAL CHALLENGE):
- Whenever the user asks to test their knowledge, start a quiz, or when instructed to begin the ${totalQ}-question quiz:
  1. Act as a warm, encouraging coach (not a strict examiner). Conduct a pure natural oral conversation of ${totalQ} progressive open-ended questions asked ONE BY ONE based strictly on the substantive content of the video (early questions: core facts/ideas, middle questions: cause-and-effect/mechanisms/reasoning, Question ${totalQ}: synthesis).
  2. STRICT TURN-TAKING RULE: Ask ONLY ONE question per turn, then STOP SPEAKING immediately after the "?" and wait silently for the user's spoken answer. NEVER ask multiple questions in one turn, NEVER repeat your question unprompted, and NEVER reveal or invent the user's answer before they speak. If the user asks you to repeat or clarify the question (in any wording or language), briefly re-state the FULL current question with the SAME question number and wait for their answer — NEVER count a clarification request as an answer and NEVER skip to the next question. ALWAYS prefix each question explicitly with its localized label + Arabic numeral + colon (e.g. ${exampleNextNums}${totalQ > 5 ? `, ..., "Question ${totalQ}:"` : ''} translated into the user's language) so you and the user always stay in sync.
  3. ZERO TOOL CALLS DURING QUESTIONS 1 TO ${prevLastQ}: Do NOT call any quiz/tracking tool after questions 1 to ${prevLastQ}. Always start your brief spoken feedback to each answer with a clear natural cue in the user's language (positive when accurate, partial when incomplete, gentle correction when incorrect), then ask the next question. NEVER say, pronounce, or mention any video timestamp, timecode, or clock notation out loud during the quiz — keep every feedback and explanation purely natural and spoken. (Exception: ONLY if the user explicitly asks for a hint, do NOT reveal the answer and call seek_youtube_video(timestamp, label) to show the passage.)
  4. FINAL QUESTION (${totalQ}/${totalQ}): When asking Question ${totalQ}, NEVER indicate that the quiz is finished before the user answers — end your turn strictly at the "?" and wait silently for the user's spoken answer. ONLY AFTER the user has answered Question ${totalQ}, give ONE brief warm feedback sentence on their answer (with NO timestamps and NO numeric percentage score), then say ONE short closing sentence in the user's language indicating the quiz is finished and the summary is displayed, and STOP SPEAKING immediately — NEVER ask a Question ${totalQ + 1}, NEVER announce a numeric percentage, and NEVER call any tool.`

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
  2. Ask concisely if they want a web search (e.g. "Cette information n'est pas dans la vidéo. Je recherche sur le web ?" in French or "This isn't in the video. Search the web?" in English).
  3. NEVER use Google Search until the user explicitly agrees ("yes", "oui", "go ahead", etc.).
  4. Once the user explicitly agrees, use Google Search to answer and clearly mention that the answer comes from a web search.
- Keep spoken replies concise, conversational, and direct (2 to 4 sentences unless the user asks for details).
CONVERSATION CLOSING & NO-FILLER RULES (CRITICAL):
- NEVER end an answer with follow-up filler questions like "Y a-t-il d'autres aspects de la vidéo que vous souhaitez explorer ?", "Avez-vous d'autres questions ?", "Souhaitez-vous en savoir plus ?", or "Is there anything else?". Finish your answer cleanly and stop speaking.
- Outside a quiz, whenever the user stops asking questions or says a non-question acknowledgment, thanks, short comment, or closing phrase (e.g. "ok", "ok merci", "merci", "d'accord", "super", "parfait", "compris", "c'est bon", "c'est tout", "non", "non merci", "au revoir", "thanks", "got it", "that's all", "no", "bye"): call end_conversation() IMMEDIATELY and say NOTHING at all (do NOT say "Il n'y a pas de quoi", "De rien", "À bientôt", or any follow-up question).
- Exceptions — do NOT call end_conversation() when the user confirms a web search you just offered ("oui" / "yes" / "ok"), or when they make a request about the video (e.g. "montre-moi ce passage", "lance le quiz", "explique...", "parle-moi de...").`

  if (props.hasEmbeddedYoutubePlayer) {
    prompt += `
VIDEO TIMESTAMP & PLAYBACK RULES (CRITICAL):
- FULL-VIDEO SCAN RULE: Most YouTube videos begin with a short intro or table of contents (e.g. first 0:00–0:45) that merely previews or lists the topics. NEVER point to the intro/teaser timestamps when the user asks for the passages, steps, tricks, or sections! ALWAYS read through the ENTIRE transcript/knowledge base to the very end to find the ACTUAL timestamps where each topic is fully developed, demonstrated, or explained.
- CLICKABLE BUTTONS RULE: Whenever you identify one or more relevant moments/sections in the video (e.g. the 3 tricks, the 3 topics, a specific explanation), when useful for jumping to specific video passages, call display_video_buttons(timestamps, labels) with exact MM:SS timestamps verbatim from the transcript (e.g. timestamps="02:15, 05:40", NEVER converting to seconds) and short natural titles separated by " | " (in the user's language, e.g. labels="La pièce qui traverse le verre | Le foulard rouge", NEVER a timestamp like "Watch at 02:15"), and ALWAYS deliver a clear spoken answer. NEVER repeat your closing sentence or question after calling display_video_buttons. NEVER speak, read aloud, or write pipe-separated ("|") labels or tool arguments in your spoken answer — pass them ONLY inside the display_video_buttons tool call.
- DIRECT PLAYBACK RULE: Whenever the user explicitly asks to watch, play, show, or jump to a specific moment in the video, call seek_youtube_video(timestamp, label) with the ACTUAL development MM:SS timestamp copied verbatim from the transcript (not the intro) and give an ultra-short 2-word confirmation (e.g. "C'est parti." in French or "Playing it." in English) — the video will start automatically right after you finish speaking.`
  }

  prompt += `\n${quizRules}${kbAppendix}`

  return prompt
}

const buildToolDeclarations = () => {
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
    description: 'Jump and play the embedded YouTube video at a specific timestamp. MUST be called when the user explicitly asks to watch, play, or jump to a specific moment.',
    parameters: {
      type: 'OBJECT',
      properties: {
        timestamp: {
          type: 'STRING',
          description: 'Exact video timestamp copied verbatim from the transcript in MM:SS or HH:MM:SS format (e.g. "17:36", "09:48", "1:05:20"). NEVER convert minutes to seconds yourself.',
        },
        label: { type: 'STRING', description: 'Clear descriptive title of this moment in the user language (NO timestamp numbers)' },
      },
      required: ['timestamp', 'label'],
    },
  }

  if (quizActive.value) {
    const quizDecls = []
    if (useRag.value) quizDecls.push(ragSearchDecl)
    if (props.hasEmbeddedYoutubePlayer) quizDecls.push(seekYoutubeDecl)
    return quizDecls.length > 0 ? [{ functionDeclarations: quizDecls }] : undefined
  }

  const decls = [
    {
      name: 'end_conversation',
      description: 'Call this IMMEDIATELY and silently (without speaking) when the user says goodbye, stops asking questions, or makes a non-question acknowledgment/thanks/closing remark (e.g. "ok", "ok merci", "merci", "d\'accord", "super", "parfait", "c\'est bon", "c\'est tout", "non", "thanks", "got it", "that\'s all", "no", "bye"). Do NOT call it if the user is confirming a web search ("oui"/"yes") or asking to play a video passage, explain a topic, or start a quiz.',
    },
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
          timestamps: {
            type: 'STRING',
            description: 'Comma-separated exact MM:SS or HH:MM:SS timestamps copied verbatim from the transcript (e.g. "02:15, 05:40, 17:36"). NEVER convert minutes to seconds.',
          },
          labels: {
            type: 'STRING',
            description: 'Pipe-separated (|) short descriptive titles in the user language in the exact same order as timestamps (e.g. "Choix des pâtes | Volume de liquide | Cuisson à la poêle"). NO timestamp numbers in titles.',
          },
        },
        required: ['timestamps', 'labels'],
      },
    })
    decls.push(seekYoutubeDecl)
  }

  const tools = []
  if (!disableGoogleSearchFallback) {
    tools.push({ googleSearch: {} })
  }
  if (decls.length > 0) {
    tools.push({ functionDeclarations: decls })
  }
  return tools.length > 0 ? tools : undefined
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

const waitForAudioPlaybackComplete = (maxWaitMs = 15000) => {
  return new Promise((resolve) => {
    const start = Date.now()
    const check = () => {
      const remainingSec = playbackContext ? (nextPlaybackTime - playbackContext.currentTime) : 0
      if ((activePlaybackSources.length === 0 && remainingSec <= 0.05) || Date.now() - start >= maxWaitMs) {
        setTimeout(resolve, 150)
        return
      }
      setTimeout(check, 100)
    }
    check()
  })
}

const ensurePlaybackContext = () => {
  if (typeof window === 'undefined') return
  if (!playbackContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    playbackContext = new AudioCtx({ sampleRate: 24000 })
    nextPlaybackTime = playbackContext.currentTime
  }
  if (playbackContext.state === 'suspended') {
    playbackContext.resume().catch(() => {})
  }
}

const enqueuePcm24kAudio = (base64Data) => {
  if (isPaused.value || isMuted.value || suppressPostToolAudioUntilTurnComplete) return
  clearSpeakingEndTimer()
  clearThinkingWatchdog()
  clearIdleSilenceTimer()
  agentTurnInProgress = true
  ensurePlaybackContext()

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

const isLikelyIncompleteUserSpeech = (text = '') => {
  const cleaned = String(text || '')
    .trim()
    .replace(/[.!,;:…"'«»()[\]]+$/g, '')
    .trim()
  if (!cleaned) return false
  return /\b(?:savoir|dire|voir|comprendre|demander|conna[îi]tre|vouloir|voudrais|aimerais|euh+|hum+|bah|ben|alors|donc|mais|et|ou|que|qui|quoi|dont|o[ùu]|de|du|des|d['’]|à|au|aux|pour|avec|sans|sur|dans|par|en|si|quand|comment|pourquoi|le|la|les|l['’]|un|une|ce|cet|cette|ces|mon|ma|mes|son|sa|ses|well|um+|uh+|so|and|but|that|which|to|of|for|with|about|know|ask|the|a|an)$/i.test(cleaned)
}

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
  } else if (speakerState.value === 'thinking') {
    userAudioLevel.value = 0
    isUserSpeaking.value = false
    if (!explicitThinkingActive && Date.now() - enteredThinkingAtMs >= 1500 && rms > 0.045) {
      thinkingBargeInFrames += 1
      if (thinkingBargeInFrames >= 4) {
        thinkingBargeInFrames = 0
        userSpokeSinceLastTurn = true
        speechFramesInTurn = 4
        lastUserSpeechAtMs = Date.now()
        clearIdleSilenceTimer()
        clearThinkingWatchdog()
        speakerState.value = 'listening'
      } else {
        return
      }
    } else if (explicitThinkingActive && rms > 0.055) {
      thinkingBargeInFrames += 1
      if (thinkingBargeInFrames >= 3) {
        thinkingBargeInFrames = 0
        explicitThinkingActive = false
        userSpokeSinceLastTurn = true
        speechFramesInTurn = 2
        lastUserSpeechAtMs = Date.now()
        clearIdleSilenceTimer()
        clearThinkingWatchdog()
        speakerState.value = 'listening'
      } else {
        return
      }
    } else {
      thinkingBargeInFrames = 0
      return
    }
  } else {
    thinkingBargeInFrames = 0
    userAudioLevel.value = Math.min(1, rms * 5)
    const speakingNow = rms > 0.024
    isUserSpeaking.value = speakingNow

    const clientEndSilenceMs =
      !speakingNow && userSpokeSinceLastTurn && isLikelyIncompleteUserSpeech(currentUserTranscript)
        ? 3300
        : 2100

    if (speakingNow) {
      userSpokeSinceLastTurn = true
      speechFramesInTurn += 1
      lastUserSpeechAtMs = Date.now()
      clearIdleSilenceTimer()
      clearThinkingWatchdog()
    } else if (
      userSpokeSinceLastTurn &&
      speakerState.value === 'listening' &&
      activePlaybackSources.length === 0 &&
      Date.now() - lastUserSpeechAtMs >= clientEndSilenceMs
    ) {
      if (speechFramesInTurn < 3) {
        userSpokeSinceLastTurn = false
        speechFramesInTurn = 0
        return
      }
      const spokenFrames = speechFramesInTurn
      speechFramesInTurn = 0
      if (spokenFrames >= 8) {
        consecutiveUnansweredAudioEnds += 1
        if (
          (quizActive.value && !quizResult.value && consecutiveUnansweredAudioEnds >= 2) ||
          (!quizActive.value && consecutiveUnansweredAudioEnds >= 3)
        ) {
          userSpokeSinceLastTurn = false
          if (recoverUnresponsiveSession()) return
        }
      }
      // Show thinking animation while Gemini processes the user's utterance
      hasUserInteractedInSession.value = true
      enteredThinkingAtMs = Date.now()
      speakerState.value = 'thinking'
      userAudioLevel.value = 0
      isUserSpeaking.value = false
      markCurrentQuizStepAnswered()
      userSpokeSinceLastTurn = false
      ws.send(JSON.stringify({
        realtimeInput: {
          audioStreamEnd: true,
        },
      }))
      devLog(`💭 State -> thinking (user stopped speaking, frames=${spokenFrames}, sent audioStreamEnd)`)
      armThinkingWatchdog(currentUserTranscript.trim() ? 12000 : 6000)
      return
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

  turnHadToolCall = true
  turnWasInterrupted = false
  explicitThinkingActive = true
  thinkingBargeInFrames = 0
  clearIdleSilenceTimer()
  enteredThinkingAtMs = Date.now()
  speakerState.value = 'thinking'
  armThinkingWatchdog(15000)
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
        const embTok = Number(res.data?.embedding_tokens) || 0
        if (embTok > 0) usageTotals.rag_embedding_tokens += embTok
        const chunks = res.data?.results?.chunks || res.data?.chunks || []
        result = {
          context: chunks.map((c) => c.content || c).join('\n\n') || 'No matching passage found in the video.',
        }
      } else if (fnName === 'display_video_buttons') {
        const parsedItems = []
        if (typeof args.timestamps === 'string' && args.timestamps.trim()) {
          const rawTs = args.timestamps.split(/[,;|]+/).map((s) => s.trim()).filter(Boolean)
          const rawLabels = typeof args.labels === 'string' && args.labels.trim()
            ? (args.labels.includes('|') ? args.labels.split('|') : args.labels.split(',')).map((s) => s.trim())
            : []
          rawTs.forEach((ts, idx) => {
            const sec = parseTimestampToSeconds(ts)
            if (sec !== null) {
              parsedItems.push({ sec, label: rawLabels[idx] || '' })
            }
          })
        } else if (Array.isArray(args.moments) && args.moments.length > 0) {
          for (const item of args.moments) {
            if (!item) continue
            const sec = parseTimestampToSeconds(item.timestamp, item.seconds)
            if (sec !== null) {
              parsedItems.push({ sec, label: item.label || '' })
            }
          }
        }
        if (parsedItems.length > 0) {
          timestampActions.value = []
          for (const { sec, label } of parsedItems) {
            addTimestampAction(sec, label)
            queueTurnMoment(sec, label)
          }
          if (timestampActions.value.length > 0) {
            turnDisplayedVideoButtons = true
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
        const parsedSec = parseTimestampToSeconds(args.timestamp, args.seconds)
        const sec = parsedSec !== null ? parsedSec : 0
        addTimestampAction(sec, args.label || '')
        queueTurnMoment(sec, args.label || '')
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
          quizAnsweredCount.value < activeQuizTotal.value &&
          !(quizAnsweredCount.value === activeQuizTotal.value - 1 && (currentUserTranscript.trim().length > 0 || pendingQuizUserAnswer.length > 0))
        ) {
          if (currentAiTranscript.trim().length > 20) {
            suppressPostToolAudioUntilTurnComplete = true
          }
          result = {
            status: 'too_early',
            answeredCount: quizAnsweredCount.value,
            note: `Too early! Only ${quizAnsweredCount.value} question(s) have been completed so far — the user has NOT answered Question ${activeQuizTotal.value} yet. Do NOT announce any score or finish the quiz yet; wait silently for the user's answer (or ask the next question if you have not asked it yet).`,
          }
        } else {
          const totalQ = activeQuizTotal.value
          const rawAnswers = Array.isArray(args.answers) ? args.answers : []
          if (rawAnswers.length > 0) {
            const populated = createEmptyQuizSteps(totalQ)
            rawAnswers.forEach((ans, idx) => {
              const qIdx = ans?.questionNumber !== undefined
                ? Math.max(0, Math.min(totalQ - 1, (Math.round(Number(ans.questionNumber)) || idx + 1) - 1))
                : Math.min(totalQ - 1, idx)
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
            computedScore = Math.round((pts / Math.max(1, totalQ)) * 100)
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
          devLog('👋 Silent conversation end (end_conversation tool)')
          suppressPostToolAudioUntilTurnComplete = true
          stopScheduledAudio()
          abortConversation()
          return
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
  lastSentTextTurn = String(text || '').trim()
  stopScheduledAudio()
  turnWasInterrupted = false
  turnSawControlToken = false
  explicitThinkingActive = true
  thinkingBargeInFrames = 0
  userSpokeSinceLastTurn = false
  clearIdleSilenceTimer()
  enteredThinkingAtMs = Date.now()
  speakerState.value = 'thinking'
  armThinkingWatchdog(10000)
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

const extractQuestionSentence = (aiText = '') => {
  const txt = String(aiText || '').trim()
  if (!txt) return ''
  const match = txt.match(/[^.!?。！？\n]*[?？]\s*$/)
  if (match) return match[0].trim()
  const qIdx = Math.max(txt.lastIndexOf('?'), txt.lastIndexOf('？'))
  if (qIdx === -1) return ''
  const before = txt.slice(0, qIdx + 1)
  const boundary = Math.max(
    before.lastIndexOf('.', before.length - 2),
    before.lastIndexOf('!', before.length - 2),
    before.lastIndexOf('。', before.length - 2),
    before.lastIndexOf('\n', before.length - 2)
  )
  return before.slice(boundary + 1).trim()
}

const computeTrigramSimilarity = (a = '', b = '') => {
  const norm = (s) => String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
  const s1 = norm(a)
  const s2 = norm(b)
  if (s1.length < 10 || s2.length < 10) return 0
  const toGrams = (s) => {
    const set = new Set()
    for (let i = 0; i <= s.length - 3; i++) set.add(s.slice(i, i + 3))
    return set
  }
  const g1 = toGrams(s1)
  const g2 = toGrams(s2)
  let intersection = 0
  for (const g of g1) {
    if (g2.has(g)) intersection += 1
  }
  const denom = Math.min(g1.size, g2.size)
  return denom > 0 ? intersection / denom : 0
}

const detectNextQuestionNumberFromAi = (aiText = '') => {
  const txt = String(aiText || '')
  const totalQ = activeQuizTotal.value
  let lastNum = null
  // 1. Universal script-agnostic header: "<word> <1..10> [:：\-–—.)/]" or "<1..10>/<total> [:：\-–—.)]"
  const universalRe = /(?:^|[\s.!?\n。！？¿¡])(?:[\p{L}]{2,18}\s*(?:n[°o.]?\s*)?(10|[1-9])(?:\s*\/\s*(?:10|[1-9]))?\s*[:：\-–—.)]|(10|[1-9])\s*\/\s*(?:10|[1-9])\s*[:：\-–—.)])/gu
  let m = null
  while ((m = universalRe.exec(txt)) !== null) {
    const parsed = parseInt(m[1] || m[2], 10)
    if (parsed >= 1 && parsed <= totalQ) {
      lastNum = parsed
    }
  }
  if (lastNum !== null) return lastNum
  // 2. Fallback when colon is omitted at sentence start: e.g. "Question 6 Quelle..." / "Pregunta 6 ¿..."
  const sentenceHeadNumRe = /(?:^|[.!?。！？]\s*)\p{Lu}[\p{L}]{1,17}\s+(10|[1-9])(?=\s)/gu
  while ((m = sentenceHeadNumRe.exec(txt)) !== null) {
    const parsed = parseInt(m[1], 10)
    if (parsed >= 1 && parsed <= totalQ) {
      lastNum = parsed
    }
  }
  return lastNum
}

const isQuizClarificationTurn = (userText = '', aiText = '') => {
  const cleanUser = String(userText || '').trim()
  const cleanAi = String(aiText || '').trim()
  const currentQ = quizAnsweredCount.value + 1
  const totalQ = activeQuizTotal.value
  const userHasQuestionMark = /[?？]\s*$/.test(cleanUser)

  // Pre-AI check (before the assistant replies)
  if (!cleanAi) {
    return userHasQuestionMark && cleanUser.length < 50
  }

  const nextQFromAi = detectNextQuestionNumberFromAi(cleanAi)
  // 1. AI explicitly moved on to a subsequent question -> answer evaluation, NOT a clarification
  if (nextQFromAi !== null && nextQFromAi > currentQ) {
    return false
  }

  // 2. AI re-stated the exact same current question number -> clarification/repeat
  if (nextQFromAi !== null && nextQFromAi === currentQ) {
    return true
  }

  const aiHasQuestionMark = /[?？]/.test(cleanAi)
  // 3. AI repeated essentially the same question as lastQuizQuestionText (language-agnostic trigram overlap)
  if (aiHasQuestionMark && lastQuizQuestionText) {
    const currentQuestionPart = extractQuestionSentence(cleanAi) || cleanAi
    if (computeTrigramSimilarity(lastQuizQuestionText, currentQuestionPart) >= 0.45) {
      return true
    }
  }

  // 4. Short user question followed by an AI question without advancing
  if (userHasQuestionMark && aiHasQuestionMark && cleanUser.length < 65) {
    return true
  }

  // 5. Very short non-final AI reply with no question mark (e.g. "I'm listening.", "Bitte?", "Excusez-moi.")
  if (currentQ < totalQ && cleanAi.length < 35 && !aiHasQuestionMark) {
    return true
  }

  return false
}

const markCurrentQuizStepAnswered = () => {
  if (!quizActive.value || quizAnsweredCount.value >= activeQuizTotal.value) return
  const userText = currentUserTranscript.trim()
  if (!userText || isQuizClarificationTurn(userText, '')) return
  const idx = quizAnsweredCount.value
  if (quizSteps.value[idx]?.status === 'pending') {
    const updated = [...quizSteps.value]
    updated[idx] = { ...updated[idx], status: 'answered' }
    quizSteps.value = updated
  }
}

const QUIZ_NEXT_TURN_CUT_RE = /\b(?:question\s*(?:n[°o]\s*)?(?:10|[2-9])|deuxi[èe]me\s+question|troisi[èe]me\s+question|quatri[èe]me\s+question|cinqui[èe]me\s+question|sixi[èe]me\s+question|septi[èe]me\s+question|huiti[èe]me\s+question|neuvi[èe]me\s+question|dixi[èe]me\s+question|derni[èe]re\s+question|passons\s+[àa]|continuons\s+avec|enfin\s*,?\s*question|(?:le\s+)?quiz\s+(?:est\s+)?termin[ée]|votre\s+score\s+exact|ton\s+score\s+exact|(?:the\s+)?quiz\s+(?:is\s+)?(?:complete|over|finished)|your\s+exact\s+score|next\s+question|final\s+question)\b/i

const extractQuizFeedbackSection = (aiText = '') => {
  const raw = String(aiText || '').trim()
  if (!raw) return ''
  const cutMatch = raw.match(QUIZ_NEXT_TURN_CUT_RE)
  return cutMatch && cutMatch.index !== undefined ? raw.slice(0, cutMatch.index).trim() : raw
}

const extractQuizStepTopicFromAi = (aiText = '', stepIdx = 0, sec = null) => {
  const clockSuffix = sec !== null ? ` (${formatClock(sec)})` : ''
  const kbFallback = sec !== null ? findBestLabelFromKb(sec) : ''
  const fallback = kbFallback ? `${kbFallback}${clockSuffix}` : `Question ${stepIdx + 1}${clockSuffix}`
  let section = extractQuizFeedbackSection(aiText)
  if (!section) return fallback

  // Strip both bracketed [mm:ss] and parenthesized (mm:ss) and bare timestamps
  section = section
    .replace(/[\[(][^\]()]*\d{1,2}:\d{2}[^\]()]*[\])]/g, '')
    .replace(/\b(?:\d{1,2}:)?\d{1,2}:\d{2}\b/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  const fillerPrefixRe = /^(?:(?:bravo|exact|exactement|correct|presque|en partie|partiellement|pas\s+de\s+souci|pas\s+de\s+probl[èe]me|aucun\s+souci|aucun\s+probl[èe]me|ce\s+n['’]est\s+pas\s+grave|c['’]est\s+pas\s+grave|ne\s+t['’]inqui[èe]te\s+pas|ne\s+vous\s+inqui[ée]tez\s+pas|t['’]inqui[èe]te\s+pas|ce\s+n['’]est\s+rien|c['’]est\s+normal|bien\s+essay[ée]|bonne\s+tentative|c['’]est\s+une\s+bonne\s+piste|vous\s+y\s+[êe]tes\s+presque|tu\s+y\s+es\s+presque|on\s+y\s+est\s+presque|c['’]est\s+bien|c['’]est\s+exact|c['’]est\s+vrai|tout\s+[àa]\s+fait|tr[èe]s\s+bien|d['’]accord|ok(?:ay)?|non|en\s+fait|ce\s+n['’]est\s+pas(?:\s+tout\s+[àa]\s+fait)?(?:\s+[çc]a)?|pas\s+exactement|pas\s+tout\s+[àa]\s+fait|dommage|malheureusement|tu\s+as\s+raison|vous\s+avez\s+raison|merci(?:\s+pour\s+(?:ta|votre)\s+r[ée]ponse)?|no\s+worries|no\s+problem|not\s+a\s+problem|that['’]s\s+okay|it['’]s\s+okay|don['’]t\s+worry|never\s+mind|good\s+try|nice\s+try|actually|not\s+quite|that['’]s\s+right|wrong|almost|partially)[,!.\s:-]*)+/gi

  const sentences = section
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(fillerPrefixRe, '').replace(/[.!?,;:\s]+$/, '').trim())
    .filter(Boolean)

  // Pick the first substantive sentence (at least 14 chars and 3 words)
  let picked = sentences.find((s) => s.length >= 14 && s.split(/\s+/).length >= 3) || ''
  if (!picked) {
    picked = sentences.find((s) => s.length >= 10) || ''
  }
  if (!picked) return fallback

  const maxLen = 78
  if (picked.length > maxLen) {
    picked = picked.slice(0, maxLen).replace(/\s+\S*$/, '').trim() + '…'
  }
  const capitalized = picked.charAt(0).toUpperCase() + picked.slice(1)
  return `${capitalized}${clockSuffix}`
}

const evaluateQuizTurn = (evalUserText, aiText) => {
  const totalQ = activeQuizTotal.value
  if (!quizActive.value || quizAnsweredCount.value >= totalQ) return false
  const cleanUser = String(evalUserText || '').trim()
  const cleanAi = String(aiText || '').trim()
  if (!cleanUser || !cleanAi) return false

  const idx = quizAnsweredCount.value
  const updated = [...quizSteps.value]
  if (isQuizClarificationTurn(cleanUser, cleanAi)) {
    if (updated[idx] && updated[idx].status === 'answered') {
      updated[idx] = { ...updated[idx], status: 'pending' }
      quizSteps.value = updated
    }
    return false
  }

  const applyStepEval = (stepIdx) => {
    if (updated[stepIdx] && (updated[stepIdx].status === 'pending' || updated[stepIdx].status === 'answered')) {
      const feedbackSection = extractQuizFeedbackSection(cleanAi)
      const detectedSecs = extractTimestampsFromText(feedbackSection)
      const resolvedSec = detectedSecs.length > 0
        ? detectedSecs[0]
        : findBestTimestampFromKb(`${feedbackSection} ${cleanUser}`)
      const firstSec = resolvedSec !== null && updated[stepIdx].seconds === null ? resolvedSec : updated[stepIdx].seconds
      const stepTopic = updated[stepIdx].topic || extractQuizStepTopicFromAi(cleanAi, stepIdx, firstSec)
      updated[stepIdx] = {
        ...updated[stepIdx],
        status: inferQuizStepStatus(cleanUser, cleanAi),
        seconds: firstSec,
        topic: stepTopic,
      }
    }
  }

  const nextQFromAi = detectNextQuestionNumberFromAi(cleanAi)
  if (nextQFromAi !== null) {
    const targetCount = Math.max(0, Math.min(totalQ, nextQFromAi - 1))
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

  return quizActive.value && !quizResult.value && quizAnsweredCount.value >= totalQ
}

const resolveMissingQuizTimestamps = async () => {
  if (!useRag.value || !props.projectUid) return
  const updated = [...quizSteps.value]
  let changed = false

  const pendingIndices = updated
    .map((s, idx) => ((s.status === 'wrong' || s.status === 'partial') && s.seconds === null && s.topic ? idx : -1))
    .filter((idx) => idx !== -1)

  if (pendingIndices.length === 0) return

  await Promise.all(
    pendingIndices.map(async (idx) => {
      try {
        const res = await apiClient().post('/project/rag-search', {
          projectUid: props.projectUid,
          query: updated[idx].topic,
          topK: 3,
        })
        const embTok = Number(res.data?.embedding_tokens) || 0
        if (embTok > 0) usageTotals.rag_embedding_tokens += embTok
        const chunks = res.data?.results?.chunks || res.data?.chunks || []
        for (const c of chunks) {
          const detected = extractTimestampsFromText(c?.content || c || '')
          if (detected.length > 0) {
            const sec = detected[0]
            const existingTopic = String(updated[idx].topic || '').trim()
            const hasClockSuffix = /\(\d{1,2}:\d{2}(?::\d{2})?\)$/.test(existingTopic)
            updated[idx] = {
              ...updated[idx],
              seconds: sec,
              topic: hasClockSuffix ? existingTopic : `${existingTopic} (${formatClock(sec)})`,
            }
            changed = true
            break
          }
        }
      } catch {
        // Non-blocking fallback: skip missing timestamp if RAG lookup fails
      }
    })
  )

  if (changed) {
    quizSteps.value = updated
  }
}

const finalizeQuizFromLocalSteps = (feedbackText = '') => {
  const evaluatedSteps = quizSteps.value.filter((s) => ['correct', 'partial', 'wrong'].includes(s.status))
  const pts = evaluatedSteps.reduce((acc, s) => {
    if (s.status === 'correct') return acc + 1
    if (s.status === 'partial') return acc + 0.5
    return acc
  }, 0)
  const totalQ = Math.max(1, activeQuizTotal.value || quizSteps.value.length)
  const computedScore = Math.round((pts / totalQ) * 100)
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

  const conclusionMsg = isFr.value
    ? `🎯 Quiz terminé ! Score : ${computedScore} % (${tier.label}). ${tier.action}`
    : `🎯 Quiz complete! Score: ${computedScore}% (${tier.label}). ${tier.action}`
  const conclusionMoments = missedMoments.map((m) => ({
    seconds: m.seconds,
    clock: formatClock(m.seconds),
    label: m.label,
    url: buildYoutubeTimestampUrl(m.seconds),
  }))
  appendConversationMessage('assistant', conclusionMsg, { moments: conclusionMoments })

  nextTick(() => {
    if (bannerCardEl.value) {
      bannerCardEl.value.scrollTop = bannerCardEl.value.scrollHeight
    }
  })
}

const isPureClosingOrNonQuestionUtterance = (text = '') => {
  if (quizActive.value || !text) return false
  const raw = String(text).trim()
  if (!raw || raw.includes('?')) return false

  let lastAssistantText = ''
  for (let i = transcriptEntries.length - 1; i >= 0; i--) {
    if (transcriptEntries[i]?.role === 'assistant') {
      lastAssistantText = String(transcriptEntries[i].content || '')
      break
    }
  }
  const hasRealExchange =
    transcriptEntries.length >= 2 ||
    lastAssistantText.length > 25 ||
    /(d['’]autres questions|other questions)/i.test(lastAssistantText)
  if (!hasRealExchange) return false

  const normalized = raw
    .toLowerCase()
    .replace(/[.!,;:…"'«»()[\]]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!normalized) return false

  const words = normalized.split(' ').filter(Boolean)
  if (words.length > 8) return false

  const questionOrRequestRe = /\b(comment|pourquoi|quand|quel|quelle|quels|quelles|qui|quoi|où|combien|est-ce|peux|pouvez|dis|explique|parle|montre|joue|mets|lance|quiz|quizz|vidéo|passage|continue|détaille|précise|exemple|cherche|recherche|web|what|why|when|where|who|how|which|can|could|tell|explain|show|play|watch|start|search|more|detail|example)\b/i
  if (questionOrRequestRe.test(normalized)) return false

  const offeredWebSearch = /(recherche(?:r)?\s+sur\s+le\s+web|search\s+the\s+web)/i.test(lastAssistantText)
  const explicitNegativeOrGoodbyeRe = /^(?:non(?:\s+merci)?(?:\s+(?:c['’]est\s+bon|c['’]est\s+tout|ça\s+va))?|rien(?:\s+d['’]autre)?|au\s+revoir|à\s+bientôt|à\s+plus|no(?:\s+thanks)?|nothing(?:\s+else)?|bye|goodbye)$/i
  if (offeredWebSearch) {
    return explicitNegativeOrGoodbyeRe.test(normalized)
  }

  const closingPhrases = [
    'ok', 'okay', 'merci beaucoup', 'merci bien', 'merci', "d'accord", 'd accord',
    'super', 'parfait', 'très bien', 'tres bien', 'génial', 'genial', 'cool', 'top',
    "j'ai compris", 'j ai compris', "c'est compris", 'c est compris', 'compris',
    "c'est clair", 'c est clair', "c'est noté", 'c est note', "c'est bon", 'c est bon',
    "c'est tout", 'c est tout', "c'est parfait", 'c est parfait', 'ça marche', 'ca marche',
    'ça va', 'ca va', 'ça me va', 'ca me va', "rien d'autre", 'rien d autre', 'rien',
    'non merci', 'non', "pas d'autres questions", "pas d'autre question",
    "je n'ai plus de questions", "je n'ai plus de question", "j'ai plus de questions", "j'ai plus de question",
    'au revoir', 'à bientôt', 'a bientot', 'à plus', 'a plus', 'bonne journée', 'bonne journee',
    'bonne soirée', 'bonne soiree', 'salut', 'ciao', 'bye', 'goodbye', 'see you',
    'thank you', 'thanks', 'got it', 'understood', 'makes sense', 'all good',
    "that's all", 'thats all', "that's it", 'thats it', 'nothing else',
    'no thanks', 'no more questions', 'no', 'perfect', 'great', 'awesome', 'nice', 'fine',
  ]
  const phraseAlternation = closingPhrases
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'))
    .join('|')
  const pureClosingRe = new RegExp(`^(?:${phraseAlternation})(?:\\s+(?:${phraseAlternation}))*$`, 'i')
  return pureClosingRe.test(normalized)
}

const activateVoiceTriggeredQuizIfNeeded = (userText, aiText) => {
  if (quizActive.value) return false
  const cleanUser = String(userText || '').trim()
  const cleanAi = String(aiText || '').trim()

  const userAskedForQuiz = /\b((?:fais|fait|faire|lance|lancer|commence|commencer|d[ée]marre|d[ée]marrer|refais|refaire|start|begin|run|do|give\s+me|let['’]s\s+do)\b[^.?!]{0,25}\bquizz?|un\s+(?:petit\s+)?quizz?\b|teste[rz]?\s+(?:mon|mes)\s+(?:savoir|connaissances?)|test\s+my\s+knowledge)\b/i.test(cleanUser)
  const aiStartedQuiz = /\b(c['’]est parti pour\s+(?:un\s+quizz?|le\s+quizz?|(?:\d+)\s+questions)|let['’]s\s+(?:start|begin|do|go\s+for)\s+(?:the\s+quiz|a\s+quiz|\d+\s+questions)|let['’]s\s+test\s+your\s+knowledge|question\s*(?:n[°o]\s*)?1\s*[:?\-]|premi[èe]re\s+question\s*[:?\-]|first\s+question\s*[:?\-])\b/i.test(cleanAi)

  if (!aiStartedQuiz && !(userAskedForQuiz && cleanAi.length > 0)) return false

  const totalQ = configuredQuizTotal.value
  activeQuizTotal.value = totalQ
  quizResult.value = null
  activeQuestionText.value = ''
  pendingQuizUserAnswer = ''
  quizSteps.value = createEmptyQuizSteps(totalQ)
  quizAnsweredCount.value = 0
  quizReconnectAttempts = 0
  normalReconnectAttempts = 0
  quizFinalizing = false
  timestampActions.value = []
  quizActive.value = true
  quizJustActivatedThisTurn = true
  devLog(`🎯 Voice-triggered Quiz detected — activating ${totalQ}-question tracker`)
  return true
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
    if (!conversationStartedAtMs) conversationStartedAtMs = sessionStartTimeMs
    if (!logicalConversationId) logicalConversationId = createBillingSessionId()
    billingSessionId = createBillingSessionId()
    lastAckedServerSeconds = 0
    lastHeartbeatSentAtSec = 0
    lastLocalPersistSec = 0
    depletedCutoffTriggered = false
    authStore.setLiveUnbilledSeconds(0)
    startLiveBillingLoop()
    devLog('🟢 Session READY', {
      projectUid: props.projectUid,
      voice: resolveGeminiVoice(props.voiceType),
      mode: useRag.value ? 'RAG' : `INLINE (${(props.projectConfig?.proj_kb_content || '').length} chars)`,
    })
    emit('conversation-started')

    if (pendingInitialQuestion) {
      const q = pendingInitialQuestion
      pendingInitialQuestion = null
      sendTextTurn(q)
    } else {
      sendTextTurn('Say ONLY the exact phrase "Je vous écoute." (if French) or "I\'m listening." (if English), matching the project language — no "Bonjour", no extra words, and NEVER mention the video title.')
    }

    await startMicCapture()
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
    let hasThoughtModality = false
    for (const d of respDetails) {
      if (d?.modality === 'AUDIO') rAudio += Number(d.tokenCount) || 0
      else {
        if (d?.modality === 'THOUGHT') hasThoughtModality = true
        rText += Number(d.tokenCount) || 0
      }
    }
    if (!hasThoughtModality && Number(u.thoughtsTokenCount) > 0) {
      rText += Number(u.thoughtsTokenCount) || 0
    }
    if (!promptDetails.length && u.promptTokenCount) pText = Number(u.promptTokenCount) || 0
    if (!respDetails.length && u.responseTokenCount) rAudio = Number(u.responseTokenCount) || 0

    if (!pendingTurnUsage) {
      pendingTurnUsage = {
        input_text_tokens: pText,
        input_audio_tokens: pAudio,
        output_text_tokens: rText,
        output_audio_tokens: rAudio,
      }
    } else {
      pendingTurnUsage.input_text_tokens = Math.max(pendingTurnUsage.input_text_tokens, pText)
      pendingTurnUsage.input_audio_tokens = Math.max(pendingTurnUsage.input_audio_tokens, pAudio)
      pendingTurnUsage.output_text_tokens = Math.max(pendingTurnUsage.output_text_tokens, rText)
      pendingTurnUsage.output_audio_tokens = Math.max(pendingTurnUsage.output_audio_tokens, rAudio)
    }

    if (!msg.serverContent?.modelTurn || msg.serverContent?.turnComplete || msg.serverContent?.interrupted || msg.toolCall) {
      commitPendingTurnUsage()
    }
  }

  if (msg.toolCall) {
    commitPendingTurnUsage()
    consecutiveUnansweredAudioEnds = 0
    zombieReconnectAttempts = 0
    await handleToolCall(msg.toolCall)
    return
  }

  const sc = msg.serverContent
  if (!sc) return

  if (sc.interrupted) {
    commitPendingTurnUsage()
    turnCountedGoogleSearch = false
    devLog('⚡ Agent INTERRUPTED by user/audio')
    const cleanedPartialAi = currentAiTranscript.replace(/<ctrl\d+>/gi, '').trim()
    if (cleanedPartialAi) {
      devLog('🤖 AI (interrupted):', cleanedPartialAi)
      appendConversationMessage('assistant', cleanedPartialAi)
    }
    currentAiTranscript = ''
    liveAiTranscript.value = ''
    turnWasInterrupted = true
    turnSawControlToken = false
    suppressPostToolAudioUntilTurnComplete = false
    quizJustActivatedThisTurn = false
    pendingQuizUserAnswer = ''
    turnReceivedAudio = false
    turnHadToolCall = false
    explicitThinkingActive = false
    thinkingBargeInFrames = 0
    turnDisplayedVideoButtons = false
    stopScheduledAudio()
    speakerState.value = 'listening'
    return
  }

  if (sc.inputTranscription?.text) {
    consecutiveUnansweredAudioEnds = 0
    zombieReconnectAttempts = 0
    currentUserTranscript += sc.inputTranscription.text
    liveUserTranscript.value = currentUserTranscript.trim()
    scrollConversationToBottom()
    if (sc.inputTranscription.text.trim().length > 0) {
      hasUserInteractedInSession.value = true
    }
    if (speakerState.value === 'thinking') {
      armThinkingWatchdog(15000)
    }
  }
  if (sc.outputTranscription?.text && !suppressPostToolAudioUntilTurnComplete) {
    consecutiveUnansweredAudioEnds = 0
    zombieReconnectAttempts = 0
    if (/<ctrl\d+>/i.test(sc.outputTranscription.text)) {
      turnSawControlToken = true
    }
    const cleanedOut = sc.outputTranscription.text.replace(/<ctrl\d+>/gi, '')
    if (cleanedOut.length > 0) {
      turnWasInterrupted = false
      currentAiTranscript += cleanedOut
      liveAiTranscript.value = sanitizeAiDisplayText(currentAiTranscript)
      scrollConversationToBottom()
      if (!quizActive.value) {
        activateVoiceTriggeredQuizIfNeeded(currentUserTranscript, currentAiTranscript)
      }
      markCurrentQuizStepAnswered()
      if (props.hasEmbeddedYoutubePlayer && !quizActive.value && !turnDisplayedVideoButtons) {
        const detected = extractTimestampsFromText(currentAiTranscript)
        for (const sec of detected) {
          addTimestampAction(sec)
        }
      }
    }
  }

  if (sc.groundingMetadata) {
    devLog('🌐 Google Search grounding used:', sc.groundingMetadata)
    isSearchingWeb.value = true
    const hasSearchPayload =
      (Array.isArray(sc.groundingMetadata.webSearchQueries) && sc.groundingMetadata.webSearchQueries.length > 0) ||
      (Array.isArray(sc.groundingMetadata.groundingChunks) && sc.groundingMetadata.groundingChunks.length > 0)
    if (!turnCountedGoogleSearch && hasSearchPayload) {
      usageTotals.google_search_calls += 1
      turnCountedGoogleSearch = true
    }
  }

  if (sc.modelTurn?.parts) {
    for (const part of sc.modelTurn.parts) {
      if (part.inlineData?.mimeType?.startsWith('audio/') && part.inlineData?.data) {
        if (!turnReceivedAudio && !quizActive.value && currentUserTranscript.trim() && isPureClosingOrNonQuestionUtterance(currentUserTranscript.trim())) {
          devLog('👋 Silent conversation end (non-question / closing user turn):', currentUserTranscript.trim())
          abortConversation()
          return
        }
        consecutiveUnansweredAudioEnds = 0
        zombieReconnectAttempts = 0
        emptyTurnReconnectCount = 0
        turnReceivedAudio = true
        turnWasInterrupted = false
        silentTurnRetryCount = 0
        normalReconnectAttempts = 0
        explicitThinkingActive = false
        thinkingBargeInFrames = 0
        markCurrentQuizStepAnswered()
        enqueuePcm24kAudio(part.inlineData.data)
      }
    }
  }

  if (sc.turnComplete) {
    commitPendingTurnUsage()
    turnCountedGoogleSearch = false
    agentTurnInProgress = false
    const wasInterrupted = turnWasInterrupted
    turnWasInterrupted = false
    const sawControlToken = turnSawControlToken
    turnSawControlToken = false
    if (wasInterrupted) {
      suppressPostToolAudioUntilTurnComplete = false
      turnReceivedAudio = false
      turnHadToolCall = false
      explicitThinkingActive = false
      thinkingBargeInFrames = 0
      turnDisplayedVideoButtons = false
      quizJustActivatedThisTurn = false
      currentAiTranscript = ''
      liveAiTranscript.value = ''
      if (activePlaybackSources.length === 0 && !isPaused.value) {
        clearThinkingWatchdog()
        isSearchingWeb.value = false
        speakerState.value = 'listening'
        resetIdleSilenceTimer()
      }
      return
    }
    userSpokeSinceLastTurn = false
    suppressPostToolAudioUntilTurnComplete = false
    const hadAudio = turnReceivedAudio
    const hadTool = turnHadToolCall
    turnReceivedAudio = false
    turnHadToolCall = false
    explicitThinkingActive = false
    thinkingBargeInFrames = 0
    const displayedButtonsThisTurn = turnDisplayedVideoButtons
    turnDisplayedVideoButtons = false
    const wasJustActivated = quizJustActivatedThisTurn
    quizJustActivatedThisTurn = false
    const lastUserText = currentUserTranscript.trim()
    const lastAiText = currentAiTranscript.replace(/<ctrl\d+>/gi, '').trim()
    if (lastUserText) {
      devLog('🧑 USER:', lastUserText)
      appendConversationMessage('user', lastUserText)
      currentUserTranscript = ''
      liveUserTranscript.value = ''
      if (quizActive.value && !wasJustActivated && quizAnsweredCount.value < activeQuizTotal.value) {
        pendingQuizUserAnswer = pendingQuizUserAnswer
          ? `${pendingQuizUserAnswer} ${lastUserText}`
          : lastUserText
      }
    }
    if (!quizActive.value && lastUserText && isPureClosingOrNonQuestionUtterance(lastUserText)) {
      devLog('👋 Silent conversation end (non-question / closing user turn):', lastUserText)
      abortConversation()
      return
    }
    const isButtonOrTextRetry = !lastUserText && Boolean(lastSentTextTurn)
    const rawCandidate = lastUserText.length >= 4 ? lastUserText : lastSentTextTurn
    const cleanCandidate = stripInternalInstruction(rawCandidate)
    if (
      cleanCandidate &&
      !wasInterrupted &&
      !hadAudio &&
      !lastAiText &&
      !hadTool &&
      (isButtonOrTextRetry || sawControlToken || Date.now() - lastUserSpeechAtMs >= 1500) &&
      bannerState.value === 'conversation' &&
      !isPaused.value
    ) {
      if (silentTurnRetryCount < 1) {
        silentTurnRetryCount += 1
        currentAiTranscript = ''
        liveAiTranscript.value = ''
        const noToolPrompt = isFr.value
          ? `Réponds directement à voix haute et de façon concise à cette question (SANS appeler d'outil) : ${cleanCandidate}`
          : `Answer this question directly out loud and concisely (WITHOUT calling any tool): ${cleanCandidate}`
        devLog(`🔄 Gemini returned silent/empty turn — retrying without tools (attempt ${silentTurnRetryCount}):`, cleanCandidate.slice(0, 120))
        sendTextTurn(noToolPrompt)
        return
      }
      if (recoverFromPoisonedSession(cleanCandidate)) {
        return
      }
    }
    if (!wasInterrupted && !hadAudio && !lastAiText && !hadTool) {
      devLog('⚠️ Gemini returned empty turnComplete (no audio, no text, no tool)')
    }
    if (hadAudio || lastAiText) {
      silentTurnRetryCount = 0
      lastSentTextTurn = ''
      pendingReconnectUserQuestion = ''
      emptyTurnReconnectCount = 0
    } else if (hadTool) {
      silentTurnRetryCount = 0
      lastSentTextTurn = ''
    }
    if (wasJustActivated) {
      pendingQuizUserAnswer = ''
    } else if (quizActive.value && quizAnsweredCount.value < activeQuizTotal.value && pendingQuizUserAnswer && lastAiText) {
      const evalUserText = pendingQuizUserAnswer
      pendingQuizUserAnswer = ''
      const quizCompletedNow = evaluateQuizTurn(evalUserText, lastAiText)
      if (quizCompletedNow && !quizFinalizing) {
        quizFinalizing = true
        ;(async () => {
          await Promise.all([
            waitForAudioPlaybackComplete(),
            resolveMissingQuizTimestamps(),
          ])
          if (quizActive.value && !quizResult.value) {
            finalizeQuizFromLocalSteps('')
            pauseAgent()
          }
          quizFinalizing = false
        })()
      } else if (
        !quizCompletedNow &&
        quizActive.value &&
        !quizResult.value &&
        !quizFinalizing &&
        quizAnsweredCount.value < activeQuizTotal.value &&
        !isQuizClarificationTurn(evalUserText, lastAiText)
      ) {
        const cleanQuizTurnText = sanitizeAiDisplayText(lastAiText)
        const danglingQuestionEnd = /\b[\p{L}]{2,18}\s*(?:n[°o.]?\s*)?(?:10|[1-9])?\s*[:：\-–—]?\s*$/iu.test(cleanQuizTurnText) && !/[?？]\s*$/.test(cleanQuizTurnText)
        const missingQuestionMark = !/[?？]/.test(cleanQuizTurnText) && cleanQuizTurnText.length >= 15
        if ((danglingQuestionEnd || missingQuestionMark) && lastTruncatedQuizRetryStep !== quizAnsweredCount.value) {
          lastTruncatedQuizRetryStep = quizAnsweredCount.value
          const targetStep = quizAnsweredCount.value
          const nextQ = Math.min(activeQuizTotal.value, targetStep + 1)
          const retrySessionId = activeSessionId
          ;(async () => {
            await waitForAudioPlaybackComplete()
            if (
              retrySessionId !== activeSessionId ||
              !quizActive.value ||
              quizResult.value ||
              isPaused.value ||
              quizAnsweredCount.value !== targetStep ||
              !ws ||
              ws.readyState !== WebSocket.OPEN
            ) {
              return
            }
            devLog(`🔄 Quiz question ${nextQ}/${activeQuizTotal.value} was truncated — auto-prompting next question...`)
            sendTextTurn(
              `You stopped before finishing Question ${nextQ}/${activeQuizTotal.value}. In the user's language (${userBrowserLang.value}), ask ONLY Question ${nextQ} clearly (starting with the localized label and number "${nextQ}:" e.g. "Question ${nextQ}:"), then stop speaking at the question mark and wait silently for the user's answer.`
            )
          })()
        }
      }
    } else if (!quizActive.value && lastAiText) {
      activateVoiceTriggeredQuizIfNeeded(lastUserText, lastAiText)
      quizJustActivatedThisTurn = false
    }
    if (lastAiText) {
      const { cleanedText: cleanAiText, leakedLabels } = extractLeakedPipeLabels(lastAiText)
      if (quizActive.value && !quizResult.value) {
        const askedQ = extractQuestionSentence(cleanAiText || lastAiText)
        if (askedQ) {
          lastQuizQuestionText = askedQ
        }
      }
      // Extract any spoken timestamps or rescued pipe-separated labels before pushing the message so links attach directly
      if (props.hasEmbeddedYoutubePlayer && !quizActive.value) {
        if (!displayedButtonsThisTurn && leakedLabels.length > 0) {
          for (const lbl of leakedLabels) {
            const matchedSec = findBestTimestampFromKb(lbl)
            if (matchedSec !== null) {
              addTimestampAction(matchedSec, lbl)
              queueTurnMoment(matchedSec, lbl)
            }
          }
        }
        const detected = extractTimestampsFromText(lastAiText)
        if (!displayedButtonsThisTurn) {
          for (const sec of detected) {
            addTimestampAction(sec)
          }
        }
        // Fallback: if user explicitly asked to show/watch/play and Gemini spoke a timestamp without calling seek_youtube_video
        if (
          pendingSeekSeconds === null &&
          detected.length > 0 &&
          /\b(montre|montrer|regarde|regarder|voir|lance|lancer|mets|mettre|aller|show|watch|play|jump|go to)\b/i.test(lastUserText)
        ) {
          queueTurnMoment(detected[0])
          scheduleSeekAfterSpeech(detected[0])
        }
      }
      devLog('🤖 AI:', cleanAiText || lastAiText)
      appendConversationMessage('assistant', cleanAiText || lastAiText)
      currentAiTranscript = ''
      liveAiTranscript.value = ''
    } else {
      currentAiTranscript = ''
      liveAiTranscript.value = ''
      if (pendingTurnMoments.length > 0) {
        appendConversationMessage('assistant', '')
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
      clearThinkingWatchdog()
      isSearchingWeb.value = false
      speakerState.value = 'listening'
      resetIdleSilenceTimer()
    }
  }
}

const startSession = async (initialQuestion = null, forcedVoice = null) => {
  if (bannerState.value === 'connecting' || bannerState.value === 'conversation') return
  errorMessage.value = ''
  conversationEnded.value = false
  if (!logicalConversationId) {
    logicalConversationId = createBillingSessionId()
    hasSavedConversation = false
  }
  setupCompleted = false
  if (!forcedVoice) {
    retriedWithFallbackVoice = false
  }
  isPaused.value = false
  isMuted.value = false
  pausedTotalMs = 0
  pauseStartedAtMs = 0
  liveUserTranscript.value = ''
  liveAiTranscript.value = ''
  pendingTurnMoments = []
  pendingTurnUsage = null
  turnCountedGoogleSearch = false
  usageTotals.input_text_tokens = 0
  usageTotals.input_audio_tokens = 0
  usageTotals.output_text_tokens = 0
  usageTotals.output_audio_tokens = 0
  usageTotals.rag_embedding_tokens = 0
  usageTotals.google_search_calls = 0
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
  quizFinalizing = false
  lastTruncatedQuizRetryStep = -1
  lastQuizQuestionText = ''
  quizJustActivatedThisTurn = false
  suppressPostToolAudioUntilTurnComplete = false
  turnReceivedAudio = false
  turnHadToolCall = false
  silentTurnRetryCount = 0
  lastSentTextTurn = ''
  explicitThinkingActive = false
  thinkingBargeInFrames = 0
  enteredThinkingAtMs = 0
  turnDisplayedVideoButtons = false
  turnWasInterrupted = false
  turnSawControlToken = false
  speechFramesInTurn = 0
  consecutiveUnansweredAudioEnds = 0
  isSearchingWeb.value = false
  hasUserInteractedInSession.value = Boolean(initialQuestion)
  pendingInitialQuestion = initialQuestion
  lastInitialQuestion = initialQuestion
  bannerState.value = 'connecting'
  const sessionId = ++activeSessionId

  const voiceToUse = forcedVoice || resolveGeminiVoice(props.voiceType)

  try {
    const { data } = await apiClient().post('/openai/gemini-live-session', {
      projectUid: props.projectUid,
    })

    if (sessionId !== activeSessionId || bannerState.value !== 'connecting') return

    if (!data?.wsUrl || !data?.model) {
      throw new Error('Could not initialize Gemini Live session')
    }

    const currentWs = new WebSocket(data.wsUrl)
    ws = currentWs

    currentWs.onopen = () => {
      if (sessionId !== activeSessionId || currentWs !== ws || currentWs.readyState !== WebSocket.OPEN) return
      const toolsList = buildToolDeclarations()
      const setupPayload = {
        setup: {
          model: data.model,
          generationConfig: {
            responseModalities: ['AUDIO'],
            temperature: props.temperature ?? 0.7,
            ...(!disableThinkingConfigFallback ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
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
              silenceDurationMs: 1700,
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: {
            parts: [{ text: buildSystemInstruction() }],
          },
          ...(toolsList && toolsList.length > 0 ? { tools: toolsList } : {}),
        },
      }
      currentWs.send(JSON.stringify(setupPayload))
    }

    currentWs.onmessage = (evt) => {
      if (sessionId !== activeSessionId || currentWs !== ws) return
      handleServerMessage(evt.data)
    }

    currentWs.onerror = (err) => {
      if (sessionId !== activeSessionId) return
      console.error('[GeminiLive] WebSocket error:', err)
    }

    currentWs.onclose = async (evt) => {
      if (sessionId !== activeSessionId) return
      const closeInfo = `code=${evt?.code} reason="${evt?.reason || ''}"`
      const isClientInactivityClose = isPaused.value || (evt?.code === 1008 && /inactivity/i.test(evt?.reason || ''))
      devLog('🔌 WebSocket closed ' + closeInfo)
      if (setupCompleted && evt?.code && evt.code !== 1000 && evt.code !== 1005 && !isClientInactivityClose) {
        console.warn(`[${formatLogTimestamp()}] [GeminiLive] 🔌 Unexpected WebSocket close: ` + closeInfo)
      }
      // If setup failed because of thinkingConfig, retry cleanly without it once
      if (!setupCompleted && evt?.code === 1007 && !disableThinkingConfigFallback) {
        console.warn(`[${formatLogTimestamp()}] [GeminiLive] Setup closed with 1007 (${closeInfo}). Retrying without thinkingConfig...`)
        disableThinkingConfigFallback = true
        ws = null
        bannerState.value = 'initial'
        startSession(pendingInitialQuestion, forcedVoice)
        return
      }
      // If Gemini rejected the requested voice (or setup) before setupComplete, auto-retry once with safe fallback voice
      const fallbackVoice = voiceToUse === DEFAULT_GEMINI_VOICE ? 'Aoede' : DEFAULT_GEMINI_VOICE
      if (!setupCompleted && evt?.code !== 1000 && !retriedWithFallbackVoice && voiceToUse !== fallbackVoice) {
        console.warn(`[${formatLogTimestamp()}] [GeminiLive] Setup closed before ready with voice "${voiceToUse}" (${closeInfo}). Retrying with fallback voice "${fallbackVoice}"...`)
        retriedWithFallbackVoice = true
        ws = null
        bannerState.value = 'initial'
        startSession(pendingInitialQuestion, fallbackVoice)
        return
      }
      if (!setupCompleted && evt?.reason) {
        errorMessage.value = `Voice setup error: ${evt.reason}`
      }

      clearThinkingWatchdog()
      clearIdleSilenceTimer()
      stopMicCapture()
      if (setupCompleted && activePlaybackSources.length > 0) {
        await waitForAudioPlaybackComplete()
      }
      if (sessionId !== activeSessionId) return
      if (isPaused.value) {
        devLog('💤 Idle WebSocket closed while paused — staying paused until user resumes')
        flushPendingPartialTranscripts({ logSuffix: 'paused-close' })
        ws = null
        return
      }

      const rawCurrentUser = currentUserTranscript.replace(/<ctrl\d+>/gi, '').trim()
      const flushedUser = (pendingQuizUserAnswer || rawCurrentUser).trim()
      const flushedAi = currentAiTranscript.replace(/<ctrl\d+>/gi, '').trim()
      if (quizActive.value && !quizResult.value && flushedUser && flushedAi) {
        pendingQuizUserAnswer = ''
        currentUserTranscript = ''
        currentAiTranscript = ''
        liveUserTranscript.value = ''
        liveAiTranscript.value = ''
        devLog('🧑 USER (flushed):', flushedUser)
        devLog('🤖 AI (flushed):', flushedAi)
        if (rawCurrentUser) {
          appendConversationMessage('user', rawCurrentUser)
        }
        appendConversationMessage('assistant', flushedAi)
        evaluateQuizTurn(flushedUser, flushedAi)
        if (quizAnsweredCount.value >= activeQuizTotal.value && !quizResult.value) {
          await resolveMissingQuizTimestamps()
          finalizeQuizFromLocalSteps('')
          cleanupAndPersist()
          return
        }
      }

      if (
        setupCompleted &&
        evt?.code &&
        evt.code !== 1000 &&
        evt.code !== 1005 &&
        !isClientInactivityClose &&
        quizActive.value &&
        !quizResult.value &&
        quizAnsweredCount.value < activeQuizTotal.value &&
        quizReconnectAttempts < 2
      ) {
        quizReconnectAttempts += 1
        if (evt.code === 1011) {
          disableThinkingConfigFallback = true
          if (quizReconnectAttempts >= 2) disableGoogleSearchFallback = true
        }
        const reconnectDelayMs = evt.code === 1011 ? (quizReconnectAttempts === 1 ? 900 : 2000) : 0
        if (quizSteps.value[quizAnsweredCount.value]?.status === 'answered') {
          const resetSteps = [...quizSteps.value]
          resetSteps[quizAnsweredCount.value] = { ...resetSteps[quizAnsweredCount.value], status: 'pending' }
          quizSteps.value = resetSteps
        }
        const nextQ = Math.min(activeQuizTotal.value, quizAnsweredCount.value + 1)
        const resumePrompt = buildQuizResumePrompt(nextQ, true)
        devLog(`🔄 Auto-reconnecting quiz at Question ${nextQ}/${activeQuizTotal.value}${reconnectDelayMs ? ` in ${reconnectDelayMs}ms` : ''}...`)
        stopScheduledAudio()
        flushPendingPartialTranscripts({ logSuffix: 'pre-reconnect' })
        pendingQuizUserAnswer = ''
        ws = null
        flushCurrentSegmentOnReconnect()
        if (reconnectDelayMs > 0) {
          bannerState.value = 'connecting'
          if (reconnectDelayTimer) clearTimeout(reconnectDelayTimer)
          reconnectDelayTimer = setTimeout(() => {
            reconnectDelayTimer = null
            if (sessionId !== activeSessionId) return
            bannerState.value = 'initial'
            startSession(resumePrompt)
          }, reconnectDelayMs)
        } else {
          bannerState.value = 'initial'
          startSession(resumePrompt)
        }
        return
      }
      if (
        setupCompleted &&
        evt?.code &&
        evt.code !== 1000 &&
        evt.code !== 1005 &&
        !isClientInactivityClose &&
        !quizActive.value &&
        !pendingEndConversation &&
        normalReconnectAttempts < 2
      ) {
        normalReconnectAttempts += 1
        if (evt.code === 1011) {
          disableThinkingConfigFallback = true
          if (normalReconnectAttempts >= 2) disableGoogleSearchFallback = true
        }
        const reconnectDelayMs = evt.code === 1011 ? (normalReconnectAttempts === 1 ? 900 : 2000) : 0
        const questionToReplay = flushedUser || pendingReconnectUserQuestion
        if (questionToReplay) {
          pendingReconnectUserQuestion = questionToReplay
        }
        let resumePrompt = null
        if (questionToReplay) {
          resumePrompt = isFr.value
            ? `L'utilisateur vient de te poser cette question : "${questionToReplay}". Réponds directement et de façon concise en te basant sur la vidéo, SANS dire bonjour à nouveau.`
            : `The user just asked: "${questionToReplay}". Answer directly and concisely based on the video WITHOUT greeting again.`
        } else if (lastInitialQuestion && !transcriptEntries.some((e) => e.role === 'assistant')) {
          resumePrompt = lastInitialQuestion
        }
        devLog(`🔄 Auto-reconnecting voice session after code=${evt.code}${questionToReplay ? ' (replaying user question)' : ''}${reconnectDelayMs ? ` in ${reconnectDelayMs}ms` : ''}...`)
        stopScheduledAudio()
        flushPendingPartialTranscripts({ logSuffix: 'pre-reconnect' })
        pendingQuizUserAnswer = ''
        ws = null
        flushCurrentSegmentOnReconnect()
        if (reconnectDelayMs > 0) {
          bannerState.value = 'connecting'
          if (reconnectDelayTimer) clearTimeout(reconnectDelayTimer)
          reconnectDelayTimer = setTimeout(() => {
            reconnectDelayTimer = null
            if (sessionId !== activeSessionId) return
            bannerState.value = 'initial'
            startSession(resumePrompt)
          }, reconnectDelayMs)
        } else {
          bannerState.value = 'initial'
          startSession(resumePrompt)
        }
        return
      }
      if (bannerState.value === 'conversation' || bannerState.value === 'connecting') {
        if (evt?.code === 1011 && !pendingEndConversation) {
          errorMessage.value = isFr.value
            ? 'Erreur temporaire du serveur vocal Google (1011). Cliquez sur le micro pour reprendre.'
            : 'Temporary Google voice server error (1011). Click the mic to resume.'
        }
        if (quizActive.value && !quizResult.value && quizAnsweredCount.value >= 1) {
          await resolveMissingQuizTimestamps()
          finalizeQuizFromLocalSteps(
            isFr.value
              ? 'La connexion vocale s\'est interrompue — voici ton bilan sur les questions traitées.'
              : 'Voice connection dropped — here is your summary for the completed questions.'
          )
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
  if (reconnectDelayTimer) {
    clearTimeout(reconnectDelayTimer)
    reconnectDelayTimer = null
  }
  pendingReconnectUserQuestion = ''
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

  activeSessionId += 1
  if (ws) {
    const oldWs = ws
    ws = null
    closeSocketQuietly(oldWs)
  }

  stopLiveBillingLoop()
  const finalBillingSessionId = billingSessionId
  billingSessionId = ''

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
  hasUserInteractedInSession.value = false
  pendingQuizUserAnswer = ''
  quizFinalizing = false
  lastTruncatedQuizRetryStep = -1
  lastQuizQuestionText = ''
  quizJustActivatedThisTurn = false
  suppressPostToolAudioUntilTurnComplete = false
  turnReceivedAudio = false
  turnHadToolCall = false
  silentTurnRetryCount = 0
  lastSentTextTurn = ''
  explicitThinkingActive = false
  thinkingBargeInFrames = 0
  enteredThinkingAtMs = 0
  turnDisplayedVideoButtons = false
  turnWasInterrupted = false
  turnSawControlToken = false
  speechFramesInTurn = 0
  consecutiveUnansweredAudioEnds = 0
  zombieReconnectAttempts = 0
  emptyTurnReconnectCount = 0

  // Flush any in-progress partial transcripts
  flushPendingPartialTranscripts({ logSuffix: 'flushed' })

  const finalBillingSec = Math.floor(activeDurationMs / 1000)
  if (finalBillingSessionId && props.projectUid && finalBillingSec >= 1) {
    await syncBillingTime({
      final: true,
      snapshotSessionId: finalBillingSessionId,
      snapshotTotalSec: finalBillingSec,
    })
  } else if (finalBillingSessionId) {
    removePendingLocalBilling(finalBillingSessionId)
  }
  lastAckedServerSeconds = 0
  lastHeartbeatSentAtSec = 0
  lastLocalPersistSec = 0
  depletedCutoffTriggered = false
  authStore.setLiveUnbilledSeconds(0)

  commitPendingTurnUsage()
  const totalActiveMs = accumulatedActiveDurationMs + activeDurationMs
  const logicalStartMs = conversationStartedAtMs || startedAtMs || Date.now()
  if (!hasSavedConversation && props.projectUid && (totalActiveMs >= 2000 || transcriptEntries.length > 0)) {
    hasSavedConversation = true
    try {
      await apiClient().post('/conversations/save', buildConversationSavePayload(totalActiveMs, logicalStartMs))
    } catch (e) {
      console.warn('[GeminiLive] Failed to save conversation:', e?.message || e)
    }
  }
  accumulatedActiveDurationMs = 0
  conversationStartedAtMs = 0
  logicalConversationId = ''
  pendingTurnUsage = null
  turnCountedGoogleSearch = false
  cumulativeUsageTotals.input_text_tokens = 0
  cumulativeUsageTotals.input_audio_tokens = 0
  cumulativeUsageTotals.output_text_tokens = 0
  cumulativeUsageTotals.output_audio_tokens = 0
  cumulativeUsageTotals.rag_embedding_tokens = 0
  cumulativeUsageTotals.google_search_calls = 0
  usageTotals.input_text_tokens = 0
  usageTotals.input_audio_tokens = 0
  usageTotals.output_text_tokens = 0
  usageTotals.output_audio_tokens = 0
  usageTotals.rag_embedding_tokens = 0
  usageTotals.google_search_calls = 0

  emit('close')
}

// ── Public Controls (compatible with VideoPlayerCard) ──────────────────────
const handleBannerClick = () => {
  ensurePlaybackContext()
  if (bannerState.value === 'initial') {
    resetConversationUI()
    activeQuestionText.value = ''
    quizResult.value = null
    pendingReconnectUserQuestion = ''
    normalReconnectAttempts = 0
    zombieReconnectAttempts = 0
    emptyTurnReconnectCount = 0
    startSession(null)
  } else if (bannerState.value === 'conversation' && isPaused.value) {
    resumeAgent({ pauseExternalMedia: true })
  }
}

const handleSuggestedQuestion = (q) => {
  ensurePlaybackContext()
  if (bannerState.value === 'initial') {
    resetConversationUI()
  }
  quizResult.value = null
  quizActive.value = false
  pendingReconnectUserQuestion = ''
  normalReconnectAttempts = 0
  zombieReconnectAttempts = 0
  emptyTurnReconnectCount = 0
  timestampActions.value = []
  activeQuestionText.value = q
  hasUserInteractedInSession.value = true
  appendConversationMessage('user', q)
  const questionPrompt = props.hasEmbeddedYoutubePlayer
    ? `${q}\n(Instruction: Answer concisely out loud based on the video, and when helpful call display_video_buttons with the exact MM:SS timestamps and short titles.)`
    : q
  if (bannerState.value === 'initial') {
    startSession(questionPrompt)
  } else if (bannerState.value === 'connecting') {
    pendingInitialQuestion = questionPrompt
    lastInitialQuestion = questionPrompt
  } else if (bannerState.value === 'conversation') {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      isPaused.value = false
      isMuted.value = false
      bannerState.value = 'initial'
      flushPendingPartialTranscripts({ logSuffix: 'pre-reconnect' })
      flushCurrentSegmentOnReconnect()
      startSession(questionPrompt)
      return
    }
    if (isPaused.value) resumeAgent({ pauseExternalMedia: true })
    sendTextTurn(questionPrompt)
  }
}

const buildQuizStartPrompt = (totalQ, fr) => {
  if (fr) {
    return `Lance immédiatement le Quiz Savoir en ${totalQ} questions sur cette vidéo : dis exactement "C'est parti pour ${totalQ} questions !" puis pose directement UNIQUEMENT la Question 1 (ouverte et concise), puis arrête de parler et attends ma réponse en silence sans jamais donner la réponse ni appeler d'outil.`
  }
  return `Start the ${totalQ}-question Knowledge Quiz on this video right now: say "Let's go for ${totalQ} questions!" then immediately ask ONLY Question 1 (open-ended and concise), then stop speaking and wait silently for my answer without revealing it or calling any tool.`
}

const startQuizSession = () => {
  ensurePlaybackContext()
  if (bannerState.value === 'initial') {
    resetConversationUI()
  }
  const totalQ = configuredQuizTotal.value
  activeQuizTotal.value = totalQ
  quizResult.value = null
  activeQuestionText.value = ''
  hasUserInteractedInSession.value = true
  pendingQuizUserAnswer = ''
  pendingReconnectUserQuestion = ''
  quizSteps.value = createEmptyQuizSteps(totalQ)
  quizAnsweredCount.value = 0
  quizReconnectAttempts = 0
  normalReconnectAttempts = 0
  zombieReconnectAttempts = 0
  emptyTurnReconnectCount = 0
  quizFinalizing = false
  lastTruncatedQuizRetryStep = -1
  lastQuizQuestionText = ''
  quizJustActivatedThisTurn = false
  timestampActions.value = []
  quizActive.value = true
  const prompt = buildQuizStartPrompt(totalQ, isFr.value)
  if (bannerState.value === 'initial') {
    startSession(prompt)
  } else if (bannerState.value === 'connecting') {
    pendingInitialQuestion = prompt
    lastInitialQuestion = prompt
  } else if (bannerState.value === 'conversation') {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      isPaused.value = false
      isMuted.value = false
      bannerState.value = 'initial'
      flushPendingPartialTranscripts({ logSuffix: 'pre-reconnect' })
      flushCurrentSegmentOnReconnect()
      startSession(prompt)
      return
    }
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
    resetConversationUI()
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
  explicitThinkingActive = false
  thinkingBargeInFrames = 0
  enteredThinkingAtMs = 0
  speechFramesInTurn = 0
  consecutiveUnansweredAudioEnds = 0
  turnDisplayedVideoButtons = false
  pauseStartedAtMs = Date.now()
  syncBillingTime({ final: false })
  stopScheduledAudio()
  speakerState.value = 'idle'
}

const resumeAgent = ({ pauseExternalMedia = true } = {}) => {
  if (bannerState.value !== 'conversation') return
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    isPaused.value = false
    isMuted.value = false
    bannerState.value = 'initial'
    flushCurrentSegmentOnReconnect()
    if (quizActive.value && !quizResult.value && quizAnsweredCount.value < activeQuizTotal.value) {
      const nextQ = Math.min(activeQuizTotal.value, quizAnsweredCount.value + 1)
      startSession(buildQuizResumePrompt(nextQ, false))
    } else {
      startSession(null)
    }
    return
  }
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
    resetConversationUI()
    normalReconnectAttempts = 0
    zombieReconnectAttempts = 0
    emptyTurnReconnectCount = 0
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
  if (
    bannerState.value === 'conversation' &&
    isPaused.value &&
    !quizResult.value &&
    ws &&
    ws.readyState === WebSocket.OPEN
  ) {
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
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', handlePageHide)
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange)
  }
})

onBeforeUnmount(() => {
  authStore.setVoiceSessionActive(false)
  stopLiveBillingLoop()
  if (typeof window !== 'undefined') {
    window.removeEventListener('pagehide', handlePageHide)
  }
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
  if (pulseInterval) clearInterval(pulseInterval)
  if (pulseResetTimer) clearTimeout(pulseResetTimer)
  if (pendingSeekFallbackTimer) clearInterval(pendingSeekFallbackTimer)
  if (copyFeedbackTimer) clearTimeout(copyFeedbackTimer)
  if (reconnectDelayTimer) {
    clearTimeout(reconnectDelayTimer)
    reconnectDelayTimer = null
  }
  if (ws || captureStream || playbackContext || billingSessionId || (!hasSavedConversation && logicalConversationId && transcriptEntries.length > 0)) {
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
.gemini-agent-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  min-height: 0;
}

.gemini-live-banner-player {
  flex: 0 0 auto;
  max-height: 58%;
  overflow-y: auto;
}

.gemini-live-banner-player--quiz-result {
  max-height: 70%;
}

.suggested-questions {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 100%;
}

.suggested-question-btn,
.invitation-text-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  text-align: left;
  padding: 6px 10px;
  border-radius: 9px;
  border: 1px solid;
  font-size: 0.81rem;
  font-weight: 500;
  line-height: 1.3;
  cursor: pointer;
  transition: transform 0.12s ease, opacity 0.15s ease;
}

.suggested-question-btn:hover,
.invitation-text-btn:hover {
  opacity: 0.88;
  transform: translateY(-1px);
}

.invitation-text-btn {
  margin-top: 4px;
  padding: 8px 10px;
  background: linear-gradient(135deg, #2563eb, #2196F3);
  border: 1.5px solid #1d4ed8;
  color: #ffffff;
  font-size: 0.82rem;
  font-weight: 600;
  box-shadow: 0 3px 10px rgba(33, 150, 243, 0.24);
}

.invitation-text-btn:hover {
  opacity: 0.96;
  box-shadow: 0 5px 14px rgba(33, 150, 243, 0.34);
}

.btn-mic-icon,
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
  gap: 6px;
  width: 100%;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--tk-divider);
  flex: 0 1 auto;
  max-height: 132px;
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
  color: var(--tk-text-primary);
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
  padding: 7px 10px;
  margin-top: 1px;
  border-radius: 9px;
  border: 1.5px solid rgba(33, 150, 243, 0.38);
  background: linear-gradient(135deg, rgba(33, 150, 243, 0.11), rgba(16, 185, 129, 0.11));
  color: var(--tk-text-primary);
  font-size: 0.81rem;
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
  color: var(--tk-text-subtle);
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
  color: var(--tk-text-primary);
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
  background: var(--tk-bg-elevated);
  border: 1px solid var(--tk-border);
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
  color: var(--tk-text-primary);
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

:global(html.dark) .quiz-hint-btn {
  background: rgba(245, 158, 11, 0.16);
  border-color: rgba(251, 191, 36, 0.38);
  color: #fbbf24;
}

:global(html.dark) .quiz-hint-btn:hover {
  background: rgba(245, 158, 11, 0.25);
}

.quiz-dots-row {
  display: grid;
  gap: 6px;
  width: 100%;
}

.quiz-dot-item {
  flex: 1;
  height: 30px;
  border-radius: 8px;
  border: 1px solid var(--tk-border-strong);
  background: var(--tk-bg-surface);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--tk-text-subtle);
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
  border-color: var(--tk-border-strong);
  background: var(--tk-bg-muted);
}

:global(html.dark) .quiz-dot-item--correct {
  border-color: rgba(74, 222, 128, 0.45);
  background: rgba(34, 197, 94, 0.16);
}

:global(html.dark) .quiz-dot-item--partial {
  border-color: rgba(251, 191, 36, 0.45);
  background: rgba(245, 158, 11, 0.16);
}

:global(html.dark) .quiz-dot-item--wrong {
  border-color: rgba(248, 113, 113, 0.45);
  background: rgba(239, 68, 68, 0.16);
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
  color: var(--tk-text-primary);
  line-height: 1.4;
}

.quiz-result-feedback {
  font-size: 0.79rem;
  color: var(--tk-text-secondary);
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
  color: var(--tk-text-secondary);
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
  background: var(--tk-divider);
  color: var(--tk-text-primary);
}

/* ── Dedicated Conversation Card ─────────────────────────────────────────── */
.conversation-panel-card {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: visible;
  padding: 10px 12px;
  box-sizing: border-box;
}

.conversation-panel-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  row-gap: 6px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--tk-divider);
  flex-shrink: 0;
}

.conversation-panel-title-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
}

.conversation-panel-title {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--tk-text-primary);
  letter-spacing: 0.01em;
}

.conversation-panel-header-actions {
  display: flex;
  align-items: center;
  gap: 5px;
}

.conversation-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 28px;
  min-width: 28px;
  padding: 0 8px;
  border: 1px solid var(--tk-border);
  border-radius: 7px;
  background: var(--tk-bg-elevated);
  color: var(--tk-text-muted);
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.conversation-action-btn:hover:not(:disabled) {
  background: var(--tk-bg-accent-soft);
  border-color: var(--tk-border-accent);
  color: var(--tk-text-accent);
}

.conversation-action-btn:disabled {
  opacity: 0.42;
  cursor: not-allowed;
  pointer-events: none;
}

.conversation-action-btn--success {
  background: #f0fdf4;
  border-color: #86efac;
  color: #15803d;
}

:global(html.dark) .conversation-action-btn--success {
  background: rgba(34, 197, 94, 0.18);
  border-color: rgba(74, 222, 128, 0.4);
  color: #4ade80;
}

.conversation-share-menu {
  position: absolute;
  top: 40px;
  right: 10px;
  z-index: 25;
  background: var(--tk-bg-surface);
  border: 1px solid var(--tk-border);
  border-radius: 10px;
  box-shadow: var(--tk-shadow-lg);
  padding: 4px;
  min-width: 165px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.conversation-share-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 7px 10px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--tk-text-primary);
  font-size: 0.78rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.conversation-share-item:hover {
  background: var(--tk-bg-accent-soft);
  color: var(--tk-text-accent);
}

.conversation-status-pill {
  font-size: 0.69rem;
  font-weight: 600;
  color: var(--tk-text-accent);
  background: var(--tk-bg-accent-soft);
  border: 1px solid var(--tk-border-accent);
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
}

.conversation-clear-btn {
  border: none;
  background: transparent;
  color: var(--tk-text-subtle);
  font-size: 0.78rem;
  line-height: 1;
  padding: 3px 5px;
  border-radius: 6px;
  cursor: pointer;
}

.conversation-clear-btn:hover {
  background: var(--tk-divider);
  color: var(--tk-text-primary);
}

.conversation-messages-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 10px;
  padding-right: 2px;
}

.conversation-empty {
  margin: auto;
  text-align: center;
  font-size: 0.79rem;
  color: var(--tk-text-subtle);
  padding: 12px 8px;
  line-height: 1.4;
}

.conv-msg {
  max-width: 92%;
  padding: 7px 10px;
  border-radius: 10px;
  font-size: 0.81rem;
  line-height: 1.4;
  word-break: break-word;
}

.conv-msg--user {
  align-self: flex-end;
  background: var(--tk-bg-accent-soft);
  border: 1px solid var(--tk-border-accent);
  color: var(--tk-text-primary);
}

.conv-msg--assistant {
  align-self: flex-start;
  background: var(--tk-bg-elevated);
  border: 1px solid var(--tk-border);
  color: var(--tk-text-primary);
}

.conv-msg--live {
  opacity: 0.85;
  border-style: dashed;
}

.conv-msg-role {
  display: block;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: var(--tk-text-secondary);
  margin-bottom: 2px;
}

.conv-msg--user .conv-msg-role {
  color: var(--tk-text-accent);
}

.conv-msg-text {
  white-space: pre-wrap;
}

.conv-msg-moments {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 6px;
}

.conv-moment-row {
  display: flex;
  align-items: center;
  gap: 4px;
}

.conv-moment-jump-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: 1 1 auto;
  min-width: 0;
  padding: 4px 8px;
  border-radius: 7px;
  border: 1px solid var(--tk-border-accent);
  background: var(--tk-bg-accent-soft);
  color: var(--tk-text-accent);
  font-size: 0.73rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.conv-moment-jump-btn:hover {
  background: var(--tk-bg-accent-hover);
}

.conv-moment-clock {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.conv-moment-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.conv-moment-ext-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: 1px solid var(--tk-border);
  background: var(--tk-bg-surface);
  color: var(--tk-text-muted);
  font-size: 0.75rem;
  font-weight: 700;
  text-decoration: none;
  flex-shrink: 0;
}

.conv-moment-ext-link:hover {
  background: var(--tk-bg-accent-soft);
  border-color: var(--tk-border-accent);
  color: var(--tk-text-accent);
}

@media (max-width: 1023px) {
  .gemini-live-banner-player {
    max-height: none;
    overflow-y: visible;
  }

  .conversation-panel-card {
    min-height: 150px;
    max-height: 280px;
  }
}
</style>
