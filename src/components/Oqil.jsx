import { useState } from 'react'
import AdminPanel from './admin/AdminPanel.jsx'
import DeliveryPage, { PublicLicenses } from './store/DeliveryPages.jsx'
import FaqLandingBlock from './store/FaqLandingBlock.jsx'
import InfoPages from './store/InfoPages.jsx'

const pageTitles = {
  about: 'О компании', 
  payment: 'Условия оплаты и возврата',
  'delivery-terms': 'Условия доставки', 
  howto: 'Как купить',
  licenses: 'Лицензии', 
  delivery: 'Доставка', 
  faq: 'Частые вопросы',
  privacy: 'Политика конфиденциальности', 
  admin: 'Панель магазина',
  news: 'Новости', 
  reviews: 'Отзывы', 
  contacts: 'Контакты',
}

const initialLicenses = [
  { id: 'doc-1', title: 'Регистрационные документы', description: 'Сведения о государственной регистрации магазина.', published: true },
  { id: 'doc-2', title: 'Политика конфиденциальности', description: 'Как мы обрабатываем и защищаем ваши данные.', published: true },
  { id: 'doc-3', title: 'Публичная оферта', description: 'Условия оформления и покупки товаров.', published: true },
]

function loadLicenses() {
  try {
    const saved = JSON.parse(localStorage.getItem('lala_store_licenses') || 'null')
    return Array.isArray(saved) ? saved : initialLicenses
  } catch { return initialLicenses }
}

export default function Oqil() {
  const [page, setPage] = useState(() => {
    return window.location.hash ? window.location.hash.slice(1) : 'about'
  })
  const [licenses, setLicenses] = useState(loadLicenses)

  const go = (id) => { 
    setPage(id)
    window.history.replaceState(null, '', '#' + id)
    window.scrollTo({ top: 0, behavior: 'smooth' }) 
  }

  const saveLicenses = (next) => { 
    setLicenses(next)
    localStorage.setItem('lala_store_licenses', JSON.stringify(next)) 
  }

  const title = pageTitles[page] || pageTitles.about

  return (
    <div className="min-h-screen bg-white text-[#33394f]" style={{ fontFamily: 'Montserrat, Arial, sans-serif' }}>
      <main className="min-h-screen">
        <div className="w-full bg-[#f4f4f5]">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2 text-xs text-slate-400">
              <button onClick={() => go('about')} className="shrink-0 hover:text-rose-500">Главная</button>
              <span>›</span>
              <span className="truncate text-slate-500">{title}</span>
            </div>
            <button 
              onClick={() => go(page === 'admin' ? 'about' : 'admin')} 
              className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:text-rose-600"
            >
              {page === 'admin' ? 'Сайт ↗' : 'Admin panel ↗'}
            </button>
          </div>
        </div>

        {page === 'admin' ? (
          <AdminPanel onExit={() => go('about')} licenses={licenses} onSaveLicenses={saveLicenses} />
        ) : page === 'licenses' ? (
          <PublicLicenses licenses={licenses} go={go} />
        ) : page === 'delivery' ? (
          <DeliveryPage go={go} />
        ) : page === 'faq' ? (
          <FaqLandingBlock />
        ) : (
          <InfoPages page={page} go={go} />
        )}
      </main>
    </div>
  )
}