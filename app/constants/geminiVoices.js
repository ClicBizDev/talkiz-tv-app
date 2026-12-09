export const DEFAULT_GEMINI_VOICE = 'Aoede'
export const DEFAULT_QUIZ_QUESTIONS = 5
export const MIN_QUIZ_QUESTIONS = 3
export const MAX_QUIZ_QUESTIONS = 10
export const FREE_MAX_VIDEOS = 5

/**
 * Official 30 Gemini Live prebuilt voices with French & English style labels.
 */
export const GEMINI_VOICES_CATALOG = [
  { id: 'Aoede', fr: 'Naturelle, légère', en: 'Breezy' },
  { id: 'Zephyr', fr: 'Lumineuse', en: 'Bright' },
  { id: 'Puck', fr: 'Enjouée', en: 'Upbeat' },
  { id: 'Charon', fr: 'Posée, informative', en: 'Informative' },
  { id: 'Kore', fr: 'Ferme, claire', en: 'Firm' },
  { id: 'Fenrir', fr: 'Dynamique', en: 'Excitable' },
  { id: 'Leda', fr: 'Jeune', en: 'Youthful' },
  { id: 'Orus', fr: 'Ferme', en: 'Firm' },
  { id: 'Callirrhoe', fr: 'Détendue', en: 'Easy-going' },
  { id: 'Autonoe', fr: 'Lumineuse', en: 'Bright' },
  { id: 'Enceladus', fr: 'Douce, soufflée', en: 'Breathy' },
  { id: 'Iapetus', fr: 'Claire', en: 'Clear' },
  { id: 'Umbriel', fr: 'Détendue', en: 'Easy-going' },
  { id: 'Algieba', fr: 'Fluide', en: 'Smooth' },
  { id: 'Despina', fr: 'Fluide', en: 'Smooth' },
  { id: 'Erinome', fr: 'Claire', en: 'Clear' },
  { id: 'Algenib', fr: 'Grave, rauque', en: 'Gravelly' },
  { id: 'Rasalgethi', fr: 'Informative', en: 'Informative' },
  { id: 'Laomedeia', fr: 'Enjouée', en: 'Upbeat' },
  { id: 'Achernar', fr: 'Douce', en: 'Soft' },
  { id: 'Alnilam', fr: 'Ferme', en: 'Firm' },
  { id: 'Schedar', fr: 'Équilibrée', en: 'Even' },
  { id: 'Gacrux', fr: 'Mature', en: 'Mature' },
  { id: 'Pulcherrima', fr: 'Directe', en: 'Forward' },
  { id: 'Achird', fr: 'Amicale', en: 'Friendly' },
  { id: 'Zubenelgenubi', fr: 'Décontractée', en: 'Casual' },
  { id: 'Vindemiatrix', fr: 'Tendresse, douce', en: 'Gentle' },
  { id: 'Sadachbia', fr: 'Vive', en: 'Lively' },
  { id: 'Sadaltager', fr: 'Pédagogue', en: 'Knowledgeable' },
  { id: 'Sulafat', fr: 'Chaleureuse', en: 'Warm' },
]

export const GEMINI_VOICE_IDS = GEMINI_VOICES_CATALOG.map((v) => v.id)
