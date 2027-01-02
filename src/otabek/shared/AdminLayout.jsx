import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'
import Icon from './Icons'

const MENU = [
  ['', 'Analitika', 'Oqil'], ['products', 'Mahsulotlar', 'Otabek'], ['categories', 'Kategoriyalar', 'Jovohir'],
  ['collections', 'Podborkalar', 'Jasur'], ['banner', 'Banner', 'Jasur'], ['promos', 'Promokodlar', 'Jasur'],
  ['orders', 'Buyurtmalar', 'Sayid'], ['users', 'Foydalanuvchilar', 'Xojakbar'], ['settings', 'Sozlamalar', 'Baxtiyor'],
  ['news', 'Yangiliklar', 'Abbos'], ['reviews', 'Sharhlar', 'Abbos'], ['questions', 'Savollar', 'Abbos'],
  ['subscribers', 'Obunachilar', 'Baxtiyor'], ['licenses', 'Litsenziyalar', 'Oqil'],
]

export default function AdminLayout() {
  const { user, openLogin, logout } = useAuth()
  const [open, setOpen] = useState(false)
  if (user?.role !== 'admin') {
    return (
      <main className="grid min-h-dvh place-content-center gap-5 p-5 text-center">
        <h1 className="font-title text-2xl font-bold">Bu bo'limga faqat admin kiradi</h1>
        <button type="button" onClick={openLogin} className="btn px-8 py-3">Войти</button>
        <Link to="/" className="text-muted underline">Saytga qaytish</Link>
      </main>
    )
  }
  return (
    <div className="min-h-dvh lg:flex">
      <aside className="bg-navy p-3 text-white lg:w-64 lg:shrink-0">
        <div className="flex items-center justify-between px-3 py-2">
          <b className="font-title text-xl">Lala admin</b>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menyu" className="lg:hidden"><Icon name={open ? 'close' : 'menu'} /></button>
        </div>
        <nav className={`mt-2 space-y-1 ${open ? '' : 'max-lg:hidden'}`}>
          {MENU.map(([path, label]) => (
            <NavLink key={path} to={`/admin/${path}`} end={!path} onClick={() => setOpen(false)} className={({ isActive }) => `block rounded-lg px-3 py-2.5 ${isActive ? 'bg-sun font-bold text-navy' : 'hover:bg-white/10'}`}>{label}</NavLink>
          ))}
          <Link to="/" className="mt-4 block px-3 py-2 text-white/70">← Saytga</Link>
          <button type="button" onClick={logout} className="px-3 py-2 text-white/70">Chiqish</button>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 lg:p-8"><Outlet /></main>
    </div>
  )
}

export function AdminStub({ path }) {
  const [, label, owner] = MENU.find((m) => m[0] === path)
  return <p className="py-20 text-center text-muted"><b className="text-navy">{label}</b> — bu bo'limni {owner} qiladi</p>
}
export const STUB_PATHS = MENU.map((m) => m[0]).filter((p) => !['products', 'reviews'].includes(p))
