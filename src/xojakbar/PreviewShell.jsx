import { useEffect, useRef, useState } from 'react'
import { HashRouter, Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import {
  FiHeart,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
  FiShield,
  FiKey,
  FiMail,
  FiShoppingBag,
  FiPackage,
  FiClock,
  FiMapPin,
  FiRotateCcw,
  FiUsers,
  FiBarChart2,
  FiGrid,
  FiTag,
  FiSettings,
  FiCheck,
} from 'react-icons/fi'
import {
  AuthModals,
  AuthProvider,
  AdminUsersPage,
  FavoriteButton,
  FavoritesPage,
  LandingRegisterBlock,
  RequireAuth,
  XoErrorState,
  XoLoader,
  useAuth,
  xojakbarApi,
} from './index.js'

function BrandLogo() {
  return (
    <Link to="/catalog" className="inline-flex items-center gap-2.5 text-[#33394F]">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f7d05e] text-[#483710] shadow-sm">
        <FiShoppingBag size={20} />
      </span>
      <span className="leading-none">
        <span className="xo-heading block text-lg tracking-wide">LALA</span>
        <span className="xo-heading block text-sm tracking-[0.18em] text-[#33394F]/80">
          STORE
        </span>
      </span>
    </Link>
  )
}

function Header() {
  const {
    user,
    wishlistCount,
    openLogin,
    openRegister,
    openProfile,
    openSubscriptions,
    logout,
  } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropRef = useRef(null)

  useEffect(() => {
    const onDocClick = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const navLinkCls = ({ isActive }) =>
    `rounded-full px-3.5 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-[#fff8dc] text-[#33394F]'
        : 'text-[#33394F]/70 hover:bg-[#f3f4f6] hover:text-[#33394F]'
    }`

  return (
    <header className="xo-scope sticky top-0 z-50 border-b border-[#eef0f3] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#33394F] hover:bg-[#f3f4f6] md:hidden"
            aria-label="Меню"
          >
            {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
          <BrandLogo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Основная навигация">
            <NavLink to="/catalog" className={navLinkCls}>
              Каталог
            </NavLink>
            <NavLink to="/landing" className={navLinkCls}>
              Акции
            </NavLink>
            <NavLink to="/cabinet" className={navLinkCls}>
              Кабинет
            </NavLink>
            <NavLink to="/admin/users" className={navLinkCls}>
              Админ
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/favorites"
            className="relative inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-[#33394F] transition hover:bg-[#f3f4f6]"
            aria-label="Избранное"
          >
            <FiHeart size={20} className={wishlistCount > 0 ? 'text-[#e5484d]' : ''} />
            <span className="hidden sm:inline">Избранное</span>
            {wishlistCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#e5484d] px-1.5 text-[11px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          {!user ? (
            <button
              type="button"
              onClick={openLogin}
              className="xo-btn-primary h-10 px-4 text-xs sm:px-5"
            >
              <FiUser size={15} />
              <span>Войти</span>
            </button>
          ) : (
            <div className="relative" ref={dropRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#eef0f3] bg-[#fafafa] px-3 text-sm font-semibold text-[#33394F] transition hover:bg-[#f3f4f6]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f7d05e] text-xs font-bold text-[#483710]">
                  {String(user.name || 'U').charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-[130px] truncate sm:inline">
                  {user.name.split(' ')[0]}
                </span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#eef0f3] bg-white p-2 shadow-xl">
                  <div className="border-b border-[#eef0f3] px-3 py-2">
                    <p className="truncate text-sm font-bold text-[#33394F]">{user.name}</p>
                    <p className="truncate text-xs text-[#33394F]/55">{user.email}</p>
                  </div>
                  <div className="mt-1 space-y-0.5 text-sm">
                    <Link
                      to="/cabinet"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 hover:bg-[#f3f4f6]"
                    >
                      <FiUser size={15} /> Личный кабинет
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false)
                        openProfile()
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-[#f3f4f6]"
                    >
                      <FiSettings size={15} /> Профиль
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false)
                        openSubscriptions()
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left hover:bg-[#f3f4f6]"
                    >
                      <FiMail size={15} /> Подписки
                    </button>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin/users"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 font-semibold text-[#7c5800] hover:bg-[#fff8dc]"
                      >
                        <FiShield size={15} /> Админ-панель
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false)
                        logout()
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[#c92a2a] hover:bg-[#fff5f5]"
                    >
                      <FiLogOut size={15} /> Выйти
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-[#eef0f3] bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {[
              { to: '/catalog', label: 'Каталог' },
              { to: '/favorites', label: `Избранное (${wishlistCount})` },
              { to: '/landing', label: 'Акции (Landing)' },
              { to: '/cabinet', label: 'Личный кабинет' },
              { to: '/admin/users', label: 'Админ: Пользователи' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    isActive ? 'bg-[#fff8dc] text-[#33394F]' : 'text-[#33394F]/80'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {!user && (
              <div className="mt-2 flex gap-2 border-t border-[#eef0f3] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    openLogin()
                  }}
                  className="xo-btn-primary h-10 flex-1 text-xs"
                >
                  Войти
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    openRegister()
                  }}
                  className="xo-btn-secondary h-10 flex-1 text-xs"
                >
                  Регистрация
                </button>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}

function DemoCatalogPage() {
  const { showToast } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cartCounts, setCartCounts] = useState({})

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const list = await xojakbarApi.getProducts()
      setProducts(list)
    } catch (err) {
      setError(err?.message || 'Ошибка загрузки каталога')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    async function init() {
      try {
        const list = await xojakbarApi.getProducts()
        if (!cancelled) setProducts(list)
      } catch (err) {
        if (!cancelled) setError(err?.message || 'Ошибка загрузки каталога')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    init()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section className="xo-scope mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-[#33394F]/60">Главная — Каталог</p>
          <h1 className="xo-heading mt-1 text-2xl sm:text-4xl">Демо-каталог</h1>
          <p className="mt-1.5 text-sm text-[#33394F]/65">
            Нажмите на сердечко ♥ (если не вошли — откроется «Вход», а после входа товар добавится в «Избранное»).
          </p>
        </div>
        <Link to="/favorites" className="xo-btn-secondary h-10 px-4 text-xs">
          <FiHeart size={14} /> Открыть избранное
        </Link>
      </div>

      {loading ? (
        <XoLoader label="Загружаем товары…" />
      ) : error ? (
        <XoErrorState message={error} onRetry={load} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => {
            const out = p.status === 'out'
            const badgeCls = out
              ? 'xo-badge-out'
              : p.status === 'stock'
                ? 'xo-badge-stock'
                : 'xo-badge-in'
            const badgeLabel = out ? 'Нет в наличии' : p.status === 'stock' ? 'На складе' : 'В наличии'
            const qty = cartCounts[p.id] || 0

            return (
              <article key={p.id} className="xo-product-card">
                <div className="relative overflow-hidden rounded-xl bg-[#f7f8fa]">
                  <img
                    src={p.images?.[0]}
                    alt={p.name}
                    className="aspect-square w-full object-cover"
                  />
                  <span className={`xo-badge absolute left-2.5 top-2.5 ${badgeCls}`}>
                    {badgeLabel}
                  </span>
                  <div className="absolute right-2.5 top-2.5">
                    <FavoriteButton
                      productId={p.id}
                      productName={p.name}
                      size="sm"
                      returnPath="/catalog"
                    />
                  </div>
                </div>
                <div className="mt-3 flex flex-1 flex-col items-center text-center">
                  <h3 className="line-clamp-2 min-h-[2.6em] text-sm font-bold leading-snug">
                    {p.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#33394F]/55">
                    Размеры: {p.sizes?.join(', ')} · {p.age} лет
                  </p>
                  <div className="mt-2.5 flex items-baseline gap-2">
                    <span className="text-base font-bold">
                      {Number(p.price).toLocaleString('ru-RU')} ₽
                    </span>
                    {p.oldPrice && (
                      <span className="text-xs text-[#33394F]/40 line-through">
                        {Number(p.oldPrice).toLocaleString('ru-RU')} ₽
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={out}
                    onClick={() => {
                      setCartCounts((prev) => ({ ...prev, [p.id]: (prev[p.id] || 0) + 1 }))
                      showToast(`«${p.name}» добавлен в корзину`, 'success')
                    }}
                    className="xo-btn-primary mt-3.5 h-10 w-full px-4 text-xs"
                  >
                    {out ? (
                      'Нет в наличии'
                    ) : qty ? (
                      <>
                        <FiCheck size={14} /> В корзине · {qty}
                      </>
                    ) : (
                      'В корзину'
                    )}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

function CabinetPreviewPage() {
  const { user, openProfile, openPassword, openSubscriptions, logout, showToast } = useAuth()

  const tiles = [
    {
      title: 'Текущие заказы',
      desc: 'Отслеживание доставки (модуль Baxtiyor)',
      icon: FiPackage,
      accent: 'bg-[#e7f5ff]',
      onClick: () => showToast('Раздел «Текущие заказы» подключается Baxtiyor', 'info'),
    },
    {
      title: 'История заказов',
      desc: 'Выполненные и отменённые заказы',
      icon: FiClock,
      accent: 'bg-[#f3f0ff]',
      onClick: () => showToast('Раздел «История заказов» подключается Baxtiyor', 'info'),
    },
    {
      title: 'Личные данные',
      desc: 'Имя, E-mail, телефон и адрес доставки',
      icon: FiUser,
      accent: 'bg-[#fff8dc]',
      active: true,
      onClick: openProfile,
    },
    {
      title: 'Сменить пароль',
      desc: 'Обновление пароля (минимум 6 символов)',
      icon: FiKey,
      accent: 'bg-[#fff8dc]',
      active: true,
      onClick: openPassword,
    },
    {
      title: 'Профиль заказов',
      desc: 'Сохранённые адреса доставки',
      icon: FiMapPin,
      accent: 'bg-[#ebfbee]',
      onClick: () => showToast('Раздел «Профиль заказов» подключается Baxtiyor', 'info'),
    },
    {
      title: 'Подписки',
      desc: 'Настройка рассылки и новостей магазина',
      icon: FiMail,
      accent: 'bg-[#fff8dc]',
      active: true,
      onClick: openSubscriptions,
    },
  ]

  return (
    <RequireAuth>
      <section className="xo-scope mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <p className="text-sm text-[#33394F]/60">Главная — Личный кабинет</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="xo-heading text-2xl sm:text-4xl">Личный кабинет</h1>
            {user && (
              <p className="mt-1.5 text-sm text-[#33394F]/70">
                Вы вошли как <span className="font-semibold text-[#33394F]">{user.name}</span> (
                {user.email})
              </p>
            )}
          </div>
          <button type="button" onClick={() => logout()} className="xo-btn-secondary h-10 px-4 text-xs">
            <FiLogOut size={14} /> Выйти
          </button>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map(({ title, desc, icon: Icon, accent, active, onClick }) => (
            <button
              key={title}
              type="button"
              onClick={onClick}
              className={`group flex flex-col items-start rounded-2xl border p-6 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                active ? 'border-[#f5e7b8] bg-white' : 'border-[#eef0f3] bg-[#fafafa]'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-xl text-[#33394F] ${accent}`}
                >
                  <Icon size={22} />
                </span>
                {active && (
                  <span className="xo-badge xo-badge-admin">Xojakbar</span>
                )}
              </div>
              <h2 className="xo-heading mt-4 text-lg group-hover:text-[#11162a]">{title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#33394F]/65">{desc}</p>
            </button>
          ))}
        </div>
      </section>
    </RequireAuth>
  )
}

function LandingPreviewPage() {
  const { user, logout } = useAuth()

  return (
    <div className="xo-scope py-6 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-3xl bg-[#33394F] p-6 text-white sm:p-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#f7d05e]">
            Lala Store · Landing (/landing)
          </p>
          <h1 className="xo-heading mt-2 text-2xl text-white sm:text-4xl">
            Превью блока регистрации на Landing
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/75">
            Блок ниже отображается только гостям. После входа в аккаунт он автоматически скрывается.
          </p>
        </div>
      </div>

      <LandingRegisterBlock />

      {user && (
        <div className="mx-auto mt-6 max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#eef0f3] bg-white p-6">
            <p className="text-sm text-[#33394F]/75">
              Вы сейчас вошли как <strong>{user.name}</strong> — поэтому блок регистрации на
              Landing скрыт (как указано в ТЗ).
            </p>
            <button type="button" onClick={() => logout()} className="xo-btn-secondary h-10 px-4 text-xs">
              Выйти и посмотреть блок
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function AdminPreviewLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navItems = [
    { label: 'Аналитика', icon: FiBarChart2, disabled: true },
    { label: 'Товары', icon: FiShoppingBag, disabled: true },
    { label: 'Категории', icon: FiGrid, disabled: true },
    { label: 'Заказы', icon: FiTag, disabled: true },
    { label: 'Пользователи', icon: FiUsers, to: '/admin/users' },
    { label: 'Настройки', icon: FiSettings, disabled: true },
  ]

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#33394F] p-4 text-white">
      <div className="mb-6 flex items-center justify-between px-2">
        <span className="xo-heading text-lg text-white">Lala Admin</span>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-white/70 hover:bg-white/10 lg:hidden"
        >
          <FiX size={20} />
        </button>
      </div>
      <nav className="space-y-1">
        {navItems.map(({ label, icon: Icon, to, disabled }) =>
          disabled ? (
            <div
              key={label}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/40"
            >
              <Icon size={17} /> {label}
            </div>
          ) : (
            <NavLink
              key={label}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  isActive ? 'bg-[#f7d05e] text-[#33394F]' : 'text-white/85 hover:bg-white/10'
                }`
              }
            >
              <Icon size={17} /> {label}
            </NavLink>
          ),
        )}
      </nav>
      <div className="mt-auto pt-6">
        <Link
          to="/catalog"
          className="flex items-center justify-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-xs font-semibold text-white/85 hover:bg-white/10"
        >
          ← Вернуться в магазин
        </Link>
      </div>
    </div>
  )

  return (
    <div className="xo-scope mx-auto flex min-h-[calc(100vh-70px)] max-w-[1440px]">
      <aside className="hidden w-60 shrink-0 lg:block">{sidebarContent}</aside>
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64">{sidebarContent}</div>
          <button
            type="button"
            className="flex-1 bg-black/40"
            onClick={() => setSidebarOpen(false)}
            aria-label="Закрыть меню"
          />
        </div>
      )}

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="xo-btn-secondary mb-4 h-9 px-3 text-xs lg:hidden"
        >
          <FiMenu size={15} /> Меню админки
        </button>
        <AdminUsersPage basePath="/admin/users" useUrlParams />
      </main>
    </div>
  )
}

function PrivacyPage() {
  return (
    <section className="xo-scope mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <p className="text-sm text-[#33394F]/60">
        <Link to="/" className="hover:text-[#33394F]">
          Главная
        </Link>{' '}
        — Политика конфиденциальности
      </p>
      <h1 className="xo-heading mt-2 text-2xl sm:text-3xl">Политика конфиденциальности</h1>
      <div className="mt-5 space-y-4 rounded-2xl border border-[#eef0f3] bg-white p-6 text-sm leading-relaxed text-[#33394F]/80">
        <p>
          Lala Store бережно относится к персональным данным покупателей. Контактные данные
          используются исключительно для оформления и доставки заказов, работы личного кабинета и
          отправки уведомлений по вашему согласию.
        </p>
        <p>
          Вы можете в любой момент изменить свои данные, сменить пароль или отписаться от рассылки
          в личном кабинете.
        </p>
        <Link to="/catalog" className="xo-btn-primary mt-2 h-10 px-6 text-xs">
          Вернуться в каталог
        </Link>
      </div>
    </section>
  )
}

function PreviewFooter() {
  const { showToast } = useAuth()
  const handleReset = () => {
    xojakbarApi.resetDemoDb()
    showToast('Демо-база сброшена к начальному состоянию', 'info')
    window.setTimeout(() => window.location.reload(), 400)
  }

  return (
    <footer className="xo-scope mt-16 border-t border-[#eef0f3] bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-[#33394F]/60 sm:px-6">
        <span>Lala Store · Модуль Xojakbar Mirsobitov</span>
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/privacy" className="hover:text-[#33394F]">
            Политика конфиденциальности
          </Link>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 font-semibold text-[#33394F]/75 hover:text-[#33394F]"
          >
            <FiRotateCcw size={13} /> Сбросить демо-данные
          </button>
        </div>
      </div>
    </footer>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export function PreviewShell() {
  return (
    <HashRouter>
      <ScrollToTop />
      <AuthProvider>
        <div className="flex min-h-screen flex-col">
          <Header />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Navigate to="/catalog" replace />} />
              <Route path="/catalog" element={<DemoCatalogPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/cabinet" element={<CabinetPreviewPage />} />
              <Route path="/landing" element={<LandingPreviewPage />} />
              <Route path="/admin/users" element={<AdminPreviewLayout />} />
              <Route path="/admin/users/:id" element={<AdminPreviewLayout />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="*" element={<Navigate to="/catalog" replace />} />
            </Routes>
          </div>
          <PreviewFooter />
        </div>
        <AuthModals />
      </AuthProvider>
    </HashRouter>
  )
}
