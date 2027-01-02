import { useRef, useState } from 'react'
import { api } from '../api/client'
import Modal from './Modal'

const FIELDS = [['name', 'Имя', 'text'], ['phone', 'Телефон', 'tel'], ['email', 'E-mail', 'email']]

export default function QuestionModal({ onClose }) {
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const sending = useRef(false)

  const submit = async (e) => {
    e.preventDefault()
    if (sending.current) return
    const values = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, v.trim()]))
    const next = {}
    if (!values.name) next.name = 'Введите имя'
    if (!/^\+?[\d\s()-]+$/.test(values.phone) || values.phone.replace(/\D/g, '').length < 10) next.phone = 'Неверный телефон'
    if (!/^\S+@\S+\.\S+$/.test(values.email)) next.email = 'Неверный email'
    if (!values.text) next.text = 'Напишите вопрос'
    setErrors(next)
    if (Object.keys(next).length) return
    sending.current = true
    setStatus('sending')
    try {
      await api.post('/questions', { ...values, answered: false, createdAt: new Date().toISOString() })
      setStatus('done')
    } catch {
      setStatus('error')
    }
    sending.current = false
  }

  if (status === 'done') return <Modal title="Задать вопрос" onClose={onClose}><p role="status" className="py-6 text-center">Спасибо, мы ответим!</p></Modal>
  return (
    <Modal title="Задать вопрос" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {FIELDS.map(([name, label, type]) => (
          <label key={name} className="block text-sm">{label}
            <input name={name} type={type} aria-invalid={Boolean(errors[name])} className="field mt-1" />
            {errors[name] && <span role="alert" className="text-coral">{errors[name]}</span>}
          </label>
        ))}
        <label className="block text-sm">Вопрос
          <textarea name="text" rows="4" aria-invalid={Boolean(errors.text)} className="field mt-1" />
          {errors.text && <span role="alert" className="text-coral">{errors.text}</span>}
        </label>
        {status === 'error' && <p role="alert" className="text-sm text-coral">Не удалось отправить. Попробуйте ещё раз.</p>}
        <button disabled={status === 'sending'} className="btn w-full py-3.5">Отправить</button>
      </form>
    </Modal>
  )
}
