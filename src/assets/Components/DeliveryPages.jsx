import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const documents = [
  ['01', 'Регистрационные документы', 'Сведения о государственной регистрации магазина.'],
  ['02', 'Политика конфиденциальности', 'Как мы обрабатываем и защищаем ваши данные.'],
  ['03', 'Публичная оферта', 'Условия оформления и покупки товаров.'],
  ['04', 'Правила магазина', 'Полезная информация о заказе и обслуживании.'],
]

function readRecentlyViewed() {
  try {
    const saved = localStorage.getItem('lala_recently_viewed') || localStorage.getItem('recentlyViewed')
    const parsed = saved ? JSON.parse(saved) : []
    const items = Array.isArray(parsed) ? parsed : parsed.products || parsed.items || []
    return items.filter((item) => item && typeof item === 'object').slice(0, 4)
  } catch {
    return []
  }
}

function RecentlyViewed() {
  const [items, setItems] = useState(readRecentlyViewed)
  useEffect(() => {
    const refresh = () => setItems(readRecentlyViewed())
    window.addEventListener('storage', refresh)
    window.addEventListener('lala-recently-viewed-change', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('lala-recently-viewed-change', refresh)
    }
  }, [])
  if (!items.length) return null
  return <section className="recent-section"><div className="recent-heading"><div><div className="eyebrow">ДЛЯ ВАС</div><h2>Ранее вы смотрели</h2></div></div><div className="recent-grid">{items.map((item, index) => {
    const id = item.id || item.slug || index
    const name = item.name || item.title || 'Товар Lala Store'
    const image = item.image || item.img || item.thumbnail || (Array.isArray(item.images) ? item.images[0] : '')
    const price = item.price ? `${item.price} ₽` : ''
    return <Link to={`/product/${id}`} className="recent-card" key={id}><div className="recent-image">{image ? <img src={image} alt={name} /> : <span>♡</span>}</div><strong>{name}</strong>{price && <small>{price}</small>}</Link>
  })}</div></section>
}

export default function DeliveryPages() {
  const { pathname } = useLocation()
  if (pathname === '/licenses') return <div className="site-width page-wrap">
    <div className="breadcrumbs"><Link to="/about">Главная</Link><span>›</span><span>Лицензии</span></div>
    <div className="eyebrow">LALA STORE · ДОКУМЕНТЫ</div><h1 className="page-title">Лицензии и документы</h1>
    <p className="article-lead">Мы заботимся о прозрачности и соблюдаем требования к работе магазина.</p>
    <div className="documents-grid">{documents.map(([number, title, body]) => <article className="document-card" key={number}><div className="document-top"><span>{number}</span><span className="document-mark">↗</span></div><div className="document-illustration"><span>DOC</span><i>♡</i></div><h2>{title}</h2><p>{body}</p>{title === 'Политика конфиденциальности' ? <Link className="document-action" to="/privacy">Открыть документ <span>→</span></Link> : <a className="document-action" href="tel:+78005553535">Запросить копию <span>→</span></a>}</article>)}</div>
    <div className="soft-note">Документы можно запросить у нашей команды по телефону <a href="tel:+78005553535">8 800 555-35-35</a>.</div>
  </div>

  return <div className="site-width page-wrap">
    <div className="breadcrumbs"><Link to="/about">Главная</Link><span>›</span><span>Доставка</span></div>
    <div className="eyebrow">LALA STORE · ЗАБОТА В ПУТИ</div><h1 className="page-title">Доставка</h1>
    <p className="article-lead">Всё нужное для малыша — бережно и вовремя.</p>
    <section className="delivery-hero"><div className="delivery-art"><div className="parcel-box"><span>♡</span><small>LALA</small></div><i className="sparkle-one">✦</i><i className="sparkle-two">✿</i><i className="sparkle-three">✳</i></div><div className="delivery-message"><div className="eyebrow">БЕРЕЖНО СОБИРАЕМ И ОТПРАВЛЯЕМ</div><h2>Ваш заказ уже<br /><em>в пути к вам.</em></h2><p>Выберите удобный способ доставки при оформлении. Мы аккуратно соберём покупку и будем держать вас в курсе.</p><Link className="button button-dark" to="/delivery-terms">Условия доставки <span>→</span></Link></div></section>
    <div className="delivery-steps"><article><span>01</span><h2>Собираем</h2><p>Проверяем товары и бережно упаковываем заказ.</p></article><article><span>02</span><h2>Отправляем</h2><p>Передаём посылку выбранной службе доставки.</p></article><article><span>03</span><h2>Получаете</h2><p>Забираете заказ удобным для вас способом.</p></article></div>
    <div className="soft-note">Срок и стоимость рассчитываются по вашему адресу. <Link to="/delivery-terms">Подробнее об условиях доставки →</Link></div>
    <RecentlyViewed />
  </div>
}
