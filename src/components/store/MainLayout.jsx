// src/components/store/MainLayout.jsx
import { Outlet, Link, useLocation } from 'react-router-dom'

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

export default function MainLayout() {
  const location = useLocation()
  const currentTitle = pageTitles[location.pathname] || 'О компании'

  return (
    <div className="min-h-screen bg-white text-[#33394f]" style={{ fontFamily: 'Montserrat, Arial, sans-serif' }}>
      <div className="w-full bg-[#f4f4f5]">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-xs text-slate-400">
            <Link to="/" className="shrink-0 hover:text-rose-500">Главная</Link>
            <span>›</span>
            <span className="truncate text-slate-500">{currentTitle}</span>
          </div>
          <Link 
            to="/admin" 
            className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:text-rose-600"
          >
            Admin panel ↗
          </Link>
        </div>
      </div>

      <main className="min-h-screen py-4">
        {/* BU JUDA MUHIM: Outlet bo'lmasa sahifalar ochilmaydi */}
        <Outlet />
      </main>
    </div>
  )
}