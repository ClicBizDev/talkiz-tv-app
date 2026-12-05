import { ref } from 'vue'

const REMOTE_STORAGE_KEY = 'talkiz_tv_room_code'
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

// Module-level shared reactive state across index.vue and VideoPlayerCard.vue
const tvRoomCode = ref('')
const isTvConnected = ref(false)
const tvConnecting = ref(false)
const tvPlaybackState = ref('paused') // 'playing' | 'paused' | 'ended'
const tvCurrentTime = ref(0)
const tvError = ref('')
const showTvDialog = ref(false)

const openTvDialog = () => {
  showTvDialog.value = true
}

let channel = null
let pingTimer = null
let connectTimeoutTimer = null
const stateListeners = new Set()

export function generateTvCode() {
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]
  }
  return code
}

export function normalizeTvCode(raw = '') {
  return String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4)
}

export function getSavedTvCode() {
  if (typeof sessionStorage === 'undefined') return ''
  return normalizeTvCode(sessionStorage.getItem(REMOTE_STORAGE_KEY) || '')
}

export function onTvStateMessage(fn) {
  if (typeof fn !== 'function') return () => {}
  stateListeners.add(fn)
  return () => {
    stateListeners.delete(fn)
  }
}

export function sendTvCommand(payload) {
  if (!channel || !payload) return
  channel
    .send({
      type: 'broadcast',
      event: 'remote-command',
      payload,
    })
    .catch((err) => {
      console.warn('[TvRemote] Failed to send command:', err?.message || err)
    })
}

function clearTimers() {
  if (pingTimer) {
    clearTimeout(pingTimer)
    pingTimer = null
  }
  if (connectTimeoutTimer) {
    clearTimeout(connectTimeoutTimer)
    connectTimeoutTimer = null
  }
}

async function teardownChannel(supabase) {
  clearTimers()
  if (channel) {
    const oldChannel = channel
    channel = null
    try {
      await oldChannel.unsubscribe()
    } catch {
      // Ignore unsubscribe errors
    }
    if (supabase && typeof supabase.removeChannel === 'function') {
      try {
        supabase.removeChannel(oldChannel)
      } catch {
        // Ignore removeChannel errors
      }
    }
  }
}

export function useTvRemote() {
  const connectRemoteToTv = async (supabase, rawCode) => {
    const code = normalizeTvCode(rawCode)
    if (code.length !== 4) {
      tvError.value = 'Veuillez saisir un code à 4 caractères.'
      return false
    }

    if (isTvConnected.value && tvRoomCode.value === code && channel) {
      return true
    }

    await teardownChannel(supabase)

    tvRoomCode.value = code
    tvConnecting.value = true
    tvError.value = ''
    isTvConnected.value = false
    tvPlaybackState.value = 'paused'
    tvCurrentTime.value = 0

    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(REMOTE_STORAGE_KEY, code)
    }

    channel = supabase.channel(`tv-room-${code}`, {
      config: { broadcast: { self: false } },
    })

    channel
      .on('broadcast', { event: 'tv-event' }, ({ payload }) => {
        if (!payload || typeof payload !== 'object') return

        if (payload.type === 'TV_READY') {
          clearTimers()
          isTvConnected.value = true
          tvConnecting.value = false
          tvError.value = ''
        } else if (payload.type === 'TV_STATE') {
          clearTimers()
          isTvConnected.value = true
          tvConnecting.value = false
          if (payload.state) {
            tvPlaybackState.value = payload.state
          }
          if (typeof payload.currentTime === 'number' && Number.isFinite(payload.currentTime)) {
            tvCurrentTime.value = payload.currentTime
          }
          for (const listener of stateListeners) {
            try {
              listener(payload)
            } catch (err) {
              console.warn('[TvRemote] State listener error:', err)
            }
          }
        } else if (payload.type === 'TV_DISCONNECTED') {
          clearTimers()
          isTvConnected.value = false
          tvConnecting.value = false
          tvPlaybackState.value = 'paused'
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          sendTvCommand({ type: 'REMOTE_JOIN' })

          // Retry handshake once after 1.5s if TV has not acknowledged yet
          pingTimer = setTimeout(() => {
            if (!isTvConnected.value && channel) {
              sendTvCommand({ type: 'REMOTE_JOIN' })
            }
          }, 1500)

          // Fail gracefully after 10s if no TV screen is listening on this code
          connectTimeoutTimer = setTimeout(() => {
            if (!isTvConnected.value) {
              tvConnecting.value = false
              tvError.value = `Aucun écran TV détecté sur le code ${code}. Vérifiez que la page /tv est bien ouverte.`
            }
          }, 10000)
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          clearTimers()
          tvConnecting.value = false
          tvError.value = 'Impossible de joindre l’écran TV. Réessayez.'
        }
      })

    return true
  }

  const disconnectRemote = async (supabase) => {
    if (channel) {
      sendTvCommand({ type: 'REMOTE_LEAVE' })
    }
    await teardownChannel(supabase)
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(REMOTE_STORAGE_KEY)
    }
    tvRoomCode.value = ''
    isTvConnected.value = false
    tvConnecting.value = false
    tvPlaybackState.value = 'paused'
    tvCurrentTime.value = 0
    tvError.value = ''
  }

  return {
    tvRoomCode,
    isTvConnected,
    tvConnecting,
    tvPlaybackState,
    tvCurrentTime,
    tvError,
    showTvDialog,
    openTvDialog,
    generateTvCode,
    normalizeTvCode,
    getSavedTvCode,
    onTvStateMessage,
    sendTvCommand,
    connectRemoteToTv,
    disconnectRemote,
  }
}
