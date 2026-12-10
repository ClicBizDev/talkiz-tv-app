import { ref } from 'vue'
import videoService from '../services/video.service.js'

const LEGACY_STORAGE_KEY = 'talkiz_quiz_mastery_v1'
const masteryMap = ref({})

export function getMasteryTier(scorePercent, isFr = true) {
  const s = Math.max(0, Math.min(100, Math.round(Number(scorePercent) || 0)))
  if (s >= 90) {
    return {
      key: 'expert',
      score: s,
      icon: '💎',
      label: isFr ? 'Expert' : 'Expert',
      action: isFr
        ? "Maîtrise totale du sujet, prêt à l'expliquer à d'autres."
        : 'Complete mastery of the topic — ready to explain it to others.',
      color: '#0f766e',
      bg: '#f0fdfa',
      border: '#99f6e4',
      darkColor: '#2dd4bf',
      darkBg: 'rgba(20, 184, 166, 0.14)',
      darkBorder: 'rgba(45, 212, 191, 0.35)',
      pillBg: 'rgba(13, 148, 136, 0.92)',
    }
  }
  if (s >= 70) {
    return {
      key: 'mastered',
      score: s,
      icon: '🟢',
      label: isFr ? 'Maîtrisé' : 'Mastered',
      action: isFr
        ? 'Notion comprise ! Passer à la leçon suivante.'
        : 'Concept understood! Ready to move on to the next video.',
      color: '#15803d',
      bg: '#f0fdf4',
      border: '#bbf7d0',
      darkColor: '#4ade80',
      darkBg: 'rgba(34, 197, 94, 0.14)',
      darkBorder: 'rgba(74, 222, 128, 0.35)',
      pillBg: 'rgba(22, 163, 74, 0.92)',
    }
  }
  if (s >= 40) {
    return {
      key: 'acquiring',
      score: s,
      icon: '🟡',
      label: isFr ? "En cours d'acquisition" : 'In progress',
      action: isFr
        ? 'Revoir uniquement les passages clés liés aux erreurs.'
        : 'Review only the key passages related to your mistakes.',
      color: '#b45309',
      bg: '#fffbeb',
      border: '#fde68a',
      darkColor: '#fbbf24',
      darkBg: 'rgba(245, 158, 11, 0.14)',
      darkBorder: 'rgba(251, 191, 36, 0.35)',
      pillBg: 'rgba(217, 119, 6, 0.92)',
    }
  }
  return {
    key: 'discover',
    score: s,
    icon: '🔴',
    label: isFr ? 'À découvrir' : 'To discover',
    action: isFr
      ? 'Revoir la vidéo en entier ou lire le résumé avant de retenter.'
      : 'Rewatch the full video or review the summary before retrying.',
    color: '#dc2626',
    bg: '#fff1f2',
    border: '#fecdd3',
    darkColor: '#f87171',
    darkBg: 'rgba(239, 68, 68, 0.14)',
    darkBorder: 'rgba(248, 113, 113, 0.35)',
    pillBg: 'rgba(220, 38, 38, 0.92)',
  }
}

export function useQuizMastery() {
  const hydrateFromProjects = (projects = [], { replace = false } = {}) => {
    const next = replace ? {} : { ...masteryMap.value }
    for (const p of (Array.isArray(projects) ? projects : [])) {
      if (!p?.proj_uid) continue
      if (p.proj_quiz_last_score !== null && p.proj_quiz_last_score !== undefined) {
        const lastScore = Math.max(0, Math.min(100, Math.round(Number(p.proj_quiz_last_score) || 0)))
        const bestRaw = p.proj_quiz_best_score !== null && p.proj_quiz_best_score !== undefined
          ? Number(p.proj_quiz_best_score)
          : lastScore
        next[p.proj_uid] = {
          lastScore,
          bestScore: Math.max(lastScore, Math.min(100, Math.round(bestRaw))),
          attempts: Number(p.proj_quiz_attempts) || 1,
          updatedAt: p.proj_quiz_updated_at || new Date().toISOString(),
        }
      }
    }
    masteryMap.value = next
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(LEGACY_STORAGE_KEY)
      } catch {
        // Ignore storage errors
      }
    }
  }

  const saveQuizScore = (projectUid, scorePercent) => {
    if (!projectUid) return null
    const cleanScore = Math.max(0, Math.min(100, Math.round(Number(scorePercent) || 0)))
    const prev = masteryMap.value[projectUid]
    const bestScore = prev?.bestScore !== undefined ? Math.max(prev.bestScore, cleanScore) : cleanScore
    const entry = {
      lastScore: cleanScore,
      bestScore,
      attempts: (prev?.attempts || 0) + 1,
      updatedAt: new Date().toISOString(),
    }
    masteryMap.value = {
      ...masteryMap.value,
      [projectUid]: entry,
    }

    // Persist to Supabase so PC & mobile stay synchronized
    videoService.saveQuizScore(projectUid, cleanScore)
      .then((res) => {
        if (res && res.lastScore !== undefined) {
          masteryMap.value = {
            ...masteryMap.value,
            [projectUid]: {
              lastScore: Number(res.lastScore),
              bestScore: Number(res.bestScore ?? res.lastScore),
              attempts: Number(res.attempts) || entry.attempts,
              updatedAt: res.updatedAt || entry.updatedAt,
            },
          }
        }
      })
      .catch((err) => {
        console.warn('[QuizMastery] Failed to sync quiz score to server:', err?.message || err)
      })

    return entry
  }

  const removeProjectMastery = (projectUid) => {
    if (!projectUid || !masteryMap.value[projectUid]) return
    const next = { ...masteryMap.value }
    delete next[projectUid]
    masteryMap.value = next
  }

  const clearAllMastery = () => {
    masteryMap.value = {}
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(LEGACY_STORAGE_KEY)
      } catch {
        // Ignore storage errors
      }
    }
  }

  const getProjectMastery = (projectUid, isFr = true) => {
    if (!projectUid) return null
    const entry = masteryMap.value[projectUid]
    if (!entry || entry.lastScore === undefined) return null
    return {
      ...entry,
      tier: getMasteryTier(entry.lastScore, isFr),
      bestTier: getMasteryTier(entry.bestScore ?? entry.lastScore, isFr),
    }
  }

  return {
    masteryMap,
    hydrateFromProjects,
    saveQuizScore,
    removeProjectMastery,
    clearAllMastery,
    getProjectMastery,
    getMasteryTier,
  }
}
