// Bazaga so'rovlar (json-server). Umumiy fayl.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

async function request(path, options) {
  const res = await fetch(BASE + path, options)
  if (!res.ok) {
    const error = new Error(`HTTP ${res.status}`)
    error.status = res.status
    throw error
  }
  return res.json()
}

const send = (method) => (path, body) =>
  request(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

export const api = {
  get: (path, signal) => request(path, { signal }),
  post: send('POST'),
  patch: send('PATCH'),
  remove: (path) => request(path, { method: 'DELETE' }),
}
