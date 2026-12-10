// plugins/vuetify.js
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { aliases, mdi } from 'vuetify/iconsets/mdi'

const resolveInitialTheme = () => {
    if (typeof window === 'undefined') return 'light'
    try {
        const stored = localStorage.getItem('talkiz_theme_mode')
        if (stored === 'dark' || stored === 'light') return stored
        if (stored === 'system') {
            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
        }
    } catch {}
    return 'light'
}

export default defineNuxtPlugin(nuxtApp => {
    const initialTheme = resolveInitialTheme()

    if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.classList.toggle('dark', initialTheme === 'dark')
        document.documentElement.setAttribute('data-theme', initialTheme)
    }

    const vuetify = createVuetify({
        components,
        directives,
        icons: {
            defaultSet: 'mdi',
            aliases,
            sets: {
                mdi,
            },
        },
        theme: {
            defaultTheme: initialTheme,
            themes: {
                light: {
                    dark: false,
                    colors: {
                        background: '#DCEBFE',
                        surface: '#ffffff',
                        primary: '#2196F3',
                        secondary: '#1976D2',
                        error: '#dc2626',
                        warning: '#f59e0b',
                        success: '#16a34a',
                        info: '#2196F3',
                    },
                },
                dark: {
                    dark: true,
                    colors: {
                        background: '#0b1120',
                        'on-background': '#f1f5f9',
                        surface: '#131c2e',
                        'on-surface': '#f1f5f9',
                        'surface-variant': '#1e293b',
                        'on-surface-variant': '#f1f5f9',
                        primary: '#2196F3',
                        secondary: '#38bdf8',
                        error: '#f87171',
                        warning: '#fbbf24',
                        success: '#34d399',
                        info: '#60a5fa',
                    },
                },
            },
        },
    })

    nuxtApp.vueApp.use(vuetify)
})
