export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(value) {
  return EMAIL_RE.test(String(value || '').trim())
}

export function normalizePhone(phone) {
  return String(phone || '').replace(/\D+/g, '')
}

export function isValidPhone(value) {
  const digits = normalizePhone(value)
  return digits.length >= 9 && digits.length <= 15
}
