import { useRef, useState } from 'react'
import { useAuth } from '../context/useAuth.js'
import { PasswordInput, XoModal } from './SharedUI.jsx'

function LoginModalBody({ onClose }) {
  const { login, openRegister } = useAuth()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const lockRef = useRef(false)

  const validate = () => {
    const next = {}
    if (!identifier.trim()) {
      next.identifier = 'Введите E-mail или телефон'
    }
    if (!password) {
      next.password = 'Введите пароль'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (lockRef.current || submitting) return
    setFormError('')
    if (!validate()) return

    lockRef.current = true
    setSubmitting(true)
    try {
      await login({ identifier, password, remember })
      setIdentifier('')
      setPassword('')
    } catch (err) {
      setFormError(err?.message || 'Ошибка входа. Попробуйте ещё раз.')
    } finally {
      lockRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <XoModal open onClose={onClose} title="Вход" maxWidth={680} labelledBy="xo-login-title">
      <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-[540px]">
        {formError && (
          <div
            className="mb-4 rounded-lg border border-[#ffc9c9] bg-[#fff5f5] px-4 py-2.5 text-sm text-[#c92a2a]"
            role="alert"
          >
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="xo-login-id" className="xo-label">
              Логин *
            </label>
            <input
              id="xo-login-id"
              name="identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value)
                if (errors.identifier) setErrors((prev) => ({ ...prev, identifier: '' }))
              }}
              placeholder="ivanov@gmail.com"
              className={`xo-input ${errors.identifier ? 'xo-input-error' : ''}`}
              aria-invalid={Boolean(errors.identifier)}
            />
            {errors.identifier && <p className="xo-field-error">{errors.identifier}</p>}
          </div>

          <PasswordInput
            id="xo-login-password"
            name="password"
            label="Пароль"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (errors.password) setErrors((prev) => ({ ...prev, password: '' }))
            }}
            placeholder="Введите пароль"
            error={errors.password}
          />
        </div>

        <div className="mt-4">
          <label className="xo-checkbox-label">
            <input
              type="checkbox"
              className="xo-checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Запомнить меня</span>
          </label>
        </div>

        <div className="mt-7 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <button
            type="submit"
            disabled={submitting}
            className="xo-btn-primary w-full sm:w-auto sm:min-w-[230px]"
          >
            {submitting && <span className="xo-spinner xo-spinner-sm" />}
            Войти
          </button>

          <button type="button" onClick={openRegister} className="xo-link">
            Нет аккаунта?
          </button>
        </div>
      </form>
    </XoModal>
  )
}

export function LoginModal({ open, onClose }) {
  if (!open) return null
  return <LoginModalBody onClose={onClose} />
}
