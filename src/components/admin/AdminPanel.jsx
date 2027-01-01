import { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminAnalytics from './AdminAnalytics.jsx'
import AdminLicenses from './AdminLicenses.jsx'

export function AdminPanel({ licenses, onSaveLicenses }) {
  const [active, setActive] = useState('analytics')

  return (
    <section className="min-h-screen bg-[#f7f7f9] md:flex" style={{ fontFamily: 'Montserrat, Arial, sans-serif' }}>
      <aside className="w-full shrink-0 bg-[#2e3044] p-3 text-white md:min-h-screen md:w-[245px] md:p-4">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-extrabold tracking-tight">Lala admin</h1>
          <Link to="/about" className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] text-white/80 hover:bg-white/20 transition">Сайт ↗</Link>
        </div>
        
        <nav className="space-y-1.5" aria-label="Разделы">
          <button onClick={() => setActive('analytics')} className={`flex w-full items-center justify-between rounded-lg px-3.5 py-3 text-left text-sm transition ${active === 'analytics' ? 'bg-[#ffdb5d] font-bold text-[#2e3044]' : 'text-white hover:bg-white/10'}`}>
            <span>Аналитика</span><span className="text-xs opacity-75">Oqil</span>
          </button>
          <button onClick={() => setActive('licenses')} className={`flex w-full items-center justify-between rounded-lg px-3.5 py-3 text-left text-sm transition ${active === 'licenses' ? 'bg-[#ffdb5d] font-bold text-[#2e3044]' : 'text-white hover:bg-white/10'}`}>
            <span>Лицензии</span><span className="text-xs opacity-75">Oqil</span>
          </button>
        </nav>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        {active === 'analytics' ? <AdminAnalytics /> : <AdminLicenses licenses={licenses} onSave={onSaveLicenses} />}
      </main>
    </section>
  )
}

export default AdminPanel