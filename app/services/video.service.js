import { apiClient } from './api.js'

/**
 * Extract YouTube video ID from any standard YouTube URL
 */
export function extractYoutubeId(rawUrl = '') {
    if (!rawUrl) return ''
    const m = String(rawUrl).match(
        /(?:youtube\.com\/(?:watch\?.*?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
    )
    return m ? m[1] : ''
}

/**
 * Validate a YouTube URL
 */
export function isValidYoutubeUrl(rawUrl = '') {
    const trimmed = String(rawUrl).trim()
    return /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i.test(trimmed)
}

/**
 * Ensure client profile exists in public.clients (idempotent)
 */
async function createProfile({ client_uid, email }) {
    const { data } = await apiClient().post('/user/create', { client_uid, email })
    return data
}

/**
 * List all projects for a client, then filter to YouTube video projects only
 */
async function listVideos(clientUid) {
    if (!clientUid || clientUid === 'undefined') return []
    const { data } = await apiClient().get('/project/list/', {
        params: { client_uid: clientUid, source: 'youtube' },
    })
    const rawList = data?.results?.result || data?.results?.data || data?.results || []
    if (!Array.isArray(rawList)) return []
    return rawList
}

/**
 * Fetch the 10 most recent public YouTube videos analyzed on Talkiz.tv (public landing page)
 */
async function getRecentVideos(limit = 10) {
    try {
        const { data } = await apiClient().get('/project/recent-youtube', {
            params: { limit },
        })
        const list = data?.results?.result || data?.results || []
        return Array.isArray(list) ? list : []
    } catch (err) {
        console.warn('[video.service] getRecentVideos warning:', err?.message || err)
        return []
    }
}

/**
 * Load full project configuration (strictly private — verified via Supabase Bearer JWT)
 */
async function getPrivateProject(projUid) {
    const { data } = await apiClient().get('/project/private', {
        params: { proj_uid: projUid },
    })
    return data?.results?.data || null
}

/**
 * Step 1 of YouTube creation: create the YouTube commentator project shell
 */
async function createYoutubeProject({ clientUid, language = 'fr', projectName = 'YouTube Video' }) {
    const { data } = await apiClient().post('/project/create-from-pdf', {
        clientUid,
        language,
        projectName,
        sourceType: 'youtube',
    })
    return data
}

/**
 * Step 2 of YouTube creation: launch async YouTube multimodal analysis
 */
async function startYoutubeAnalysis({ projectUid, clientUid, youtubeUrl }) {
    const { data } = await apiClient().post('/pdf/upload-youtube', {
        projectUid,
        clientUid,
        youtubeUrl,
        updateProjectName: true,
        async: true,
    })
    return data
}

/**
 * Poll async YouTube analysis task status
 */
async function getYoutubeTaskStatus(taskId) {
    const { data } = await apiClient().get(`/pdf/youtube-status?taskId=${encodeURIComponent(taskId)}`)
    return data?.results || null
}

/**
 * Cancel an in-progress async YouTube analysis task
 */
async function cancelYoutubeTask(taskId) {
    if (!taskId) return null
    const { data } = await apiClient().post('/pdf/youtube-cancel', { taskId })
    return data
}

/**
 * Notify user by email when YouTube processing is complete (non-fatal)
 */
async function notifyComplete({ projectUid, clientUid, sourceLabel, language = 'fr', elapsedSec = 0 }) {
    const { data } = await apiClient().post('/pdf/notify-complete', {
        projectUid,
        clientUid,
        fileNames: [sourceLabel],
        language,
        elapsedSec,
    })
    return data
}

/**
 * Delete a YouTube video project
 */
async function removeVideo(clientUid, projectUid) {
    const { data } = await apiClient().delete('/project/remove/', {
        params: { client_uid: clientUid, proj_uid: projectUid },
    })
    return data
}

/**
 * Save Quiz Mastery score to Supabase (cross-device sync)
 */
async function saveQuizScore(projectUid, score) {
    const { data } = await apiClient().post('/project/quiz-score', {
        proj_uid: projectUid,
        score,
    })
    return data?.results || data
}

/**
 * Fetch user preferences (voice, quiz questions count, plan limits)
 */
async function getUserSettings() {
    const { data } = await apiClient().get('/user/settings')
    return data?.results || null
}

/**
 * Update user preferences (voice, quiz questions count)
 */
async function updateUserSettings({ voice, quizQuestions }) {
    const { data } = await apiClient().put('/user/settings', { voice, quizQuestions })
    return data?.results || null
}

/**
 * RGPD Right to Erasure: permanently delete account & all associated data
 */
async function deleteAccount() {
    const { data } = await apiClient().delete('/user/account')
    return data
}

export default {
    extractYoutubeId,
    isValidYoutubeUrl,
    createProfile,
    listVideos,
    getRecentVideos,
    getPrivateProject,
    createYoutubeProject,
    startYoutubeAnalysis,
    getYoutubeTaskStatus,
    cancelYoutubeTask,
    notifyComplete,
    removeVideo,
    saveQuizScore,
    getUserSettings,
    updateUserSettings,
    deleteAccount,
}
