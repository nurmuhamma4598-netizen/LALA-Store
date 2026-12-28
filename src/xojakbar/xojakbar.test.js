import test from 'node:test'
import assert from 'node:assert/strict'
import {
  EMAIL_RE,
  isValidEmail,
  isValidPhone,
  normalizePhone,
} from './utils/validation.js'
import {
  createCaptchaChallenge,
  createSignedSession,
  generateCaptchaCode,
  hashPassword,
  sanitizeUser,
  verifyCaptchaInput,
  verifyPassword,
  verifySignedSession,
} from './utils/security.js'
import {
  authenticateUser,
  createUser,
  detectMode,
  getUsers,
  resetApiModeCache,
  setApiBase,
} from './api/xojakbarApi.js'

function createMemoryStorage() {
  const map = new Map()
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  }
}

test('validation: isValidEmail accepts valid addresses and rejects invalid ones', () => {
  assert.equal(isValidEmail('anna.k@example.com'), true)
  assert.equal(isValidEmail('  ivanov@gmail.com '), true)
  assert.equal(EMAIL_RE.test('user@lala.uz'), true)
  assert.equal(isValidEmail('not-an-email'), false)
  assert.equal(isValidEmail('user@'), false)
  assert.equal(isValidEmail(''), false)
})

test('validation: isValidPhone and normalizePhone handle formatted numbers', () => {
  assert.equal(normalizePhone('+7 (916) 245-18-32'), '79162451832')
  assert.equal(isValidPhone('+7 (916) 245-18-32'), true)
  assert.equal(isValidPhone('+998 90 000 00 01'), true)
  assert.equal(isValidPhone('12345'), false)
  assert.equal(isValidPhone('1234567890123456'), false)
})

test('security: hashPassword and verifyPassword verify matching and reject wrong passwords', async () => {
  const hash1 = await hashPassword('secret123')
  const hash2 = await hashPassword('secret123')
  assert.ok(hash1.startsWith('sha256$'))
  assert.notEqual(hash1, hash2)
  assert.equal(await verifyPassword('secret123', { passwordHash: hash1 }), true)
  assert.equal(await verifyPassword('wrongpass', { passwordHash: hash1 }), false)
  assert.equal(await verifyPassword('legacy123', { password: 'legacy123' }), true)
  assert.equal(await verifyPassword('wrong', { password: 'legacy123' }), false)
})

test('security: sanitizeUser strips password and passwordHash', () => {
  const safe = sanitizeUser({
    id: 2,
    name: 'Анна',
    email: 'anna@example.com',
    password: 'plain',
    passwordHash: 'sha256$abc$def',
    role: 'user',
  })
  assert.equal(safe.id, '2')
  assert.equal('password' in safe, false)
  assert.equal('passwordHash' in safe, false)
  assert.equal(sanitizeUser(null), null)
})

test('security: signed session rejects tampered userId or role', async () => {
  const secret = 'test-session-secret-0123456789abcdef'
  const session = await createSignedSession({ id: '2', role: 'user' }, secret)
  assert.equal(await verifySignedSession(session, secret), true)

  const tamperedId = { ...session, userId: '1' }
  assert.equal(await verifySignedSession(tamperedId, secret), false)

  const tamperedRole = { ...session, role: 'admin' }
  assert.equal(await verifySignedSession(tamperedRole, secret), false)
})

test('security: captcha challenge verifies case-insensitively without exposing code in hash', async () => {
  const code = generateCaptchaCode(6)
  assert.equal(code.length, 6)
  const challenge = await createCaptchaChallenge(code)
  assert.equal(challenge.hash.includes(code), false)
  assert.equal(await verifyCaptchaInput(code.toLowerCase(), challenge), true)
  assert.equal(await verifyCaptchaInput('WRONG1', challenge), false)
  assert.equal(await verifyCaptchaInput('', challenge), false)
})

test('api: createUser hashes password, getUsers strips secrets, authenticateUser verifies credentials', async () => {
  globalThis.localStorage = createMemoryStorage()
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => {
    throw new Error('offline')
  }
  resetApiModeCache()

  try {
    const created = await createUser({
      name: 'Тест Пользователь',
      email: 'Test.User@example.com',
      phone: '+7 (900) 111-22-33',
      password: 'mypassword',
    })
    assert.equal(created.email, 'test.user@example.com')
    assert.equal('password' in created, false)
    assert.equal('passwordHash' in created, false)

    const users = await getUsers()
    assert.ok(users.length >= 1)
    for (const u of users) {
      assert.equal('password' in u, false)
      assert.equal('passwordHash' in u, false)
    }

    const authOk = await authenticateUser('test.user@example.com', 'mypassword')
    assert.ok(authOk)
    assert.equal(authOk.user.email, 'test.user@example.com')

    const authFail = await authenticateUser('test.user@example.com', 'badpassword')
    assert.equal(authFail, null)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('api: detectMode switches from local to remote when backend becomes reachable after TTL', async () => {
  globalThis.localStorage = createMemoryStorage()
  const originalFetch = globalThis.fetch
  const originalNow = Date.now
  let now = 1000
  Date.now = () => now

  let serverOnline = false
  globalThis.fetch = async () => {
    if (!serverOnline) throw new Error('offline')
    return { ok: true, status: 200, text: async () => '[]' }
  }
  setApiBase('http://localhost:3001')
  resetApiModeCache()

  try {
    assert.equal(await detectMode(), 'local')
    serverOnline = true
    // Within 10s TTL it stays local
    now += 2000
    assert.equal(await detectMode(), 'local')
    // After 10s TTL it re-probes and switches to remote
    now += 10000
    assert.equal(await detectMode(), 'remote')
  } finally {
    Date.now = originalNow
    globalThis.fetch = originalFetch
    resetApiModeCache()
  }
})
