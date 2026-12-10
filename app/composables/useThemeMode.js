import { ref, computed } from 'vue'

const THEME_STORAGE_KEY = 'talkiz_theme_mode'

const themeMode = ref('light')
const systemPrefersDark = ref(false)
let initialized = false
let mediaListenerAttached = false

const readStoredTheme = () => {
  if (typeof localStorage === 'undefined') return 'light'
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved
    }
  } catch {}
  return 'light'
}

const applyDomTheme = (effective) => {
  if (typeof document === 'undefined' || !document.documentElement) return
  const dark = effective === 'dark'
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.setAttribute('data-theme', effective)
  const metaThemeColor = document.querySelector('meta[name="theme-color"]')
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', dark ? '#0b1120' : '#DCEBFE')
  }
}

export function useThemeMode() {
  if (!initialized && typeof window !== 'undefined') {
    initialized = true
    const mql = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null
    systemPrefersDark.value = Boolean(mql?.matches)
    themeMode.value = readStoredTheme()

    if (mql && !mediaListenerAttached) {
      mediaListenerAttached = true
      const onChange = (evt) => {
        systemPrefersDark.value = Boolean(evt.matches)
        const nextEffective = themeMode.value === 'system'
          ? (systemPrefersDark.value ? 'dark' : 'light')
          : themeMode.value
        applyDomTheme(nextEffective)
      }
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', onChange)
      } else if (typeof mql.addListener === 'function') {
        mql.addListener(onChange)
      }
    }

    const initialEffective = themeMode.value === 'system'
      ? (systemPrefersDark.value ? 'dark' : 'light')
      : themeMode.value
    applyDomTheme(initialEffective)
  }

  const effectiveTheme = computed(() => {
    if (themeMode.value === 'system') {
      return systemPrefersDark.value ? 'dark' : 'light'
    }
    return themeMode.value === 'dark' ? 'dark' : 'light'
  })

  const isDark = computed(() => effectiveTheme.value === 'dark')

  const setThemeMode = (nextMode) => {
    const valid = (nextMode === 'dark' || nextMode === 'system') ? nextMode : 'light'
    themeMode.value = valid
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, valid)
      } catch {}
    }
    applyDomTheme(effectiveTheme.value)
  }

  const toggleDarkMode = () => {
    setThemeMode(isDark.value ? 'light' : 'dark')
  }

  return {
    themeMode,
    effectiveTheme,
    isDark,
    setThemeMode,
    toggleDarkMode,
  }
}
