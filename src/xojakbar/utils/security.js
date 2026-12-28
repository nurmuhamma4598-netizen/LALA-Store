const SESSION_SECRET_KEY = 'lala_store_xo_session_secret_v1'
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

let memorySecret = null

function getCrypto() {
  if (typeof globalThis !== 'undefined' && globalThis.crypto) {
    return globalThis.crypto
  }
  throw new Error('Web Crypto API is unavailable')
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

function randomHex(byteLength = 16) {
  const bytes = new Uint8Array(byteLength)
  getCrypto().getRandomValues(bytes)
  return bytesToHex(bytes)
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false
  }
  let diff = 0
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

async function sha256Hex(input) {
  const data = new TextEncoder().encode(String(input))
  const digest = await getCrypto().subtle.digest('SHA-256', data)
  return bytesToHex(new Uint8Array(digest))
}

export async function hashPassword(password, salt = randomHex(16)) {
  const hash = await sha256Hex(`${salt}:${String(password)}`)
  return `sha256$${salt}$${hash}`
}

export async function verifyPassword(password, userRecord) {
  if (!userRecord || typeof password !== 'string') return false
  if (typeof userRecord.passwordHash === 'string' && userRecord.passwordHash.startsWith('sha256$')) {
    const parts = userRecord.passwordHash.split('$')
    if (parts.length !== 3) return false
    const [, salt, expectedHex] = parts
    const actualHash = await sha256Hex(`${salt}:${password}`)
    return constantTimeEqual(actualHash, expectedHex)
  }
  if (typeof userRecord.password === 'string') {
    return constantTimeEqual(userRecord.password, password)
  }
  return false
}

export function sanitizeUser(user) {
  if (!user) return null
  const { password: _password, passwordHash: _passwordHash, ...safe } = user
  return { ...safe, id: String(safe.id) }
}

function getSessionSecret() {
  if (memorySecret) return memorySecret
  try {
    if (typeof localStorage !== 'undefined') {
      const existing = localStorage.getItem(SESSION_SECRET_KEY)
      if (existing) {
        memorySecret = existing
        return existing
      }
      const created = randomHex(32)
      localStorage.setItem(SESSION_SECRET_KEY, created)
      memorySecret = created
      return created
    }
  } catch {
    // Fall back to in-memory secret when storage is restricted
  }
  memorySecret = randomHex(32)
  return memorySecret
}

export async function createSignedSession(user, secretOverride) {
  const secret = secretOverride || getSessionSecret()
  const userId = String(user.id)
  const role = String(user.role || 'user')
  const nonce = randomHex(12)
  const issuedAt = Date.now()
  const sig = await sha256Hex(`${secret}|${userId}|${role}|${nonce}|${issuedAt}`)
  return { userId, role, nonce, issuedAt, sig }
}

export async function verifySignedSession(session, secretOverride) {
  if (
    !session ||
    typeof session.userId !== 'string' ||
    typeof session.role !== 'string' ||
    typeof session.nonce !== 'string' ||
    typeof session.issuedAt !== 'number' ||
    typeof session.sig !== 'string'
  ) {
    return false
  }
  const secret = secretOverride || getSessionSecret()
  const expectedSig = await sha256Hex(
    `${secret}|${session.userId}|${session.role}|${session.nonce}|${session.issuedAt}`,
  )
  return constantTimeEqual(session.sig, expectedSig)
}

export function generateCaptchaCode(length = 6) {
  const bytes = new Uint8Array(length)
  getCrypto().getRandomValues(bytes)
  let out = ''
  for (let i = 0; i < length; i += 1) {
    out += CODE_CHARS[bytes[i] % CODE_CHARS.length]
  }
  return out
}

export async function createCaptchaChallenge(code = generateCaptchaCode()) {
  const salt = randomHex(8)
  const hash = await sha256Hex(`${salt}:${String(code).trim().toUpperCase()}`)
  return { code, salt, hash }
}

export async function verifyCaptchaInput(input, challenge) {
  if (!challenge || !challenge.salt || !challenge.hash) return false
  const normalized = String(input || '').trim().toUpperCase()
  if (!normalized) return false
  const actual = await sha256Hex(`${challenge.salt}:${normalized}`)
  return constantTimeEqual(actual, challenge.hash)
}
