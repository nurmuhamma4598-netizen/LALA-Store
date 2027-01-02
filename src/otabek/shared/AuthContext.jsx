import { createContext, useContext, useState } from 'react'
import { api } from '../api/client'
import Modal from './Modal'
import { read, write } from './storage'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => read('lala_user', null))
  const [open, setOpen] = useState(false)

  const login = async (email, password) => {
    const list = await api.get(`/users?email=${encodeURIComponent(email)}`)
    const found = list.find((u) => u.email === email && u.password === password && !u.blocked)
    if (!found) return false
    const safe = { id: found.id, name: found.name, role: found.role }
    write('lala_user', safe)
    setUser(safe)
    return true
  }
  const logout = () => { write('lala_user', null); setUser(null) }

  return (
    <AuthContext value={{ user, logout, openLogin: () => setOpen(true) }}>
      {children}
      {open && <LoginModal login={login} onClose={() => setOpen(false)} />}
    </AuthContext>
  )
}

function LoginModal({ login, onClose }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    const form = new FormData(e.currentTarget)
    const email = form.get('email').trim()
    const password = form.get('password')
    if (!email || !password) return setError('Заполните все поля')
    setBusy(true)
    try {
      if (await login(email, password)) return onClose()
      setError('Неверный email или пароль')
    } catch {
      setError('Нет связи с сервером')
    }
    setBusy(false)
  }
  return (
    <Modal title="Вход" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <label className="block text-sm">Email<input name="email" type="email" autoComplete="username" className="field mt-1" /></label>
        <label className="block text-sm">Пароль<input name="password" type="password" autoComplete="current-password" className="field mt-1" /></label>
        {error && <p role="alert" className="text-sm text-coral">{error}</p>}
        <button disabled={busy} className="btn w-full py-3.5">Войти</button>
      </form>
    </Modal>
  )
}
