import { useEffect, useRef, useState } from 'react'
import { useInRouterContext, Link } from 'react-router-dom'
import { FiCheckCircle } from 'react-icons/fi'
import {
  deleteSubscriber,
  getSubscribers,
  upsertSubscriber,
} from '../api/xojakbarApi.js'
import { useAuth } from '../context/useAuth.js'
import { EMAIL_RE } from '../utils/validation.js'
import { XoModal } from './SharedUI.jsx'

function SubscriptionsModalBody({ user, onClose }) {
  const inRouter = useInRouterContext()
  const { logout, showToast } = useAuth()

  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [formatText, setFormatText] = useState(true)
  const [formatHtml, setFormatHtml] = useState(true)
  const [topicNews, setTopicNews] = useState(true)
  const [consent, setConsent] = useState(true)
  const [existingSub, setExistingSub] = useState(null)
  const [loadingSub, setLoadingSub] = useState(Boolean(user?.email))

  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const lockRef = useRef(false)

  useEffect(() => {
    const defaultName = user?.name || ''
    const defaultEmail = user?.email || ''
    if (!defaultEmail) return undefined

    let cancelled = false
    async function loadSub() {
      try {
        const list = await getSubscribers()
        const found = list.find(
          (s) => String(s.email).toLowerCase() === defaultEmail.toLowerCase(),
        )
        if (!cancelled) {
          setExistingSub(found || null)
          if (found) {
            setName(found.name || defaultName)
            setFormatText((found.format || ['text', 'html']).includes('text'))
            setFormatHtml((found.format || ['text', 'html']).includes('html'))
            setTopicNews((found.topics || ['news']).includes('news'))
          }
        }
      } catch {
        if (!cancelled) setExistingSub(null)
      } finally {
        if (!cancelled) setLoadingSub(false)
      }
    }

    loadSub()
    return () => {
      cancelled = true
    }
  }, [user])

  const validate = () => {
    const next = {}
    if (!name.trim()) next.name = 'Введите ваше имя'
    if (!email.trim()) next.email = 'Введите E-mail'
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Некорректный формат E-mail'
    if (!formatText && !formatHtml) next.format = 'Выберите хотя бы один формат'
    if (!topicNews) next.topics = 'Выберите хотя бы одну рубрику подписки'
    if (!consent) next.consent = 'Необходимо согласие на обработку персональных данных'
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
      const format = [formatText ? 'text' : null, formatHtml ? 'html' : null].filter(Boolean)
      const topics = [topicNews ? 'news' : null].filter(Boolean)
      const saved = await upsertSubscriber({ name, email, format, topics })
      setExistingSub(saved)
      showToast('Подписка сохранена!', 'success')
    } catch (err) {
      setFormError(err?.message || 'Не удалось сохранить подписку')
    } finally {
      lockRef.current = false
      setSubmitting(false)
    }
  }

  const handleUnsubscribe = async () => {
    if (!existingSub || lockRef.current || submitting) return
    lockRef.current = true
    setSubmitting(true)
    try {
      await deleteSubscriber(existingSub.id)
      setExistingSub(null)
      showToast('Вы отписались от рассылки', 'info')
    } catch (err) {
      setFormError(err?.message || 'Не удалось отписаться')
    } finally {
      lockRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <XoModal
      open
      onClose={onClose}
      title="Ваши подписки"
      subtitle={
        <span>
          Адрес подписки будет принадлежать пользователю
          {user ? `: ${user.name}` : ''}
        </span>
      }
      maxWidth={680}
      labelledBy="xo-sub-title"
    >
      <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-[540px]">
        {existingSub && !loadingSub && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#b2f2bb] bg-[#ebfbee] px-4 py-2.5 text-sm text-[#2b8a3e]">
            <span className="inline-flex items-center gap-2 font-medium">
              <FiCheckCircle size={16} />
              Подписка активна для {existingSub.email}
            </span>
            <button
              type="button"
              onClick={handleUnsubscribe}
              disabled={submitting}
              className="text-xs font-semibold text-[#c92a2a] underline hover:opacity-80"
            >
              Отписаться
            </button>
          </div>
        )}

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
            <label htmlFor="xo-sub-name" className="xo-label">
              Ваше имя
            </label>
            <input
              id="xo-sub-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (errors.name) setErrors((p) => ({ ...p, name: '' }))
              }}
              placeholder="Иванов Иван Иванович"
              className={`xo-input ${errors.name ? 'xo-input-error' : ''}`}
            />
            {errors.name && <p className="xo-field-error">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="xo-sub-email" className="xo-label">
              Почта
            </label>
            <input
              id="xo-sub-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (errors.email) setErrors((p) => ({ ...p, email: '' }))
              }}
              placeholder="ivanov@gmail.com"
              className={`xo-input ${errors.email ? 'xo-input-error' : ''}`}
            />
            {errors.email && <p className="xo-field-error">{errors.email}</p>}
          </div>
        </div>

        <p className="mt-4 text-[12px] leading-relaxed text-[#33394F]/70">
          После добавления или изменения адреса на почту будет отправлен код подтверждения.
          Подписка активируется после подтверждения адреса.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="xo-label mb-2">Предпочтительный формат</p>
            <div className="flex flex-col gap-2.5">
              <label className="xo-checkbox-label">
                <input
                  type="checkbox"
                  className="xo-checkbox"
                  checked={formatText}
                  onChange={(e) => {
                    setFormatText(e.target.checked)
                    if (errors.format) setErrors((p) => ({ ...p, format: '' }))
                  }}
                />
                <span>Текст</span>
              </label>
              <label className="xo-checkbox-label">
                <input
                  type="checkbox"
                  className="xo-checkbox"
                  checked={formatHtml}
                  onChange={(e) => {
                    setFormatHtml(e.target.checked)
                    if (errors.format) setErrors((p) => ({ ...p, format: '' }))
                  }}
                />
                <span>HTML</span>
              </label>
            </div>
            {errors.format && <p className="xo-field-error">{errors.format}</p>}
          </div>

          <div>
            <p className="xo-label mb-2">Рубрики подписки*</p>
            <label className="xo-checkbox-label">
              <input
                type="checkbox"
                className="xo-checkbox"
                checked={topicNews}
                onChange={(e) => {
                  setTopicNews(e.target.checked)
                  if (errors.topics) setErrors((p) => ({ ...p, topics: '' }))
                }}
              />
              <span>Новости магазина</span>
            </label>
            {errors.topics && <p className="xo-field-error">{errors.topics}</p>}
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <button
            type="submit"
            disabled={submitting}
            className="xo-btn-primary w-full sm:w-auto sm:min-w-[230px]"
          >
            {submitting && <span className="xo-spinner xo-spinner-sm" />}
            {existingSub ? 'Сохранить подписку' : 'Подписаться'}
          </button>

          <button
            type="button"
            onClick={() => logout({ reopenLogin: true })}
            className="xo-link"
          >
            Сменить пользователя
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
                if (errors.consent) setErrors((p) => ({ ...p, consent: '' }))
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

export function SubscriptionsModal({ open, onClose }) {
  const { user } = useAuth()
  if (!open) return null
  return <SubscriptionsModalBody key={user?.id || 'guest'} user={user} onClose={onClose} />
}
