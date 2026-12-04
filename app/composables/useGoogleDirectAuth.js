const NONCE_STORAGE_KEY = 'talkiz_google_oidc_nonce'
const STATE_STORAGE_KEY = 'talkiz_google_oidc_state'

function randomHex(byteLength = 24) {
  const bytes = new Uint8Array(byteLength)
  window.crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

async function sha256Hex(input) {
  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(input)
    const digest = await window.crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
  }
  // Pure-JS SHA-256 fallback for non-HTTPS LAN dev origins
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]
  const rotr = (n, x) => (x >>> n) | (x << (32 - n))
  const bytes = Array.from(new TextEncoder().encode(input))
  const bitLen = bytes.length * 8
  bytes.push(0x80)
  while ((bytes.length % 64) !== 56) bytes.push(0)
  for (let i = 7; i >= 0; i--) bytes.push((bitLen / Math.pow(2, i * 8)) & 0xff)
  let [h0, h1, h2, h3, h4, h5, h6, h7] = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]
  for (let i = 0; i < bytes.length; i += 64) {
    const w = new Array(64)
    for (let t = 0; t < 16; t++) {
      w[t] = (bytes[i + t * 4] << 24) | (bytes[i + t * 4 + 1] << 16) | (bytes[i + t * 4 + 2] << 8) | bytes[i + t * 4 + 3]
    }
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3)
      const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10)
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0
    }
    let [a, b, c, d, e, f, g, h] = [h0, h1, h2, h3, h4, h5, h6, h7]
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e)
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + S1 + ch + K[t] + w[t]) | 0
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (S0 + maj) | 0
      h = g; g = f; f = e; e = (d + temp1) | 0; d = c; c = b; b = a; a = (temp1 + temp2) | 0
    }
    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0
    h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('')
}

export function useGoogleDirectAuth() {
  const config = useRuntimeConfig()
  const supabase = useSupabaseClient()

  /**
   * Starts Google Sign-In directly against `https://talkiz.tv/auth/callback`
   * (so Google displays "talkiz.tv" instead of "<ref>.supabase.co" and only
   * `talkiz.tv` is required in Google Cloud Authorized Domains).
   * Falls back to standard Supabase OAuth if GOOGLE_CLIENT_ID is not set yet.
   */
  const startGoogleSignIn = async () => {
    const googleClientId = String(config.public?.GOOGLE_CLIENT_ID || '').trim()
    const redirectUri = `${window.location.origin}/auth/callback`

    if (googleClientId) {
      const rawNonce = randomHex(24)
      const state = randomHex(16)
      const hashedNonce = await sha256Hex(rawNonce)

      sessionStorage.setItem(NONCE_STORAGE_KEY, rawNonce)
      sessionStorage.setItem(STATE_STORAGE_KEY, state)

      const params = new URLSearchParams({
        client_id: googleClientId,
        redirect_uri: redirectUri,
        response_type: 'id_token',
        scope: 'openid email profile',
        nonce: hashedNonce,
        state,
        prompt: 'select_account',
      })

      window.location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`)
      return { error: null }
    }

    // Fallback if NUXT_PUBLIC_GOOGLE_CLIENT_ID has not been configured yet
    return await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectUri },
    })
  }

  /**
   * Consumes `#id_token=...` on `/auth/callback` and exchanges it directly
   * with Supabase via `signInWithIdToken` (no supabase.co redirect involved).
   */
  const consumeGoogleHashToken = async () => {
    if (typeof window === 'undefined' || !window.location.hash) {
      return { handled: false, session: null, error: null }
    }

    const rawHash = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash
    const hashParams = new URLSearchParams(rawHash)
    const idToken = hashParams.get('id_token')
    const oauthError = hashParams.get('error')

    if (oauthError && !idToken) {
      return {
        handled: true,
        session: null,
        error: new Error(hashParams.get('error_description') || oauthError),
      }
    }

    if (!idToken) {
      return { handled: false, session: null, error: null }
    }

    const expectedState = sessionStorage.getItem(STATE_STORAGE_KEY)
    const returnedState = hashParams.get('state')
    const rawNonce = sessionStorage.getItem(NONCE_STORAGE_KEY)

    sessionStorage.removeItem(STATE_STORAGE_KEY)
    sessionStorage.removeItem(NONCE_STORAGE_KEY)

    // Remove the ID token from the browser URL bar immediately
    window.history.replaceState(null, '', window.location.pathname + window.location.search)

    if (expectedState && returnedState && expectedState !== returnedState) {
      return { handled: true, session: null, error: new Error('Invalid OAuth state parameter.') }
    }

    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: idToken,
      ...(rawNonce ? { nonce: rawNonce } : {}),
    })

    return {
      handled: true,
      session: data?.session || null,
      error: error || null,
    }
  }

  return {
    startGoogleSignIn,
    consumeGoogleHashToken,
  }
}
