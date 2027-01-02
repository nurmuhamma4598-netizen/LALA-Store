import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

const ToastContext = createContext(() => {})
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }) {
  const [text, setText] = useState('')
  const timer = useRef()
  const show = useCallback((message) => {
    clearTimeout(timer.current)
    setText(message)
    timer.current = setTimeout(() => setText(''), 3000)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 top-5 z-[60] flex justify-center px-4">
        {text && <span className="rounded-full bg-navy px-6 py-3 text-sm text-white shadow-lg">{text}</span>}
      </div>
    </ToastContext>
  )
}
