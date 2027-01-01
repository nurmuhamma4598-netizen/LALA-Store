import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

const tabs = [
  ['/about', 'О компании'],
  ['/payment', 'Оплата и возврат'],
  ['/delivery-terms', 'Условия доставки'],
  ['/how-to-buy', 'Как купить'],
]

const copy = {
  '/payment': {
    title: 'Оплата и возврат',
    lead: 'Понятная оплата и внимательный сервис — чтобы покупки приносили только радость.',
    sections: [
      ['Способы оплаты', 'Оплатить заказ можно банковской картой онлайн или при получении, если этот способ доступен в вашем городе. Итоговая стоимость и варианты оплаты будут показаны до подтверждения заказа.'],
      ['Возврат товара', 'Если вещь не подошла, свяжитесь с нами в течение 14 дней после получения. Сохраните товарный вид и ярлыки — наша команда подскажет удобный способ возврата.'],
      ['Остались вопросы?', 'Позвоните нам по телефону 8 800 555-35-35. Мы поможем разобраться с оплатой или возвратом.'],
    ],
  },
  '/delivery-terms': {
    title: 'Условия доставки',
    lead: 'Доставляем покупки бережно — до двери или в удобный пункт выдачи.',
    sections: [
      ['Способы доставки', 'Доступные варианты зависят от адреса. При оформлении заказа вы увидите способы, работающие в вашем городе: курьером, в пункт выдачи или самовывоз.'],
      ['Сроки и стоимость', 'Сроки и стоимость рассчитываются при оформлении с учётом города и состава заказа. Вся информация появится до подтверждения покупки.'],
      ['Получение заказа', 'Проверьте упаковку при получении. Если заметили повреждение, сообщите сотруднику доставки и свяжитесь с нами.'],
    ],
  },
  '/how-to-buy': {
    title: 'Как купить',
    lead: 'Покупка займёт всего несколько минут.',
    steps: [
      ['01', 'Выберите товары', 'Откройте каталог и выберите подходящий размер.'],
      ['02', 'Добавьте в корзину', 'Проверьте товары и количество перед оформлением.'],
      ['03', 'Укажите адрес', 'Оставьте контактные данные и выберите доставку.'],
      ['04', 'Получите заказ', 'Мы подтвердим заказ и сообщим, когда он будет у вас.'],
    ],
  },
  '/privacy': {
    title: 'Политика конфиденциальности',
    lead: 'Рассказываем простыми словами, какие данные нужны магазину и как мы с ними обращаемся.',
    sections: [
      ['Какие данные мы получаем', 'При заказе мы просим имя, телефон, электронную почту и адрес доставки. Эти сведения нужны, чтобы оформить заказ, связаться с вами и привезти покупку.'],
      ['Как используем данные', 'Данные используются для обработки заказа, ответа на обращение и отправки важных сообщений о покупке. Мы не просим сообщать пароли от банковских сервисов.'],
      ['Как связаться по вопросам данных', 'Если у вас есть вопрос о персональных данных, напишите или позвоните нашей команде: 8 800 555-35-35.'],
    ],
  },
}

function Breadcrumb({ current }) {
  return <div className="breadcrumbs"><Link to="/about">Главная</Link><span>›</span><span>{current}</span></div>
}

export default function AboutPages() {
  const { pathname } = useLocation()
  const [companyMenuOpen, setCompanyMenuOpen] = useState(false)
  const current = copy[pathname]
  const title = current?.title || 'О компании'

  return <div className="site-width page-wrap">
    <Breadcrumb current={title} />
    <div className="eyebrow">LALA STORE · ИНФОРМАЦИЯ</div>
    <h1 className="page-title">{title}</h1>
    <nav className="info-tabs" aria-label="Информация о магазине">
      <div className="info-dropdown"><button className={tabs.some(([to]) => to === pathname) || pathname === '/privacy' ? 'tab-current' : ''} aria-expanded={companyMenuOpen} onClick={() => setCompanyMenuOpen(!companyMenuOpen)}>О компании <span>{companyMenuOpen ? '⌃' : '⌄'}</span></button>{companyMenuOpen && <div className="info-dropdown-menu">{tabs.map(([to, label]) => <NavLink key={to} to={to} onClick={() => setCompanyMenuOpen(false)}>{label}</NavLink>)}</div>}</div>
      <NavLink to="/news">Новости</NavLink><NavLink to="/reviews">Отзывы</NavLink><NavLink to="/contacts">Контакты</NavLink><NavLink to="/licenses">Лицензии</NavLink>
    </nav>
    {!current && <>
      <section className="about-hero">
        <div className="about-copy"><h2>Маленькие вещи —<br /><em>большая забота.</em></h2><p>Lala Store — магазин одежды и товаров для малышей, где удобно выбирать, заказывать и получать всё самое нужное.</p><p>Мы внимательно подбираем вещи для первых открытий: мягкие ткани, комфортные модели и спокойные цвета на каждый день.</p><Link className="button button-dark" to="/delivery">Узнать о доставке <span>→</span></Link></div>
        <div className="about-art" aria-label="Иллюстрация Lala Store"><div className="art-flower">✿</div><div className="art-label">lala<br />little<br />moments</div><div className="art-sticker">С любовью<br />для малышей ♡</div></div>
      </section>
      <section className="values-grid"><article><span>01</span><h2>С заботой</h2><p>Продумываем каждую мелочь, чтобы малышу было уютно.</p></article><article><span>02</span><h2>С любовью</h2><p>Подбираем приятные ткани и удобные модели на каждый день.</p></article><article><span>03</span><h2>Для семьи</h2><p>Помогаем родителям спокойно выбрать всё необходимое.</p></article></section>
    </>}
    {current && !current.steps && <div className="article-layout"><aside className="article-index"><strong>На этой странице</strong>{current.sections.map(([heading], index) => <a href={`#section-${index}`} key={heading}>{heading}</a>)}</aside><div className="article-copy"><p className="article-lead">{current.lead}</p>{current.sections.map(([heading, body], index) => <section id={`section-${index}`} key={heading}><h2>{heading}</h2><p>{body}</p>{pathname === '/delivery-terms' && heading === 'Сроки и стоимость' && <><p>Примерные значения для ориентира. Точный срок и стоимость зависят от адреса и заказа.</p><div className="delivery-table-wrap"><table className="delivery-table"><thead><tr><th>Способ</th><th>Срок</th><th>Стоимость</th></tr></thead><tbody><tr><td>Курьер по городу</td><td>1–3 дня</td><td>от 350 ₽</td></tr><tr><td>Доставка по России</td><td>2–7 дней</td><td>от 450 ₽</td></tr><tr><td>Пункт выдачи</td><td>2–5 дней</td><td>от 250 ₽</td></tr></tbody></table></div></>}</section>)}<div className="soft-note">Нужна помощь? Позвоните нам: <a href="tel:+78005553535">8 800 555-35-35</a>.</div></div></div>}
    {current?.steps && <div className="steps-list"><p className="article-lead">{current.lead}</p>{current.steps.map(([number, heading, body]) => <article key={number}><span>{number}</span><div><h2>{heading}</h2><p>{body}</p></div><b>↗</b></article>)}</div>}
    <section className="faq-callout"><div><div className="eyebrow">МЫ РЯДОМ</div><h2>Остались вопросы?</h2><p>Ответили на самое важное о заказах, размерах и доставке.</p></div><Link className="button button-light" to="/faq">Частые вопросы <span>→</span></Link></section>
  </div>
}
