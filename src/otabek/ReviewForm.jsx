import { useEffect, useRef, useState } from 'react'
import { api } from './api/client'
import { imageUrl } from './imageUrl'
import Icon from './shared/Icons'

// Kompyuterda sahifa ichida, telefonda butun ekranli oyna (Figma «Оставить отзыв мобильная»)
export default function ReviewForm({ product, onClose }) {
  const [form, setForm] = useState({ name: '', rating: 0, text: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | done | error
  const sending = useRef(false)
  const close = useRef(onClose)
  const first = useRef(null)
  useEffect(() => { close.current = onClose })

  useEffect(() => {
    first.current?.focus()
    const phone = window.matchMedia('(max-width: 47.99rem)')
    const lock = () => { document.body.style.overflow = phone.matches ? 'hidden' : '' }
    const onKey = (e) => e.key === 'Escape' && close.current()
    lock()
    phone.addEventListener('change', lock)
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      phone.removeEventListener('change', lock)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    if (sending.current) return // ikki marta bosilsa ham bitta sharh ketadi
    const name = form.name.trim()
    const text = form.text.trim()
    const next = {}
    if (!name) next.name = 'Введите имя'
    if (!form.rating) next.rating = 'Поставьте оценку'
    if (!text) next.text = 'Напишите отзыв'
    setErrors(next)
    if (Object.keys(next).length) return
    sending.current = true
    setStatus('sending')
    try {
      await api.post('/reviews', { productId: product.id, name, text, rating: form.rating, approved: false, reply: '', createdAt: new Date().toISOString() })
      setStatus('done')
    } catch {
      setStatus('error')
    }
    sending.current = false
  }

  return (
    <div className="max-md:fixed max-md:inset-0 max-md:z-40 max-md:overflow-y-auto max-md:bg-white max-md:px-3.5 max-md:pb-8 md:mt-6 md:max-w-[1000px]">
      <div className="flex items-center justify-center py-5 md:hidden">
        <button type="button" onClick={onClose} aria-label="Закрыть" className="absolute left-3 p-1"><Icon name="close" size={28} /></button>
        <h2 className="font-title text-2xl font-bold">Оставить отзыв</h2>
      </div>
      <div className="mb-8 md:hidden">
        {product.images[0] && <img src={imageUrl(product.images[0])} alt="" className="aspect-[346/264] w-full rounded object-cover" />}
        <p className="mx-auto mt-4 max-w-64 text-center font-title text-xl font-bold leading-6">{product.name}</p>
      </div>

      {status === 'done' ? (
        <div className="space-y-5 max-md:text-center">
          <p role="status" className="text-lg">Спасибо! Отзыв появится после проверки.</p>
          <button type="button" onClick={onClose} className="btn px-9 py-3 text-xs">Закрыть</button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <input ref={first} value={form.name} onChange={(e) => set('name', e.target.value)} maxLength={60} placeholder="Ваше имя" aria-label="Ваше имя" aria-invalid={Boolean(errors.name)} className="field md:max-w-sm" />
            <FieldError text={errors.name} />
          </div>
          <div>
            <div role="radiogroup" aria-label="Оценка" className="flex items-center gap-1 max-md:justify-center">
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className={`text-3xl leading-none has-focus-visible:outline-2 ${n <= form.rating ? 'text-sun' : 'text-[#d5d6dc]'}`}>
                  <input type="radio" name="rating" value={n} checked={form.rating === n} onChange={() => set('rating', n)} aria-label={`${n} из 5`} className="sr-only" />★
                </label>
              ))}
            </div>
            <FieldError text={errors.rating} />
          </div>
          <div>
            <textarea value={form.text} onChange={(e) => set('text', e.target.value)} maxLength={1000} rows="6" placeholder="Текст вашего отзыва" aria-label="Текст вашего отзыва" aria-invalid={Boolean(errors.text)} className="field resize-y rounded-none" />
            <FieldError text={errors.text} />
          </div>
          {status === 'error' && <p role="alert" className="text-sm text-coral">Не удалось отправить. Попробуйте ещё раз.</p>}
          <button disabled={status === 'sending'} className="btn h-11 px-14 text-base max-md:mx-auto max-md:flex md:text-xs">Отправить</button>
        </form>
      )}
    </div>
  )
}

function FieldError({ text }) {
  return text ? <p role="alert" className="mt-1 text-sm text-coral">{text}</p> : null
}
