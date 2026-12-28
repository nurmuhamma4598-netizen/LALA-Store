import { useCallback, useEffect, useRef, useState } from 'react'
import { useInRouterContext, Link } from 'react-router-dom'
import { FiRefreshCw } from 'react-icons/fi'
import { useAuth } from '../context/useAuth.js'
import { createCaptchaChallenge, verifyCaptchaInput } from '../utils/security.js'
import { EMAIL_RE, isValidPhone } from '../utils/validation.js'
import { PasswordInput, XoModal } from './SharedUI.jsx'

function drawCaptchaCanvas(canvas, code) {
  if (!canvas || !code) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const width = canvas.width
  const height = canvas.height
  ctx.clearRect(0, 0, width, height)

  ctx.fillStyle = '#f3f4f6'
  ctx.fillRect(0, 0, width, height)

  for (let i = 0; i < 4; i += 1) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(51, 57, 79, 0.18)' : 'rgba(247, 208, 94, 0.45)'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(Math.random() * 20, Math.random() * height)
    ctx.lineTo(width - Math.random() * 20, Math.random() * height)
    ctx.stroke()
  }

  const chars = code.split('')
  const step = (width - 24) / chars.length
  chars.forEach((ch, idx) => {
    ctx.save()
    const x = 14 + idx * step + step * 0.35
    const y = height * 0.68 + (Math.random() - 0.5) * 6
    const angle = (Math.random() - 0.5) * 0.36
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.font = 'italic 700 20px Montserrat, monospace'
    ctx.fillStyle = idx % 2 === 0 ? '#33394F' : '#4a5270'
    ctx.fillText(ch, 0, 0)
    ctx.restore()
  })

  for (let i = 0; i < 18; i += 1) {
    ctx.fillStyle = 'rgba(51, 57, 79, 0.2)'
    ctx.fillRect(Math.random() * width, Math.random() * height, 2, 2)
  }
}

function RegisterModalBody({ onClose }) {
  const inRouter = useInRouterContext()
  const { register, openLogin } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [captchaInput, setCaptchaInput] = useState('')
  const [consent, setConsent] = useState(true)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const lockRef = useRef(false)
  const canvasRef = useRef(null)
  const captchaChallengeRef = useRef(null)

  const refreshCaptcha = useCallback(async () => {
    const challenge = await createCaptchaChallenge()
    captchaChallengeRef.current = { salt: challenge.salt, hash: challenge.hash }
    drawCaptchaCanvas(canvasRef.current, challenge.code)
  }, [])

  useEffect(() => {
    refreshCaptcha()
  }, [refreshCaptcha])

  const clearFieldError = (field) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: '' } : prev))
  }

  const validate = () => {
    const next = {}
    if (!name.trim()) {
      next.name = 'Укажите фамилию, имя и отчество'
    } else if (name.trim().length < 2) {
      next.name = 'Имя слишком короткое'
    }

    if (!email.trim()) {
      next.email = 'Введите E-mail'
    } else if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Некорректный формат E-mail'
    }

    if (phone.trim() && !isValidPhone(phone.trim())) {
      next.phone = 'Введите корректный номер телефона'
    }

    if (!password) {
      next.password = 'Придумайте пароль'
    } else if (password.length < 6) {
      next.password = 'Пароль должен быть не менее 6 символов'
    }

    if (!confirmPassword) {
      next.confirmPassword = 'Подтвердите пароль'
    } else if (confirmPassword !== password) {
      next.confirmPassword = 'Пароли не совпадают'
    }

    if (!captchaInput.trim()) {
      next.captchaInput = 'Введите код с картинки'
    }

    if (!consent) {
      next.consent = 'Необходимо согласие на обработку персональных данных'
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (lockRef.current || submitting) return
    setFormError('')
    if (!validate()) return

    const captchaValid = await verifyCaptchaInput(captchaInput, captchaChallengeRef.current)
    if (!captchaValid) {
      setErrors((prev) => ({ ...prev, captchaInput: 'Код введён неверно' }))
      await refreshCaptcha()
      setCaptchaInput('')
      return
    }

    lockRef.current = true
    setSubmitting(true)
    try {
      await register({ name, email, phone, password })
      setName('')
      setEmail('')
      setPhone('')
      setPassword('')
      setConfirmPassword('')
      setCaptchaInput('')
    } catch (err) {
      if (err?.field) {
        setErrors((prev) => ({ ...prev, [err.field]: err.message }))
      } else {
        setFormError(err?.message || 'Не удалось завершить регистрацию')
      }
      await refreshCaptcha()
      setCaptchaInput('')
    } finally {
      lockRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <XoModal
      open
      onClose={onClose}
      title="Регистрация"
      subtitle="Создайте аккаунт, чтобы отслеживать заказы, сохранять избранные товары и быстрее оформлять покупки."
      maxWidth={680}
      labelledBy="xo-register-title"
    >
      <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-[540px]">
        {formError && (
          <div
            className="mb-4 rounded-lg border border-[#ffc9c9] bg-[#fff5f5] px-4 py-2.5 text-sm text-[#c92a2a]"
            role="alert"
          >
            {formError}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label htmlFor="xo-reg-name" className="xo-label">
              Фамилия Имя Отчество *
            </label>
            <input
              id="xo-reg-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                clearFieldError('name')
              }}
              placeholder="Иванов Иван Иванович"
              className={`xo-input ${errors.name ? 'xo-input-error' : ''}`}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && <p className="xo-field-error">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="xo-reg-email" className="xo-label">
                E-mail *
              </label>
              <input
                id="xo-reg-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  clearFieldError('email')
                }}
                placeholder="ivanov@gmail.com"
                className={`xo-input ${errors.email ? 'xo-input-error' : ''}`}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && <p className="xo-field-error">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="xo-reg-phone" className="xo-label">
                Телефон
              </label>
              <input
                id="xo-reg-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value)
                  clearFieldError('phone')
                }}
                placeholder="+7 (xxx) xxx-xx-xx"
                className={`xo-input ${errors.phone ? 'xo-input-error' : ''}`}
                aria-invalid={Boolean(errors.phone)}
              />
              {errors.phone && <p className="xo-field-error">{errors.phone}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <PasswordInput
              id="xo-reg-password"
              name="password"
              label="Пароль"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                clearFieldError('password')
              }}
              placeholder="Минимум 6 символов"
              error={errors.password}
            />

            <PasswordInput
              id="xo-reg-confirm"
              name="confirmPassword"
              label="Подтверждение пароля"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                clearFieldError('confirmPassword')
              }}
              placeholder="Повторите пароль"
              error={errors.confirmPassword}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
            <div>
              <label htmlFor="xo-reg-captcha" className="xo-label">
                Введите код *
              </label>
              <input
                id="xo-reg-captcha"
                name="captcha"
                type="text"
                autoComplete="off"
                maxLength={6}
                value={captchaInput}
                onChange={(e) => {
                  setCaptchaInput(e.target.value.toUpperCase())
                  clearFieldError('captchaInput')
                }}
                placeholder="XXXXXX"
                className={`xo-input uppercase tracking-widest ${
                  errors.captchaInput ? 'xo-input-error' : ''
                }`}
                aria-invalid={Boolean(errors.captchaInput)}
              />
              {errors.captchaInput && <p className="xo-field-error">{errors.captchaInput}</p>}
            </div>

            <div className="xo-captcha-box" aria-label="Изображение с проверочным кодом">
              <canvas
                ref={canvasRef}
                width={156}
                height={38}
                className="h-[38px] w-[156px] rounded"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => {
                  refreshCaptcha()
                  setCaptchaInput('')
                  clearFieldError('captchaInput')
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#33394F]/70 transition hover:bg-white hover:text-[#33394F]"
                title="Обновить код"
                aria-label="Обновить проверочный код"
              >
                <FiRefreshCw size={15} />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <button
            type="submit"
            disabled={submitting}
            className="xo-btn-primary w-full sm:w-auto sm:min-w-[240px]"
          >
            {submitting && <span className="xo-spinner xo-spinner-sm" />}
            Зарегистрироваться
          </button>

          <button type="button" onClick={openLogin} className="xo-link">
            Есть аккаунт?
          </button>
        </div>

        <div className="mt-4">
          <label className="xo-checkbox-label">
            <input
              type="checkbox"
              className="xo-checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked)
                clearFieldError('consent')
              }}
            />
            <span>
              Я согласен на{' '}
              {inRouter ? (
                <Link to="/privacy" onClick={onClose} className="underline hover:text-[#33394F]">
                  обработку персональных данных
                </Link>
              ) : (
                <a href="/privacy" onClick={onClose} className="underline hover:text-[#33394F]">
                  обработку персональных данных
                </a>
              )}
            </span>
          </label>
          {errors.consent && <p className="xo-field-error">{errors.consent}</p>}
        </div>
      </form>
    </XoModal>
  )
}

export function RegisterModal({ open, onClose }) {
  if (!open) return null
  return <RegisterModalBody onClose={onClose} />
}
