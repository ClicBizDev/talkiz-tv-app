import { ref } from 'vue'
import en from '../locales/en.js'
import fr from '../locales/fr.js'

const messages = {
  en,
  fr,
}

const AUTO_DETECT_BROWSER_LOCALE = true

const detectBrowserLocale = () => {
  if (!AUTO_DETECT_BROWSER_LOCALE || typeof navigator === 'undefined') return 'en'
  const raw = ((navigator.languages && navigator.languages[0]) || navigator.language || navigator.userLanguage || 'en')
    .split('-')[0]
    .toLowerCase()
  return raw === 'fr' ? 'fr' : 'en'
}

const currentLocale = ref('en')
let initialized = false

const syncDocumentLang = (lang) => {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = lang
  }
}

export function useI18n() {
  if (!initialized && typeof window !== 'undefined') {
    initialized = true
    const saved = localStorage.getItem('talkiz_video_locale')
    if (saved && messages[saved]) {
      currentLocale.value = saved
    } else {
      currentLocale.value = detectBrowserLocale()
    }
    syncDocumentLang(currentLocale.value)
  }

  const setLocale = (lang) => {
    if (messages[lang]) {
      currentLocale.value = lang
      syncDocumentLang(lang)
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('talkiz_video_locale', lang)
      }
    }
  }

  const t = (key, params = {}) => {
    const dict = messages[currentLocale.value] || messages.en
    let value = key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict)

    if (value === undefined) {
      value = key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), messages.en)
    }

    if (typeof value !== 'string') return key

    return value.replace(/\{\{(\w+)\}\}/g, (_, k) => (params[k] !== undefined ? String(params[k]) : ''))
  }

  const tm = (key) => {
    const dict = messages[currentLocale.value] || messages.en
    let value = key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict)
    if (value === undefined) {
      value = key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), messages.en)
    }
    return value
  }

  return {
    t,
    tm,
    locale: currentLocale,
    setLocale,
    availableLocales: Object.keys(messages),
  }
}
