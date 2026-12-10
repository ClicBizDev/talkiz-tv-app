import axios from 'axios'

let cachedApiUrl = ''

const normalizeApiHost = (url) => String(url || '').replace(/https?:\/\/(www\.)?talkiz\.yt\b/i, 'https://talkiz.tv')

    export const getHost = () => {
        if (cachedApiUrl) return cachedApiUrl
        let rawUrl = ''
        try {
            const config = useRuntimeConfig()
            rawUrl = config.public.API_URL
        } catch {
            if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
                rawUrl = 'http://localhost:3092/api'
            } else {
                rawUrl = 'https://talkiz.tv/api'
            }
        }
        cachedApiUrl = normalizeApiHost(rawUrl)
        return cachedApiUrl
    }

    let currentAccessToken = ''
    let isHandlingAuthRedirect = false

    export function setAccessToken(token) {
        currentAccessToken = token || ''
    }

    export function getAccessToken() {
        return currentAccessToken
    }

    export function apiClient() {
        const instance = axios.create({
            baseURL: getHost(),
        })

        instance.interceptors.request.use(async (config) => {
            if (!currentAccessToken && typeof window !== 'undefined') {
                try {
                    const supabase = useSupabaseClient()
                    const { data } = await supabase.auth.getSession()
                    if (data?.session?.access_token) {
                        currentAccessToken = data.session.access_token
                    }
                } catch {
                    // Public context (e.g. shared video page) without Supabase session
                }
            }
            if (currentAccessToken) {
                config.headers.Authorization = `Bearer ${currentAccessToken}`
            }
            return config
        })

        instance.interceptors.response.use(
            (response) => response,
            async (error) => {
                const status = error.response?.status
                const reqUrl = error.config?.url || ''
                const isPublicEndpoint = reqUrl.includes('/project/recent-youtube') || reqUrl.includes('/project/public')

                // Only HTTP 401 indicates an invalid/expired token (403 is an authorization/project-ownership error)
                if (!isPublicEndpoint && status === 401 && typeof window !== 'undefined') {
                    try {
                        const supabase = useSupabaseClient()
                        const { data: userData, error: userErr } = await supabase.auth.getUser()

                        // If Supabase confirms the user session IS valid, do NOT sign out or redirect to /login!
                        // Otherwise login.vue will see a valid Supabase session and bounce back to / in an infinite loop.
                        // This happens when NUXT_PUBLIC_API_URL points to a backend connected to a different Supabase project.
                        if (!userErr && userData?.user) {
                            console.error(
                                `[API] 401 sur ${reqUrl} alors que la session Supabase est valide (${userData.user.email}). ` +
                                `Vérifiez que NUXT_PUBLIC_API_URL (${getHost()}) pointe vers une instance talkiz-api connectée au même projet Supabase !`
                            )
                            if (error.response?.data && typeof error.response.data === 'object') {
                                error.response.data.message =
                                    'Configuration API : le serveur backend ne reconnaît pas cette session Supabase (vérifiez NUXT_PUBLIC_API_URL et le .env du backend).'
                            }
                            return Promise.reject(error)
                        }

                        // Genuine expired/revoked Supabase session -> sign out completely (including cookies) and redirect once
                        if (!isHandlingAuthRedirect) {
                            isHandlingAuthRedirect = true
                            console.warn(`[API] Session Supabase expirée (401 sur ${reqUrl}), déconnexion...`)
                            setAccessToken('')
                            await supabase.auth.signOut().catch(() => { })
                            if (window.location.pathname !== '/login') {
                                window.location.href = '/login?expired=1'
                            } else {
                                isHandlingAuthRedirect = false
                            }
                        }
                    } catch {
                        setAccessToken('')
                    }
                }
                return Promise.reject(error)
            }
        )

        return instance
    }

    export default { apiClient, setAccessToken, getAccessToken, getHost }
