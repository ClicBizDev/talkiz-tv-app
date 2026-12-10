import { defineNuxtConfig } from 'nuxt/config'

const normalizeTalkizTvUrl = (url, fallback) => {
    const val = (url || fallback || '').trim()
    return val.replace(/https?:\/\/(www\.)?talkiz\.yt\b/i, 'https://talkiz.tv')
}

export default defineNuxtConfig({
    compatibilityDate: '2024-04-03',
    future: {
        compatibilityVersion: 4,
    },
    ssr: false,
    spaLoadingTemplate: 'spa-loading-template.html',

    app: {
        head: {
            htmlAttrs: { lang: 'en' },
            title: 'Talkiz.TV — Learn by Talking with Any YouTube Video',
            meta: [
                { charset: 'utf-8' },
                { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1' },
                { name: 'description', content: 'Turn any public YouTube lecture, talk, or documentary into an interactive voice tutor: ask questions out loud, jump to key timestamps, take oral quizzes, and cast to TV Mode.' },
                { name: 'theme-color', content: '#DCEBFE' },
                // Open Graph (LinkedIn, Facebook, WhatsApp, Slack, Discord)
                { property: 'og:type', content: 'website' },
                { property: 'og:site_name', content: 'Talkiz.TV' },
                { property: 'og:url', content: 'https://talkiz.tv' },
                { property: 'og:title', content: 'Talkiz.TV — Learn by Talking with Any YouTube Video' },
                { property: 'og:description', content: 'Paste any public YouTube link, ask questions out loud, jump to exact moments, and master every topic with 5-question oral quizzes & the Feynman Challenge. Free to start.' },
                { property: 'og:image', content: 'https://talkiz.tv/og-talkiz-tv.png' },
                { property: 'og:image:width', content: '1200' },
                { property: 'og:image:height', content: '630' },
                { property: 'og:image:alt', content: 'Talkiz.TV — Active learning by voice with any YouTube video' },
                // Twitter / X Card
                { name: 'twitter:card', content: 'summary_large_image' },
                { name: 'twitter:title', content: 'Talkiz.TV — Learn by Talking with Any YouTube Video' },
                { name: 'twitter:description', content: 'Turn any YouTube video into an interactive voice tutor with timestamp jumps, 5-question oral quizzes, and TV Mode.' },
                { name: 'twitter:image', content: 'https://talkiz.tv/og-talkiz-tv.png' },
            ],
            link: [
                { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg?v=6' },
                { rel: 'apple-touch-icon', href: '/logo-talkiz-tv-square.png' },
                { rel: 'canonical', href: 'https://talkiz.tv' },
            ],
            script: [
                {
                    innerHTML: `(function(){try{var m=localStorage.getItem('talkiz_theme_mode');var d=m==='dark'||(m==='system'&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');document.documentElement.setAttribute('data-theme','dark');var tc=document.querySelector('meta[name="theme-color"]');if(tc)tc.setAttribute('content','#0b1120');}else{document.documentElement.setAttribute('data-theme','light');}}catch(e){}})();`,
                    tagPosition: 'head',
                },
            ],
        }
    },

    modules: [
        '@pinia/nuxt',
        '@nuxtjs/supabase',
    ],

    supabase: {
        redirect: false,
        types: false,
        useSsrCookies: false,
    },

    build: {
        transpile: ['vuetify'],
    },

    css: [
        '~/assets/css/main.css',
        'vuetify/styles',
        '@mdi/font/css/materialdesignicons.css',
    ],

    runtimeConfig: {
        public: {
            API_URL: normalizeTalkizTvUrl(process.env.NUXT_PUBLIC_API_URL, 'http://localhost:3091/api'),
            SHARE_BASE_URL: normalizeTalkizTvUrl(process.env.NUXT_PUBLIC_SHARE_BASE_URL, 'https://talkiz.tv'),
            GOOGLE_CLIENT_ID: process.env.NUXT_PUBLIC_GOOGLE_CLIENT_ID || '988269406868-6badi1h6s7la5k8bje0mtkefkvs8peu6.apps.googleusercontent.com',
            STRIPE_LINK_STANDARD: process.env.NUXT_PUBLIC_STRIPE_LINK_STANDARD || '',
            STRIPE_LINK_PACK_5H: process.env.NUXT_PUBLIC_STRIPE_LINK_PACK_5H || process.env.NUXT_PUBLIC_STRIPE_LINK_STARTER || '',
            STRIPE_LINK_PACK_10H: process.env.NUXT_PUBLIC_STRIPE_LINK_PACK_10H || process.env.NUXT_PUBLIC_STRIPE_LINK_PRO || '',
            GTAG_ID: process.env.NUXT_PUBLIC_GTAG_ID || 'G-4GHX1T5V5P',
        }
    },

    devServer: {
        host: '0.0.0.0',
        port: 3006
    },

    devtools: { enabled: false },
})
