import { nextTick } from 'vue'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const gtagId = String(config.public?.GTAG_ID || '').trim()
  if (!gtagId) return

  const host = window.location.hostname.toLowerCase()
  if (host === 'localhost' || host === '127.0.0.1') return

  window.dataLayer = window.dataLayer || []
  function gtag() {
    window.dataLayer.push(arguments)
  }
  window.gtag = window.gtag || gtag

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gtagId)}`
  document.head.appendChild(script)

  window.gtag('js', new Date())
  window.gtag('config', gtagId, { send_page_view: false })

  const router = useRouter()
  const trackPage = (to) => {
    nextTick(() => {
      window.gtag('event', 'page_view', {
        page_path: to.fullPath,
        page_location: window.location.href,
        page_title: document.title,
      })
    })
  }

  trackPage(router.currentRoute.value)
  router.afterEach((to, from) => {
    if (to.fullPath !== from.fullPath) {
      trackPage(to)
    }
  })
})
