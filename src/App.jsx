import { BrowserRouter, Routes, Route, Navigate, Link, Outlet, useLocation } from 'react-router-dom'
import { useState } from 'react'
import InfoPages from './components/store/InfoPages.jsx'
import DeliveryPage, { PublicLicenses } from './components/store/DeliveryPages.jsx'
import FaqLandingBlock from './components/store/FaqLandingBlock.jsx'
import AdminPanel from './components/admin/AdminPanel.jsx'

const defaultLicenses = [
  { id: 'doc-1', title: 'Регистрационные документы ООО "СБВ ГРУПП"', description: 'Сведения о государственной регистрации и реквизиты магазина Lalastore.', image: '', published: true },
  { id: 'doc-2', title: 'Сертификат соответствия детской одежды', description: 'ГОСТ Р ИСО 9001-2015, сертификация боди, песочников и комбинезонов.', image: '', published: true },
  { id: 'doc-3', title: 'Публичная оферта', description: 'Условия оформления, оплаты и доставки товаров.', image: '', published: true },
]

function loadLicenses() {
  try {
    const saved = JSON.parse(localStorage.getItem('lala_store_licenses'))
    return Array.isArray(saved) ? saved : defaultLicenses
  } catch {
    return defaultLicenses
  }
}

const pageTitles = {
  '/': 'О компании',
  '/about': 'О компании',
  '/payment': 'Условия оплаты и возврата',
  '/delivery-terms': 'Условия доставки',
  '/howto': 'Как купить',
  '/licenses': 'Лицензии',
  '/delivery': 'Доставка',
  '/faq': 'Частые вопросы',
  '/privacy': 'Политика конфиденциальности',
  '/news': 'Новости',
  '/reviews': 'Отзывы',
  '/contacts': 'Контакты',
}

function MainLayout() {
  const location = useLocation()
  const currentTitle = pageTitles[location.pathname] || 'О компании'

  return (
    <div className="min-h-screen bg-white text-[#33394f]" style={{ fontFamily: 'Montserrat, Arial, sans-serif' }}>
      <header className="w-full bg-[#f4f4f5] border-b border-slate-200">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link to="/about" className="text-slate-700 hover:text-rose-500">Главная</Link>
            <Link to="/delivery" className="text-slate-700 hover:text-rose-500">Доставка</Link>
            <Link to="/faq" className="text-slate-700 hover:text-rose-500">FAQ</Link>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="hidden sm:inline">›</span>
            <span className="truncate text-slate-500 font-medium">{currentTitle}</span>
          </div>
          <Link to="/admin" className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:text-rose-600">
            Admin panel ↗
          </Link>
        </div>
      </header>

      <main className="min-h-screen">
        <Outlet />
      </main>
    </div>
  )
}

export function App() {
  const [licenses, setLicenses] = useState(loadLicenses)

  const saveLicenses = (next) => {
    setLicenses(next)
    localStorage.setItem('lala_store_licenses', JSON.stringify(next))
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/about" replace />} />
          <Route path="about" element={<InfoPages page="about" />} />
          <Route path="payment" element={<InfoPages page="payment" />} />
          <Route path="delivery-terms" element={<InfoPages page="delivery-terms" />} />
          <Route path="delivery" element={<DeliveryPage />} />
          <Route path="howto" element={<InfoPages page="howto" />} />
          <Route path="licenses" element={<PublicLicenses licenses={licenses} />} />
          <Route path="faq" element={<FaqLandingBlock />} />
          <Route path="privacy" element={<InfoPages page="privacy" />} />
          <Route path="news" element={<InfoPages page="news" />} />
          <Route path="reviews" element={<InfoPages page="reviews" />} />
          <Route path="contacts" element={<InfoPages page="contacts" />} />
        </Route>

        <Route path="admin" element={<AdminPanel licenses={licenses} onSaveLicenses={saveLicenses} />} />
        <Route path="*" element={<Navigate to="/about" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App