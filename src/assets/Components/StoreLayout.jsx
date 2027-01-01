import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { FiHeart, FiMenu, FiX } from 'react-icons/fi'

const links = [
  ['/about', 'О компании'],
  ['/delivery', 'Доставка'],
  ['/faq', 'Вопросы'],
  ['/licenses', 'Документы'],
]

export default function StoreLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="store-shell">
      <header className="site-header">
        <div className="site-width header-inner">
          <Link className="wordmark" to="/about" onClick={closeMenu} aria-label="Lala Store, главная">
            <span className="wordmark-symbol">l</span><span>Lala<span className="wordmark-pink">Store</span><small>мир детства</small></span>
          </Link>
          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen}>
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
          <nav className={`site-nav ${menuOpen ? 'site-nav-open' : ''}`} aria-label="Главная навигация">
            {links.map(([to, label]) => <NavLink key={to} to={to} onClick={closeMenu}>{label}</NavLink>)}
          </nav>
          <Link className="header-help" to="/faq"><FiHeart /><span>Помощь</span></Link>
        </div>
      </header>
      <main className="site-main"><Outlet /></main>
      <footer className="site-footer">
        <div className="site-width footer-columns">
          <div className="footer-brand"><Link className="wordmark footer-wordmark" to="/about"><span className="wordmark-symbol">l</span><span>Lala<span className="wordmark-pink">Store</span><small>мир детства</small></span></Link><p>С заботой о самых маленьких<br />и тех, кто их любит.</p></div>
          <div><h3>Покупателям</h3><Link to="/delivery">Доставка</Link><Link to="/payment">Оплата и возврат</Link><Link to="/how-to-buy">Как купить</Link></div>
          <div><h3>О магазине</h3><Link to="/about">О компании</Link><Link to="/licenses">Документы</Link><Link to="/privacy">Политика конфиденциальности</Link><Link to="/faq">Частые вопросы</Link></div>
          <div><h3>Связаться с нами</h3><a href="tel:+78005553535">8 800 555-35-35</a><span>Ежедневно, 9:00–21:00</span><Link className="footer-admin" to="/admin">Панель магазина ↗</Link></div>
        </div>
        <div className="site-width footer-bottom"><span>© 2025 Lala Store</span><span>Сделано с заботой ♡</span></div>
      </footer>
    </div>
  )
}
