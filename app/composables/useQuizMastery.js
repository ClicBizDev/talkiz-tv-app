import { ref } from 'vue'

const STORAGE_KEY = 'talkiz_quiz_mastery_v1'
const masteryMap = ref({})
let loaded = false

function ensureLoaded() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') {
        masteryMap.value = parsed
      }
    }
  } catch {
    masteryMap.value = {}
  }
}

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
    pillBg: 'rgba(220, 38, 38, 0.92)',
  }
}

export function useQuizMastery() {
  ensureLoaded()

  const saveQuizScore = (projectUid, scorePercent) => {
    if (!projectUid) return null
    ensureLoaded()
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
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(masteryMap.value))
      } catch {
        // Ignore storage quota errors
      }
    }
    return entry
  }

  const getProjectMastery = (projectUid, isFr = true) => {
    if (!projectUid) return null
    ensureLoaded()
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
    saveQuizScore,
    getProjectMastery,
    getMasteryTier,
  }
}
