export const MALE_GEMINI_VOICE = 'Zubenelgenubi'
export const FEMALE_GEMINI_VOICE = 'Laomedeia'
export const DEFAULT_GEMINI_VOICE = MALE_GEMINI_VOICE
export const DEFAULT_QUIZ_QUESTIONS = 5
export const MIN_QUIZ_QUESTIONS = 3
export const MAX_QUIZ_QUESTIONS = 10
export const FREE_MAX_VIDEOS = 5

/**
 * Binary voice catalog: Homme (Zubenelgenubi, default) & Femme (Laomedeia).
 */
export const GEMINI_VOICES_CATALOG = [
  { id: MALE_GEMINI_VOICE, gender: 'male', fr: 'Homme', en: 'Male' },
  { id: FEMALE_GEMINI_VOICE, gender: 'female', fr: 'Femme', en: 'Female' },
]

export const GEMINI_VOICE_IDS = GEMINI_VOICES_CATALOG.map((v) => v.id)

export const normalizeGeminiVoice = (rawVoice) => {
  const key = typeof rawVoice === 'string' ? rawVoice.trim().toLowerCase() : ''
  if (key === 'laomedeia' || key === 'female' || key === 'femme') {
    return FEMALE_GEMINI_VOICE
  }
  return MALE_GEMINI_VOICE
}
