import { useRef, useState } from 'react'
import { FiLogOut, FiUser, FiKey } from 'react-icons/fi'
import { useAuth } from '../context/useAuth.js'
import { PasswordInput, XoModal } from './SharedUI.jsx'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isValidPhone(value) {
  const digits = value.replace(/\D+/g, '')
  return digits.length >= 9 && digits.length <= 15
}

function ProfileModalBody({ user, onClose, initialTab = 'profile' }) {
  const { updateProfile, logout } = useAuth()
  const [tab, setTab] = useState(initialTab)

  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [address, setAddress] = useState(user?.address || '')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')

  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const lockRef = useRef(false)

  const clearErr = (field) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: '' } : prev))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (lockRef.current || submitting || !user) return
    setFormError('')

    const next = {}
    if (tab === 'profile') {
      if (!name.trim()) next.name = 'Введите фамилию, имя и отчество'
      if (!email.trim()) next.email = 'Введите E-mail'
      else if (!EMAIL_RE.test(email.trim())) next.email = 'Некорректный формат E-mail'
      if (!phone.trim()) next.phone = 'Введите телефон'
      else if (!isValidPhone(phone.trim())) next.phone = 'Некорректный номер телефона'
    } else {
      if (!currentPassword) next.currentPassword = 'Введите текущий пароль'
      if (!newPassword) next.newPassword = 'Введите новый пароль'
      else if (newPassword.length < 6) next.newPassword = 'Длина пароля не менее 6 символов'
      if (!confirmNewPassword) next.confirmNewPassword = 'Подтвердите новый пароль'
      else if (confirmNewPassword !== newPassword)
        next.confirmNewPassword = 'Пароли не совпадают'
    }

    setErrors(next)
    if (Object.keys(next).length > 0) return

    lockRef.current = true
    setSubmitting(true)
    try {
      if (tab === 'profile') {
        await updateProfile({ name, email, phone, address })
      } else {
        await updateProfile({ currentPassword, newPassword })
        setCurrentPassword('')
        setNewPassword('')
        setConfirmNewPassword('')
      }
      onClose?.()
    } catch (err) {
      if (err?.field) {
        setErrors((prev) => ({ ...prev, [err.field]: err.message }))
      } else {
        setFormError(err?.message || 'Не удалось сохранить изменения')
      }
    } finally {
      lockRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <XoModal
      open
      onClose={onClose}
      title="Профиль пользователя"
      subtitle={
        tab === 'password'
          ? 'Длина пароля не менее 6 символов'
          : 'Редактирование контактных данных'
      }
      maxWidth={560}
      labelledBy="xo-profile-title"
    >
      <div className="mx-auto max-w-[400px]">
        <div
          className="mb-5 grid grid-cols-2 gap-1.5 rounded-full bg-[#f3f4f6] p-1"
          role="tablist"
          aria-label="Настройки профиля"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'profile'}
            onClick={() => {
              setTab('profile')
              setErrors({})
              setFormError('')
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
              tab === 'profile'
                ? 'bg-white text-[#33394F] shadow-sm'
                : 'text-[#33394F]/65 hover:text-[#33394F]'
            }`}
          >
            <FiUser size={14} />
            Личные данные
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'password'}
            onClick={() => {
              setTab('password')
              setErrors({})
              setFormError('')
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold transition ${
              tab === 'password'
                ? 'bg-white text-[#33394F] shadow-sm'
                : 'text-[#33394F]/65 hover:text-[#33394F]'
            }`}
          >
            <FiKey size={14} />
            Сменить пароль
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div
              className="rounded-lg border border-[#ffc9c9] bg-[#fff5f5] px-4 py-2.5 text-sm text-[#c92a2a]"
              role="alert"
            >
              {formError}
            </div>
          )}

          {tab === 'profile' ? (
            <>
              <div>
                <label htmlFor="xo-prof-name" className="xo-label">
                  Фамилия Имя Отчество*
                </label>
                <input
                  id="xo-prof-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    clearErr('name')
                  }}
                  placeholder="Иванов Иван Иванович"
                  className={`xo-input ${errors.name ? 'xo-input-error' : ''}`}
                />
                {errors.name && <p className="xo-field-error">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="xo-prof-email" className="xo-label">
                  E-mail*
                </label>
                <input
                  id="xo-prof-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    clearErr('email')
                  }}
                  placeholder="ivanov@gmail.com"
                  className={`xo-input ${errors.email ? 'xo-input-error' : ''}`}
                />
                {errors.email && <p className="xo-field-error">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="xo-prof-phone" className="xo-label">
                  Телефон*
                </label>
                <input
                  id="xo-prof-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value)
                    clearErr('phone')
                  }}
                  placeholder="+7 (xxx) xxx-xx-xx"
                  className={`xo-input ${errors.phone ? 'xo-input-error' : ''}`}
                />
                {errors.phone && <p className="xo-field-error">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="xo-prof-address" className="xo-label">
                  Адрес доставки
                </label>
                <input
                  id="xo-prof-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Город, улица, дом, квартира"
                  className="xo-input"
                />
              </div>
            </>
          ) : (
            <>
              <input
                type="text"
                name="username"
                autoComplete="username"
                value={user?.email || ''}
                readOnly
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
              />
              <PasswordInput
                id="xo-prof-cur-pass"
                name="currentPassword"
                label="Текущий пароль"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value)
                  clearErr('currentPassword')
                }}
                placeholder="Введите текущий пароль"
                error={errors.currentPassword}
              />

              <PasswordInput
                id="xo-prof-new-pass"
                name="newPassword"
                label="Новый пароль"
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value)
                  clearErr('newPassword')
                }}
                placeholder="Минимум 6 символов"
                error={errors.newPassword}
              />

              <PasswordInput
                id="xo-prof-confirm-pass"
                name="confirmNewPassword"
                label="Подтверждение нового пароля"
                required
                autoComplete="new-password"
                value={confirmNewPassword}
                onChange={(e) => {
                  setConfirmNewPassword(e.target.value)
                  clearErr('confirmNewPassword')
                }}
                placeholder="Повторите новый пароль"
                error={errors.confirmNewPassword}
              />
            </>
          )}

          <div className="pt-2 text-center">
            <button
              type="submit"
              disabled={submitting}
              className="xo-btn-primary w-full sm:w-auto sm:min-w-[260px]"
            >
              {submitting && <span className="xo-spinner xo-spinner-sm" />}
              Сохранить изменения
            </button>
          </div>
        </form>

        <div className="mt-5 border-t border-[#eef0f3] pt-4 text-center">
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#c92a2a] transition hover:opacity-80"
          >
            <FiLogOut size={15} />
            Выйти из аккаунта
          </button>
        </div>
      </div>
    </XoModal>
  )
}

export function ProfileModal({ open, onClose, initialTab = 'profile' }) {
  const { user } = useAuth()
  if (!open || !user) return null
  return (
    <ProfileModalBody
      key={`${user.id}-${initialTab}`}
      user={user}
      initialTab={initialTab}
      onClose={onClose}
    />
  )
}
