import { createSeedDatabase } from '../data/seedData.js'

const STORAGE_KEY = 'lala_store_xo_db_v1'
const DEFAULT_API_BASE = 'http://localhost:3001'

let configuredApiBase = DEFAULT_API_BASE
let backendModePromise = null
let activeMode = null // 'remote' | 'local'

export function setApiBase(url) {
  if (url && url !== configuredApiBase) {
    configuredApiBase = url.replace(/\/+$/, '')
    backendModePromise = null
    activeMode = null
  }
}

export function getApiMode() {
  return activeMode
}

function readLocalDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.products)) {
        return parsed
      }
    }
  } catch {
    // Fallback to fresh seed data if storage is unreadable
  }
  const seeded = createSeedDatabase()
  writeLocalDb(seeded)
  return seeded
}

function writeLocalDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

function nextId(collection) {
  const maxNum = collection.reduce((max, item) => {
    const n = Number(item.id)
    return Number.isFinite(n) ? Math.max(max, n) : max
  }, 0)
  return String(maxNum + 1)
}

async function detectMode() {
  if (activeMode) return activeMode
  if (!backendModePromise) {
    backendModePromise = (async () => {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 1200)
      try {
        const res = await fetch(`${configuredApiBase}/users`, {
          method: 'GET',
          signal: controller.signal,
        })
        if (res.ok) {
          activeMode = 'remote'
          return 'remote'
        }
      } catch {
        // json-server is offline — fall back cleanly to localStorage DB
      } finally {
        clearTimeout(timer)
      }
      activeMode = 'local'
      return 'local'
    })()
  }
  return backendModePromise
}

async function remoteFetch(path, options = {}) {
  const res = await fetch(`${configuredApiBase}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })
  if (!res.ok) {
    throw new Error(`Ошибка сервера (${res.status})`)
  }
  if (res.status === 204) return null
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

function normalizeCollection(result) {
  if (Array.isArray(result)) return result
  if (result && Array.isArray(result.data)) return result.data
  return []
}

// ---------- USERS ----------

export async function getUsers() {
  const mode = await detectMode()
  if (mode === 'remote') {
    const data = await remoteFetch('/users')
    return normalizeCollection(data).map((u) => ({ ...u, id: String(u.id) }))
  }
  return readLocalDb().users
}

export async function getUserById(id) {
  const targetId = String(id)
  const mode = await detectMode()
  if (mode === 'remote') {
    try {
      const data = await remoteFetch(`/users/${encodeURIComponent(targetId)}`)
      return data ? { ...data, id: String(data.id) } : null
    } catch {
      return null
    }
  }
  return readLocalDb().users.find((u) => String(u.id) === targetId) || null
}

export async function createUser(payload) {
  const newUser = {
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: (payload.phone || '').trim(),
    password: payload.password,
    role: payload.role || 'user',
    blocked: Boolean(payload.blocked),
    address: (payload.address || '').trim(),
    createdAt: payload.createdAt || new Date().toISOString(),
  }

  const mode = await detectMode()
  if (mode === 'remote') {
    const existing = await getUsers()
    const created = await remoteFetch('/users', {
      method: 'POST',
      body: JSON.stringify({ id: nextId(existing), ...newUser }),
    })
    return { ...created, id: String(created.id) }
  }

  const db = readLocalDb()
  const record = { id: nextId(db.users), ...newUser }
  db.users.push(record)
  writeLocalDb(db)
  return record
}

export async function updateUser(id, patch) {
  const targetId = String(id)
  const cleanPatch = { ...patch }
  if (typeof cleanPatch.email === 'string') {
    cleanPatch.email = cleanPatch.email.trim().toLowerCase()
  }
  if (typeof cleanPatch.name === 'string') {
    cleanPatch.name = cleanPatch.name.trim()
  }
  if (typeof cleanPatch.phone === 'string') {
    cleanPatch.phone = cleanPatch.phone.trim()
  }

  const mode = await detectMode()
  if (mode === 'remote') {
    const updated = await remoteFetch(`/users/${encodeURIComponent(targetId)}`, {
      method: 'PATCH',
      body: JSON.stringify(cleanPatch),
    })
    return { ...updated, id: String(updated.id) }
  }

  const db = readLocalDb()
  const idx = db.users.findIndex((u) => String(u.id) === targetId)
  if (idx === -1) {
    throw new Error('Пользователь не найден')
  }
  db.users[idx] = { ...db.users[idx], ...cleanPatch }
  writeLocalDb(db)
  return db.users[idx]
}

// ---------- WISHLIST ----------

export async function getWishlistByUser(userId) {
  const uid = String(userId)
  const mode = await detectMode()
  if (mode === 'remote') {
    const data = await remoteFetch(`/wishlist?userId=${encodeURIComponent(uid)}`)
    return normalizeCollection(data)
      .filter((w) => String(w.userId) === uid)
      .map((w) => ({
        ...w,
        id: String(w.id),
        userId: String(w.userId),
        productId: String(w.productId),
      }))
  }
  return readLocalDb().wishlist.filter((w) => String(w.userId) === uid)
}

export async function addWishlistItem(userId, productId) {
  const uid = String(userId)
  const pid = String(productId)
  const mode = await detectMode()

  if (mode === 'remote') {
    const existing = await getWishlistByUser(uid)
    const found = existing.find((w) => String(w.productId) === pid)
    if (found) return found

    const allData = await remoteFetch('/wishlist')
    const all = normalizeCollection(allData)
    const created = await remoteFetch('/wishlist', {
      method: 'POST',
      body: JSON.stringify({ id: nextId(all), userId: uid, productId: pid }),
    })
    return {
      ...created,
      id: String(created.id),
      userId: String(created.userId),
      productId: String(created.productId),
    }
  }

  const db = readLocalDb()
  const found = db.wishlist.find(
    (w) => String(w.userId) === uid && String(w.productId) === pid,
  )
  if (found) return found
  const record = { id: nextId(db.wishlist), userId: uid, productId: pid }
  db.wishlist.push(record)
  writeLocalDb(db)
  return record
}

export async function removeWishlistItem(wishlistId) {
  const wid = String(wishlistId)
  const mode = await detectMode()
  if (mode === 'remote') {
    await remoteFetch(`/wishlist/${encodeURIComponent(wid)}`, { method: 'DELETE' })
    return true
  }
  const db = readLocalDb()
  db.wishlist = db.wishlist.filter((w) => String(w.id) !== wid)
  writeLocalDb(db)
  return true
}

// ---------- PRODUCTS & ORDERS ----------

export async function getProducts() {
  const mode = await detectMode()
  if (mode === 'remote') {
    const data = await remoteFetch('/products')
    return normalizeCollection(data).map((p) => ({ ...p, id: String(p.id) }))
  }
  return readLocalDb().products
}

export async function getOrders() {
  const mode = await detectMode()
  if (mode === 'remote') {
    const data = await remoteFetch('/orders')
    return normalizeCollection(data).map((o) => ({
      ...o,
      id: String(o.id),
      userId: o.userId ? String(o.userId) : null,
    }))
  }
  return readLocalDb().orders
}

// ---------- SUBSCRIBERS ----------

export async function getSubscribers() {
  const mode = await detectMode()
  if (mode === 'remote') {
    const data = await remoteFetch('/subscribers')
    return normalizeCollection(data).map((s) => ({ ...s, id: String(s.id) }))
  }
  return readLocalDb().subscribers
}

export async function upsertSubscriber({ name, email, format, topics }) {
  const normalizedEmail = email.trim().toLowerCase()
  const payload = {
    name: name.trim(),
    email: normalizedEmail,
    format: format && format.length ? format : ['html'],
    topics: topics && topics.length ? topics : ['news'],
    createdAt: new Date().toISOString(),
  }

  const mode = await detectMode()
  if (mode === 'remote') {
    const list = await getSubscribers()
    const existing = list.find((s) => String(s.email).toLowerCase() === normalizedEmail)
    if (existing) {
      const updated = await remoteFetch(`/subscribers/${encodeURIComponent(existing.id)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })
      return { ...updated, id: String(updated.id) }
    }
    const created = await remoteFetch('/subscribers', {
      method: 'POST',
      body: JSON.stringify({ id: nextId(list), ...payload }),
    })
    return { ...created, id: String(created.id) }
  }

  const db = readLocalDb()
  const idx = db.subscribers.findIndex(
    (s) => String(s.email).toLowerCase() === normalizedEmail,
  )
  if (idx !== -1) {
    db.subscribers[idx] = { ...db.subscribers[idx], ...payload }
    writeLocalDb(db)
    return db.subscribers[idx]
  }
  const record = { id: nextId(db.subscribers), ...payload }
  db.subscribers.push(record)
  writeLocalDb(db)
  return record
}

export async function deleteSubscriber(id) {
  const sid = String(id)
  const mode = await detectMode()
  if (mode === 'remote') {
    await remoteFetch(`/subscribers/${encodeURIComponent(sid)}`, { method: 'DELETE' })
    return true
  }
  const db = readLocalDb()
  db.subscribers = db.subscribers.filter((s) => String(s.id) !== sid)
  writeLocalDb(db)
  return true
}

export function resetDemoDb() {
  const seeded = createSeedDatabase()
  writeLocalDb(seeded)
  return seeded
}
