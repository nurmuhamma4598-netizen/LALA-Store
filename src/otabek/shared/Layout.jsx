import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { imageUrl } from '../imageUrl'
import { useAuth } from './AuthContext'
import { useCart } from './CartContext'
import { useFavorites } from './HeartButton'
import Icon from './Icons'

const LINKS = [['/catalog', 'Каталог'], ['/', 'Главная'], ['/how-to-buy', 'Как купить'], ['/delivery', 'Доставка'], ['/about', 'О компании'], ['/instagram', 'Мы в instagram'], ['/landing', 'Акции']]
const Logo = ({ className }) => <Link to="/" className="shrink-0"><img src={imageUrl('/images/logo.png')} alt="Lala Store" className={className} /></Link>
const Badge = ({ n }) => (n > 0 ? <span className="absolute -right-2.5 -top-1.5 min-w-5 rounded-full bg-coral px-1 text-center text-xs font-bold leading-5 text-white">{n}</span> : null)

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  return (
    <div className="flex min-h-dvh flex-col max-md:pb-[60px]">
      <Header key={pathname} />
      <main className="flex-1"><Outlet /></main>
      <Footer spaced={pathname.startsWith('/product/')} />
      <BottomBar />
    </div>
  )
}

function Search() {
  const navigate = useNavigate()
  const submit = (e) => {
    e.preventDefault()
    navigate(`/catalog?q=${encodeURIComponent(new FormData(e.currentTarget).get('q').trim())}`)
  }
  return (
    <form role="search" onSubmit={submit} className="flex h-11 flex-1 overflow-hidden rounded-full bg-fog md:max-w-[800px]">
      <Icon name="search" className="ml-4 shrink-0 self-center text-[#9a9ba6]" />
      <input name="q" type="search" placeholder="Начните писать" aria-label="Поиск" className="min-w-0 flex-1 bg-transparent px-5 outline-none" />
      <button className="btn rounded-none px-5 text-sm lg:px-12">Найти</button>
    </form>
  )
}

function Header() {
  const [open, setOpen] = useState('')
  const { count } = useCart()
  const { ids } = useFavorites()
  const { user, openLogin, logout } = useAuth()
  const item = 'relative flex flex-col items-center gap-1 text-[11px]'
  return (
    <header>
      <div className="bg-fog text-sm max-md:hidden">
        <div className="wrap flex min-h-16 items-center gap-8">
          <span className="flex items-center gap-2 max-xl:hidden"><Icon name="pin" /> г. Москва, Электролитный проезд 3Б стр 6</span>
          <a href="tel:+79163613000" className="flex items-center gap-2 whitespace-nowrap"><Icon name="phone" size={20} /> +7 916 361-30-00</a>
          <nav className="ml-auto flex flex-wrap gap-x-6 text-[#8f909b] xl:gap-x-10">
            {LINKS.map(([to, label]) => <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? 'font-bold text-navy' : 'hover:text-navy')}>{label}</NavLink>)}
          </nav>
        </div>
      </div>
      <div className="wrap flex items-center gap-10 py-4 max-md:hidden">
        <Logo className="w-36 lg:w-[204px]" />
        <Search />
        <div className="ml-auto flex gap-8 lg:gap-16">
          <Link to="/favorites" className={item}><span className="relative"><Icon name="heart" size={34} fill="currentColor" className="text-sun" /><Badge n={ids.length} /></span>Избранное</Link>
          <Link to="/cart" className={item}><span className="relative"><Icon name="bag" size={34} /><Badge n={count} /></span>Корзина</Link>
          {user
            ? <button type="button" onClick={logout} className={item}><Icon name="user" size={34} />Выйти</button>
            : <button type="button" onClick={openLogin} className={item}><Icon name="user" size={34} />Войти</button>}
        </div>
      </div>

      <div className="relative flex items-center justify-between px-3.5 py-3 md:hidden">
        <button type="button" onClick={() => setOpen(open === 'menu' ? '' : 'menu')} aria-expanded={open === 'menu'} aria-label="Меню"><Icon name={open === 'menu' ? 'close' : 'menu'} size={32} /></button>
        <Logo className="w-[136px]" />
        <button type="button" onClick={() => setOpen(open === 'search' ? '' : 'search')} aria-expanded={open === 'search'} aria-label="Поиск"><Icon name="search" size={32} /></button>
      </div>
      {open === 'search' && <div className="px-3.5 pb-3 md:hidden"><Search /></div>}
      {open === 'menu' && (
        <nav className="space-y-4 border-b border-fog pb-6 pt-2 text-center text-lg md:hidden">
          {LINKS.map(([to, label]) => <Link key={to} to={to} className="block">{label}</Link>)}
        </nav>
      )}
    </header>
  )
}

function Footer({ spaced }) {
  return (
    <footer className={`max-md:bg-fog ${spaced ? 'max-md:mt-6 max-md:pb-16' : ''}`}>
      <div className="wrap flex flex-col items-center gap-8 py-8 text-sm text-[#8f909b] md:flex-row md:justify-between md:py-12">
        <nav className="grid grid-cols-2 gap-x-12 gap-y-1.5 max-md:hidden">
          {LINKS.map(([to, label]) => <Link key={to} to={to} className="hover:text-navy">{label}</Link>)}
        </nav>
        <div className="text-center"><img src={imageUrl('/images/logo.png')} alt="Lala Store" className="mx-auto w-[204px]" /><p className="mt-3">2022 © «LalaSTORE»</p></div>
        <address className="space-y-2 not-italic max-md:hidden">
          <p className="flex items-center gap-3"><Icon name="pin" className="text-navy" />г. Москва, Электролитный проезд 3Б стр 6</p>
          <p className="flex items-center gap-3"><Icon name="mail" className="text-navy" />info@lalastore.ru</p>
          <p className="flex items-center gap-3"><Icon name="phone" className="text-navy" />+7 916 361-30-00</p>
        </address>
      </div>
    </footer>
  )
}

function BottomBar() {
  const { count } = useCart()
  const { ids } = useFavorites()
  const { user, openLogin, logout } = useAuth()
  const item = 'flex flex-1 flex-col items-center gap-0.5 text-xs'
  return (
    <nav aria-label="Нижнее меню" className="fixed inset-x-0 bottom-0 z-20 flex h-[60px] items-center divide-x divide-white/30 bg-navy text-white md:hidden">
      <Link to="/catalog" className={item}><Icon name="menu" />Каталог</Link>
      <Link to="/favorites" className={item}><span className="relative"><Icon name="heart" /><Badge n={ids.length} /></span>Избранное</Link>
      <Link to="/cart" className={item}><span className="relative"><Icon name="bag" /><Badge n={count} /></span>Корзина</Link>
      <button type="button" onClick={user ? logout : openLogin} className={item}><Icon name="user" />{user ? 'Выйти' : 'Войти'}</button>
    </nav>
  )
}
