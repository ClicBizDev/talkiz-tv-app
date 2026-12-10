import { defineStore } from 'pinia'
import videoService from '../app/services/video.service.js'
import { setAccessToken } from '../app/services/api.js'
import { useQuizMastery } from '../app/composables/useQuizMastery.js'
import {
    DEFAULT_GEMINI_VOICE,
    DEFAULT_QUIZ_QUESTIONS,
    MIN_QUIZ_QUESTIONS,
    MAX_QUIZ_QUESTIONS,
    FREE_MAX_VIDEOS,
    normalizeGeminiVoice,
} from '../app/constants/geminiVoices.js'

const getLocalSettingsKey = (clientUid) => `talkiz_user_settings_${clientUid || 'anon'}`

export const useAuthStore = defineStore('auth', {
    state: () => ({
        clientUid: '',
        clientEmail: '',
        fullName: '',
        avatarUrl: '',
        provider: '',
        clientActive: true,
        creditBudget: null, // 1 crédit = 1 minute
        planName: 'Gratuit / Essai',
        voicePreference: DEFAULT_GEMINI_VOICE,
        quizQuestionCount: DEFAULT_QUIZ_QUESTIONS,
        clientPlan: 0,
        maxVideosLimit: FREE_MAX_VIDEOS,
        savingSettings: false,
        isRefreshingCredits: false,
        profileReady: false,
        isVoiceSessionActive: false,
        billingDialogOpen: false,
    }),

    getters: {
        isAuthenticated: (state) => !!state.clientUid && state.clientUid !== 'undefined',
        hasCredits: (state) => state.creditBudget === null || Number(state.creditBudget) > 0,
        formattedCredits: (state) => {
            if (state.creditBudget === null || state.creditBudget === undefined) return '—'
            const val = Number(state.creditBudget)
            return Number.isInteger(val) ? String(val) : val.toFixed(1)
        },
        initials: (state) => {
            const source = state.fullName || state.clientEmail || 'U'
            return source.trim().charAt(0).toUpperCase()
        },
        isPaidPlan: (state) => Number(state.clientPlan) >= 1,
        maxVideos: (state) => {
            if (Number(state.clientPlan) >= 1) return null
            const lim = Number(state.maxVideosLimit)
            return Number.isFinite(lim) && lim > 0 ? lim : FREE_MAX_VIDEOS
        },
    },

    actions: {
        async hydrateFromSession(supabase, session) {
                if (!session) {
                    this.clearUser()
                    return false
                }

                if (session.access_token) {
                    setAccessToken(session.access_token)
                }

                let user = session.user || null
                let resolvedUid = user?.id || user?.sub || ''

                if (!resolvedUid || !user?.email) {
                    try {
                        const { data: userData } = await supabase.auth.getUser()
                        if (userData?.user) {
                            user = userData.user
                            resolvedUid = user.id || user.sub || ''
                        }
                    } catch (err) {
                        console.warn('[AuthStore] getUser fallback warning:', err?.message || err)
                    }
                }

                if (!resolvedUid) {
                    this.clearUser()
                    return false
                }

                this.clientUid = resolvedUid
                this.clientEmail = user?.email || ''
                this.fullName =
                    user?.user_metadata?.full_name ||
                    user?.user_metadata?.name ||
                    this.clientEmail.split('@')[0] ||
                    ''
                this.avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture || ''
                this.provider = user?.app_metadata?.provider || 'email'

                // Ensure profile exists in public.clients (idempotent)
                if (!this.profileReady && this.clientUid && this.clientEmail) {
                    try {
                        await videoService.createProfile({
                            client_uid: this.clientUid,
                            email: this.clientEmail,
                        })
                        this.profileReady = true
                    } catch (err) {
                        console.warn('[AuthStore] createProfile warning:', err?.message || err)
                    }
                }

                await this.refreshCredits(supabase)
                await this.loadUserSettings()
                return true
            },

        async refreshCredits(supabase, { silent = false } = {}) {
                if (!this.clientUid) return
                if (!silent) this.isRefreshingCredits = true
                try {
                    const { data, error } = await supabase
                        .from('clients')
                        .select('client_credit_budget, client_active, client_email, client_plan, client_yt_videos_max')
                        .eq('client_uid', this.clientUid)
                        .single()

                    if (!error && data) {
                        this.creditBudget = data.client_credit_budget ?? 0
                        this.clientActive = data.client_active ?? true
                        if (data.client_email) this.clientEmail = data.client_email
                        this.clientPlan = Number(data.client_plan || 0)
                        const rawMax = Number(data.client_yt_videos_max)
                        this.maxVideosLimit = Number.isFinite(rawMax) && rawMax > 0 ? rawMax : FREE_MAX_VIDEOS
                        this.planName = this.clientPlan >= 1 ? 'Pro' : 'Gratuit / Essai'
                    }
                } catch (err) {
                    console.error('[AuthStore] Failed to fetch credits:', err)
                } finally {
                    if (!silent) this.isRefreshingCredits = false
                }
            },

            async loadUserSettings() {
                if (!this.clientUid) return
                try {
                    const res = await videoService.getUserSettings()
                    if (res) {
                        this.clientPlan = Number(res.plan || 0)
                        this.maxVideosLimit = res.maxVideos ?? FREE_MAX_VIDEOS
                        this.planName = this.clientPlan >= 1 ? 'Pro' : 'Gratuit / Essai'
                        if (res.persisted === false && typeof localStorage !== 'undefined') {
                            try {
                                const raw = localStorage.getItem(getLocalSettingsKey(this.clientUid))
                                const local = raw ? JSON.parse(raw) : null
                                this.voicePreference = local?.voice ? normalizeGeminiVoice(local.voice) : DEFAULT_GEMINI_VOICE
                                if (local?.quizQuestions) {
                                    this.quizQuestionCount = Math.min(MAX_QUIZ_QUESTIONS, Math.max(MIN_QUIZ_QUESTIONS, Math.round(Number(local.quizQuestions) || DEFAULT_QUIZ_QUESTIONS)))
                                }
                                return
                            } catch {
                                // Ignore malformed local fallback
                            }
                        }
                        this.voicePreference = normalizeGeminiVoice(res.voice)
                        if (res.quizQuestions !== undefined) {
                            this.quizQuestionCount = Math.min(MAX_QUIZ_QUESTIONS, Math.max(MIN_QUIZ_QUESTIONS, Math.round(Number(res.quizQuestions) || DEFAULT_QUIZ_QUESTIONS)))
                        }
                    }
                } catch (err) {
                    console.warn('[AuthStore] loadUserSettings warning:', err?.message || err)
                }
            },

            async saveUserSettings({ voice, quizQuestions }) {
                const nextVoice = normalizeGeminiVoice(voice !== undefined ? voice : this.voicePreference)
                const nextQuizCount = quizQuestions !== undefined
                    ? Math.min(MAX_QUIZ_QUESTIONS, Math.max(MIN_QUIZ_QUESTIONS, Math.round(Number(quizQuestions) || DEFAULT_QUIZ_QUESTIONS)))
                    : this.quizQuestionCount

                this.voicePreference = nextVoice
                this.quizQuestionCount = nextQuizCount

                if (!this.clientUid) return true

                this.savingSettings = true
                try {
                    const res = await videoService.updateUserSettings({
                        voice: nextVoice,
                        quizQuestions: nextQuizCount,
                    })
                    if (res?.persisted === false && typeof localStorage !== 'undefined') {
                        localStorage.setItem(
                            getLocalSettingsKey(this.clientUid),
                            JSON.stringify({ voice: nextVoice, quizQuestions: nextQuizCount })
                        )
                    }
                    return true
                } catch (err) {
                    console.error('[AuthStore] Failed to save user settings:', err)
                    throw err
                } finally {
                    this.savingSettings = false
                }
            },

            clearUser() {
                this.clientUid = ''
                this.clientEmail = ''
                this.fullName = ''
                this.avatarUrl = ''
                this.provider = ''
                this.clientActive = true
                this.creditBudget = null
                this.planName = 'Gratuit / Essai'
                this.voicePreference = DEFAULT_GEMINI_VOICE
                this.quizQuestionCount = DEFAULT_QUIZ_QUESTIONS
                this.clientPlan = 0
                this.maxVideosLimit = FREE_MAX_VIDEOS
                this.savingSettings = false
                this.profileReady = false
                this.isVoiceSessionActive = false
                this.billingDialogOpen = false
                useQuizMastery().clearAllMastery()
                setAccessToken('')
            },

            setVoiceSessionActive(active) {
                this.isVoiceSessionActive = !!active
            },

            openBillingDialog() {
                this.billingDialogOpen = true
            },

            closeBillingDialog() {
                this.billingDialogOpen = false
            },
        },
    })
