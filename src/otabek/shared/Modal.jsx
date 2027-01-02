import { useEffect, useRef } from 'react'
import Icon from './Icons'

export default function Modal({ title, onClose, children, wide = false }) {
  const box = useRef(null)
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })

  useEffect(() => {
    const before = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    box.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') close.current()
      if (e.key !== 'Tab') return
      const items = box.current.querySelectorAll('button:not(:disabled), a[href], input, select, textarea')
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      before?.focus?.()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/60 p-3.5" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} className={`relative w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} rounded-md bg-white p-5 outline-none md:p-9`}>
        <button type="button" onClick={onClose} aria-label="Закрыть" className="absolute right-4 top-4 p-1"><Icon name="close" size={20} /></button>
        <h2 className="mb-5 px-8 text-center font-title text-2xl font-bold">{title}</h2>
        {children}
      </div>
    </div>
  )
}
