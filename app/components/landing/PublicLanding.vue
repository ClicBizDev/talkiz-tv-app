<template>
  <div class="public-landing w-100 d-flex flex-column align-center">
    <!-- ==================== 1. HERO SECTION ==================== -->
    <section class="landing-section hero-section text-center">
      <h1 class="hero-headline mx-auto mb-3">
        {{ t('home.welcomeTitle') }}
      </h1>

      <p class="hero-tagline mx-auto mb-3">
        {{ t('landing.hero.titleStart') }}<span class="hero-headline-accent">{{ t('landing.hero.titleHighlight') }}</span>
      </p>

      <p class="hero-subtitle mx-auto mb-6">
        {{ t('landing.hero.subtitle') }}
      </p>

      <!-- Hero YouTube URL Action Bar -->
      <div class="hero-cta-box mx-auto mb-3">
        <div class="hero-url-bar d-flex flex-column flex-sm-row align-stretch align-sm-center ga-2">
          <div class="hero-url-input-wrap flex-grow-1 d-flex align-center">
            <v-icon size="20" color="#E51919" class="mr-2 flex-shrink-0">mdi-youtube</v-icon>
            <input
              :value="youtubeUrl"
              type="url"
              :placeholder="t('home.urlPlaceholder')"
              class="hero-url-input"
              :disabled="isProcessing || signingIn"
              @input="onUrlInput"
              @keyup.enter="emit('submit-url')"
            />
            <button
              v-if="youtubeUrl && !isProcessing"
              type="button"
              class="hero-url-clear"
              :title="t('common.clear')"
              @click="clearUrl"
            >
              ✕
            </button>
          </div>
          <v-btn
            color="primary"
            variant="flat"
            rounded="lg"
            height="46"
            elevation="2"
            class="hero-submit-btn text-none font-weight-bold px-5 flex-shrink-0"
            :loading="signingIn || isProcessing"
            :disabled="signingIn || isProcessing"
            @click="emit('submit-url')"
          >
            <v-icon start size="18">mdi-microphone</v-icon>
            {{ t('landing.hero.ctaStart') }}
          </v-btn>
        </div>
      </div>

      <div class="hero-reassurance mb-2">
        {{ t('landing.hero.reassurance') }}
      </div>

      <a
        v-if="recentVideos.length > 0"
        href="#explore-videos"
        class="hero-explore-anchor d-inline-flex align-center ga-1 mt-1"
      >
        <span>{{ t('landing.hero.exploreLink') }}</span>
        <v-icon size="15">mdi-arrow-down</v-icon>
      </a>

      <v-alert
        v-if="errorMsg"
        type="error"
        variant="tonal"
        density="compact"
        closable
        class="mt-4 mx-auto text-left"
        style="max-width: 620px;"
        @click:close="emit('clear-error')"
      >
        {{ errorMsg }}
      </v-alert>
    </section>

    <!-- ==================== 2. 4-STEP ACTIVE LEARNING LOOP ==================== -->
    <section class="landing-section">
      <div class="section-header text-center mx-auto mb-7">
        <div class="section-eyebrow">{{ t('landing.steps.eyebrow') }}</div>
        <h2 class="section-title">{{ t('landing.steps.title') }}</h2>
        <p class="section-subtitle">{{ t('landing.steps.subtitle') }}</p>
      </div>

      <v-row dense>
        <v-col
          v-for="(step, idx) in learningSteps"
          :key="idx"
          cols="12"
          sm="6"
          lg="3"
          class="pa-2"
        >
          <v-card class="feature-card h-100 pa-5 rounded-xl" elevation="0">
            <div class="feature-icon-box mb-4" :style="{ background: step.bg, color: step.color }">
              <v-icon size="24" :color="step.color">{{ step.icon }}</v-icon>
            </div>
            <h3 class="feature-card-title mb-2">{{ step.title }}</h3>
            <p class="feature-card-desc mb-0">{{ step.desc }}</p>
          </v-card>
        </v-col>
      </v-row>
    </section>

    <!-- ==================== 3. PASSIVE VS ACTIVE COMPARISON ==================== -->
    <section class="landing-section">
      <div class="section-header text-center mx-auto mb-7">
        <div class="section-eyebrow">{{ t('landing.compare.eyebrow') }}</div>
        <h2 class="section-title">{{ t('landing.compare.title') }}</h2>
      </div>

      <v-row dense align="stretch">
        <v-col cols="12" md="6" class="pa-2">
          <v-card class="compare-card compare-card--passive h-100 pa-5 pa-sm-6 rounded-xl" elevation="0">
            <div class="d-flex align-center ga-2 mb-4">
              <v-icon size="22" color="#64748b">mdi-close-circle-outline</v-icon>
              <h3 class="compare-title compare-title--passive">{{ t('landing.compare.passiveTitle') }}</h3>
            </div>
            <ul class="compare-list">
              <li v-for="(item, i) in passiveItems" :key="i" class="compare-item compare-item--passive">
                <v-icon size="18" color="#94a3b8" class="flex-shrink-0 mt-0">mdi-close-circle-outline</v-icon>
                <span>{{ item }}</span>
              </li>
            </ul>
          </v-card>
        </v-col>

        <v-col cols="12" md="6" class="pa-2">
          <v-card class="compare-card compare-card--active h-100 pa-5 pa-sm-6 rounded-xl" elevation="1">
            <div class="d-flex align-center ga-2 mb-4">
              <v-icon size="22" color="#2196F3">mdi-check-circle</v-icon>
              <h3 class="compare-title compare-title--active">{{ t('landing.compare.activeTitle') }}</h3>
            </div>
            <ul class="compare-list">
              <li v-for="(item, i) in activeItems" :key="i" class="compare-item compare-item--active">
                <v-icon size="18" color="#16a34a" class="flex-shrink-0 mt-0">mdi-check-circle</v-icon>
                <span>{{ item }}</span>
              </li>
            </ul>
          </v-card>
        </v-col>
      </v-row>
    </section>

    <!-- ==================== 4. BENEFICIAL USE CASES ==================== -->
    <section class="landing-section">
      <div class="section-header text-center mx-auto mb-7">
        <div class="section-eyebrow">{{ t('landing.useCases.eyebrow') }}</div>
        <h2 class="section-title">{{ t('landing.useCases.title') }}</h2>
        <p class="section-subtitle">{{ t('landing.useCases.subtitle') }}</p>
      </div>

      <v-row dense>
        <v-col
          v-for="(uc, idx) in useCaseItems"
          :key="idx"
          cols="12"
          sm="6"
          md="4"
          class="pa-2"
        >
          <v-card class="usecase-card h-100 pa-5 rounded-xl" elevation="0">
            <div class="usecase-icon-wrap mb-3">
              <v-icon size="22" color="#2196F3">{{ uc.icon }}</v-icon>
            </div>
            <h3 class="feature-card-title mb-2">{{ uc.title }}</h3>
            <p class="feature-card-desc mb-0">{{ uc.desc }}</p>
          </v-card>
        </v-col>
      </v-row>
    </section>

    <!-- ==================== 5. RECENTLY EXPLORED VIDEOS ==================== -->
    <section v-if="recentVideos.length > 0" id="explore-videos" class="landing-section">
      <div class="d-flex flex-wrap align-end justify-space-between ga-2 mb-4 px-1">
        <div>
          <h2 class="section-title-sm mb-1">{{ t('landing.explore.title') }}</h2>
          <p class="text-body-2 text-grey-darken-2 mb-0">{{ t('landing.explore.subtitle') }}</p>
        </div>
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
            @click="emit('select-video', vid)"
          >
            <div class="recent-thumb-wrapper">
              <img
                :src="vid.thumbnail"
                :alt="vid.title"
                loading="lazy"
                class="recent-thumb-img"
              />
              <span class="recent-ready-pill">
                ⚡ {{ t('landing.explore.readyBadge') }}
              </span>
              <div class="recent-play-overlay">
                <v-icon color="white" size="36">mdi-play-circle</v-icon>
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
    </section>

    <!-- ==================== 6. TRUST PILLARS & FINAL CTA ==================== -->
    <section class="landing-section">
      <div class="section-header text-center mx-auto mb-6">
        <div class="section-eyebrow">{{ t('landing.trust.eyebrow') }}</div>
        <h2 class="section-title">{{ t('landing.trust.title') }}</h2>
      </div>

      <v-row dense class="mb-8">
        <v-col
          v-for="(item, idx) in trustItems"
          :key="idx"
          cols="12"
          sm="6"
          lg="3"
          class="pa-2"
        >
          <v-card class="trust-card h-100 pa-4 rounded-xl" elevation="0">
            <div class="d-flex align-center ga-2 mb-2">
              <v-icon size="20" color="#2196F3">{{ item.icon }}</v-icon>
              <h3 class="trust-title">{{ item.title }}</h3>
            </div>
            <p class="feature-card-desc mb-0">{{ item.desc }}</p>
          </v-card>
        </v-col>
      </v-row>

      <!-- Final CTA Banner -->
      <div class="final-cta-banner text-center pa-6 pa-sm-9">
        <h2 class="final-cta-title mb-2">{{ t('landing.finalCta.title') }}</h2>
        <p class="final-cta-sub mx-auto mb-5">{{ t('landing.finalCta.subtitle') }}</p>
        <v-btn
          color="primary"
          variant="flat"
          rounded="pill"
          size="large"
          elevation="2"
          class="text-white text-none font-weight-bold px-7"
          style="background-color: #2196F3 !important;"
          :loading="signingIn"
          :disabled="signingIn"
          @click="emit('sign-in')"
        >
          <v-icon start size="18">mdi-microphone</v-icon>
          {{ t('landing.finalCta.button') }}
        </v-btn>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useThemeMode } from '../../composables/useThemeMode.js'

const props = defineProps({
  youtubeUrl: {
    type: String,
    default: '',
  },
  errorMsg: {
    type: String,
    default: '',
  },
  recentVideos: {
    type: Array,
    default: () => [],
  },
  signingIn: {
    type: Boolean,
    default: false,
  },
  isProcessing: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:youtubeUrl', 'clear-error', 'submit-url', 'select-video', 'sign-in'])

const { t, tm, locale } = useI18n()
const { isDark } = useThemeMode()

const onUrlInput = (e) => {
  emit('update:youtubeUrl', e.target?.value || '')
}

const clearUrl = () => {
  emit('update:youtubeUrl', '')
  emit('clear-error')
}

const learningSteps = computed(() => [
  {
    icon: 'mdi-eye-outline',
    color: isDark.value ? '#60a5fa' : '#2196F3',
    bg: isDark.value ? 'rgba(33, 150, 243, 0.16)' : '#eff6ff',
    title: t('landing.steps.s1Title'),
    desc: t('landing.steps.s1Desc'),
  },
  {
    icon: 'mdi-microphone-outline',
    color: isDark.value ? '#38bdf8' : '#0284c7',
    bg: isDark.value ? 'rgba(56, 189, 248, 0.16)' : '#e0f2fe',
    title: t('landing.steps.s2Title'),
    desc: t('landing.steps.s2Desc'),
  },
  {
    icon: 'mdi-target',
    color: isDark.value ? '#fbbf24' : '#d97706',
    bg: isDark.value ? 'rgba(245, 158, 11, 0.16)' : '#fef3c7',
    title: t('landing.steps.s3Title'),
    desc: t('landing.steps.s3Desc'),
  },
  {
    icon: 'mdi-brain',
    color: isDark.value ? '#2dd4bf' : '#0f766e',
    bg: isDark.value ? 'rgba(20, 184, 166, 0.16)' : '#f0fdfa',
    title: t('landing.steps.s4Title'),
    desc: t('landing.steps.s4Desc'),
  },
])

const passiveItems = computed(() => {
  const list = tm('landing.compare.passiveItems')
  return Array.isArray(list) ? list : []
})

const activeItems = computed(() => {
  const list = tm('landing.compare.activeItems')
  return Array.isArray(list) ? list : []
})

const useCaseItems = computed(() => {
  const list = tm('landing.useCases.items')
  return Array.isArray(list) ? list : []
})

const trustItems = computed(() => {
  const list = tm('landing.trust.items')
  return Array.isArray(list) ? list : []
})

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
</script>

<style scoped>
.public-landing {
  max-width: 1180px;
  margin: 0 auto;
  padding-bottom: 24px;
}

.landing-section {
  width: 100%;
  margin-bottom: 52px;
}

.hero-section {
  margin-top: 16px;
  margin-bottom: 52px;
}

.hero-headline {
  max-width: 820px;
  font-size: clamp(1.95rem, 5vw, 3.45rem);
  line-height: 1.12;
  font-weight: 850;
  letter-spacing: -0.03em;
  color: var(--tk-text-primary);
}

.hero-tagline {
  max-width: 720px;
  font-size: clamp(1.15rem, 2.4vw, 1.55rem);
  line-height: 1.35;
  font-weight: 700;
  letter-spacing: -0.015em;
  color: var(--tk-text-primary);
}

.hero-headline-accent {
  color: #1976d2;
}

:global(html.dark) .hero-headline-accent {
  color: #60a5fa;
}

.hero-subtitle {
  max-width: 680px;
  font-size: clamp(0.98rem, 1.8vw, 1.15rem);
  line-height: 1.6;
  color: var(--tk-text-secondary);
}

.hero-cta-box {
  max-width: 680px;
}

.hero-url-bar {
  background: var(--tk-bg-surface-soft);
  border: 1.5px solid var(--tk-border-strong);
  border-radius: 16px;
  padding: 6px;
  box-shadow: var(--tk-shadow-lg);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.hero-url-bar:focus-within {
  border-color: #2196F3;
  box-shadow: 0 10px 30px rgba(33, 150, 243, 0.16);
}

.hero-url-input-wrap {
  padding: 0 10px;
  min-height: 42px;
  min-width: 0;
}

.hero-url-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 0.95rem;
  color: var(--tk-text-primary);
  min-width: 0;
}

.hero-url-input::placeholder {
  color: var(--tk-text-placeholder);
}

.hero-url-clear {
  border: none;
  background: transparent;
  color: var(--tk-text-subtle);
  font-size: 14px;
  cursor: pointer;
  padding: 4px 6px;
  border-radius: 50%;
}

.hero-url-clear:hover {
  color: var(--tk-text-primary);
  background: var(--tk-bg-muted);
}

.hero-submit-btn {
  background-color: #2196F3 !important;
  color: #ffffff !important;
}

.hero-reassurance {
  font-size: 0.82rem;
  color: var(--tk-text-muted);
  font-weight: 500;
}

.hero-explore-anchor {
  font-size: 0.84rem;
  font-weight: 600;
  color: #1976d2;
  text-decoration: none;
}

:global(html.dark) .hero-explore-anchor {
  color: #60a5fa;
}

.hero-explore-anchor:hover {
  text-decoration: underline;
}

/* Section Headers & Cards */
.section-header {
  max-width: 680px;
}

.section-eyebrow {
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #1976d2;
  margin-bottom: 6px;
}

:global(html.dark) .section-eyebrow {
  color: #60a5fa;
}

.section-title {
  font-size: clamp(1.4rem, 3vw, 2rem);
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--tk-text-primary);
  margin-bottom: 8px;
}

.section-title-sm {
  font-size: clamp(1.2rem, 2.4vw, 1.55rem);
  font-weight: 800;
  color: var(--tk-text-primary);
}

.section-subtitle {
  font-size: 0.96rem;
  line-height: 1.55;
  color: var(--tk-text-muted);
  margin-bottom: 0;
}

.feature-card,
.usecase-card,
.trust-card {
  background: var(--tk-bg-surface-soft);
  border: 1px solid var(--tk-border);
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}

.feature-card:hover,
.usecase-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--tk-shadow-lg);
  border-color: var(--tk-border-accent);
}

.feature-icon-box {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.usecase-icon-wrap {
  width: 42px;
  height: 42px;
  border-radius: 11px;
  background: var(--tk-bg-accent-soft);
  display: flex;
  align-items: center;
  justify-content: center;
}

.feature-card-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--tk-text-primary);
  line-height: 1.3;
}

.feature-card-desc {
  font-size: 0.88rem;
  line-height: 1.55;
  color: var(--tk-text-muted);
}

.trust-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--tk-text-primary);
  line-height: 1.3;
}

/* Comparison Cards */
.compare-card--passive {
  background: var(--tk-bg-surface-soft);
  border: 1px solid var(--tk-border-strong);
}

.compare-card--active {
  background: var(--tk-bg-surface);
  border: 2px solid #2196F3;
  box-shadow: 0 12px 30px rgba(33, 150, 243, 0.12) !important;
}

.compare-title {
  font-size: 1.05rem;
  font-weight: 800;
  margin: 0;
}

.compare-title--passive { color: var(--tk-text-muted); }
.compare-title--active { color: var(--tk-text-primary); }

.compare-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.compare-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.9rem;
  line-height: 1.5;
}

.compare-item--passive { color: var(--tk-text-subtle); }
.compare-item--active { color: var(--tk-text-secondary); font-weight: 500; }

/* Recent Video Grid */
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

.recent-ready-pill {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 2;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.82);
  color: #ffffff;
  font-size: 0.68rem;
  font-weight: 700;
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

/* Final CTA Banner */
.final-cta-banner {
  background: var(--tk-cta-gradient);
  border: 1.5px solid var(--tk-border-accent);
  border-radius: 24px;
  box-shadow: 0 12px 32px rgba(33, 150, 243, 0.1);
}

.final-cta-title {
  font-size: clamp(1.3rem, 2.8vw, 1.85rem);
  font-weight: 800;
  color: var(--tk-text-primary);
}

.final-cta-sub {
  max-width: 560px;
  font-size: 0.96rem;
  color: var(--tk-text-muted);
}
</style>
