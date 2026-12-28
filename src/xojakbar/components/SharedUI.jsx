import { useEffect, useRef, useState } from 'react'
import {
  FiX,
  FiEye,
  FiEyeOff,
  FiAlertCircle,
  FiCheckCircle,
  FiInfo,
  FiRefreshCw,
} from 'react-icons/fi'

const modalStack = []
let modalSeq = 0
let savedBodyOverflow = null

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled):not([type="hidden"])',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

function getFocusableElements(container) {
  if (!container) return []
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement,
  )
}

export function XoModal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 680,
  children,
  labelledBy = 'xo-modal-title',
}) {
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return undefined

    const modalId = ++modalSeq
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null

    if (modalStack.length === 0) {
      savedBodyOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    modalStack.push(modalId)

    const rafId = window.requestAnimationFrame(() => {
      const panel = panelRef.current
      if (!panel) return
      const focusable = getFocusableElements(panel)
      const firstInput = focusable.find((el) => !el.classList.contains('xo-modal-close'))
      ;(firstInput || focusable[0] || panel).focus()
    })

    const handleKey = (e) => {
      if (modalStack[modalStack.length - 1] !== modalId) return

      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        onCloseRef.current?.()
        return
      }

      if (e.key === 'Tab') {
        const panel = panelRef.current
        if (!panel) return
        const focusable = getFocusableElements(panel)
        if (focusable.length === 0) {
          e.preventDefault()
          panel.focus()
          return
        }
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        const active = document.activeElement
        if (e.shiftKey) {
          if (active === first || !panel.contains(active)) {
            e.preventDefault()
            last.focus()
          }
        } else if (active === last || !panel.contains(active)) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKey, true)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('keydown', handleKey, true)
      const idx = modalStack.lastIndexOf(modalId)
      if (idx !== -1) modalStack.splice(idx, 1)
      if (modalStack.length === 0) {
        document.body.style.overflow = savedBodyOverflow ?? ''
        savedBodyOverflow = null
      }
      if (previousFocus && previousFocus.isConnected) {
        previousFocus.focus()
      }
    }
  }, [open])

  if (!open) return null

  return (
    <div
      className="xo-scope xo-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? labelledBy : undefined}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="xo-modal-panel outline-none"
        style={{ maxWidth: `${maxWidth}px` }}
      >
        <button
          type="button"
          className="xo-modal-close"
          onClick={onClose}
          aria-label="Закрыть окно"
        >
          <FiX size={24} strokeWidth={2.2} />
        </button>

        {title && (
          <h2 id={labelledBy} className="xo-modal-title">
            {title}
          </h2>
        )}
        {subtitle && (
          <div className="mt-2.5 text-center text-[13px] leading-relaxed text-[#33394F]/80 sm:text-[14px]">
            {subtitle}
          </div>
        )}

        <div className={title || subtitle ? 'mt-6' : ''}>{children}</div>
      </div>
    </div>
  )
}

export function XoConfirmModal({
  open,
  title = 'Подтвердите действие',
  message,
  confirmText = 'Подтвердить',
  cancelText = 'Отмена',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <XoModal open={open} onClose={loading ? undefined : onCancel} maxWidth={440} title={title}>
      <p className="text-center text-[14px] leading-relaxed text-[#33394F]/80">{message}</p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          className="xo-btn-secondary w-full sm:w-auto"
          onClick={onCancel}
          disabled={loading}
        >
          {cancelText}
        </button>
        <button
          type="button"
          className={
            variant === 'danger'
              ? 'xo-btn-danger w-full sm:w-auto'
              : 'xo-btn-primary w-full sm:w-auto'
          }
          onClick={onConfirm}
          disabled={loading}
        >
          {loading && <span className="xo-spinner xo-spinner-sm" />}
          {confirmText}
        </button>
      </div>
    </XoModal>
  )
}

export function XoLoader({ label = 'Загрузка…', compact = false }) {
  return (
    <div
      className={`xo-scope flex flex-col items-center justify-center gap-3 text-center ${
        compact ? 'py-8' : 'py-16'
      }`}
      role="status"
      aria-live="polite"
    >
      <span className="xo-spinner" />
      <p className="text-sm font-medium text-[#33394F]/70">{label}</p>
    </div>
  )
}

export function XoErrorState({
  title = 'Не удалось загрузить данные',
  message = 'Проверьте подключение к серверу и попробуйте снова.',
  onRetry,
}) {
  return (
    <div className="xo-scope mx-auto my-8 max-w-md rounded-2xl border border-[#ffe3e3] bg-[#fff5f5] p-6 text-center">
      <FiAlertCircle className="mx-auto mb-3 text-[#e5484d]" size={36} />
      <h3 className="xo-heading text-lg">{title}</h3>
      <p className="mt-2 text-sm text-[#33394F]/70">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="xo-btn-primary mt-5 h-11 px-7 text-xs">
          <FiRefreshCw size={15} />
          Повторить
        </button>
      )}
    </div>
  )
}

export function PasswordInput({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  placeholder = '••••••••',
  error,
  autoComplete,
  disabled = false,
  required = false,
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div>
      {label && (
        <label htmlFor={id} className="xo-label">
          {label}
          {required ? ' *' : ''}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          className={`xo-input pr-11 ${error ? 'xo-input-error' : ''}`}
          aria-invalid={Boolean(error)}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#33394F]/60 transition hover:text-[#33394F]"
          aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
          title={visible ? 'Скрыть пароль' : 'Показать пароль'}
          tabIndex={0}
        >
          {visible ? <FiEyeOff size={18} /> : <FiEye size={18} />}
        </button>
      </div>
      {error && <p className="xo-field-error">{error}</p>}
    </div>
  )
}

export function XoToastContainer({ toasts = [], onDismiss }) {
  if (!toasts.length) return null
  return (
    <div className="xo-scope xo-toast-wrap" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? FiCheckCircle
            : toast.type === 'error'
              ? FiAlertCircle
              : FiInfo
        return (
          <div
            key={toast.id}
            className={`xo-toast ${
              toast.type === 'success'
                ? 'xo-toast-success'
                : toast.type === 'error'
                  ? 'xo-toast-error'
                  : 'xo-toast-info'
            }`}
            role="status"
          >
            <Icon size={17} className="shrink-0" />
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss?.(toast.id)}
              className="rounded p-0.5 opacity-80 transition hover:opacity-100"
              aria-label="Закрыть уведомление"
            >
              <FiX size={15} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
