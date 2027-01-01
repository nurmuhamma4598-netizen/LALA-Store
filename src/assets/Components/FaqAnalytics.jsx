import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const questions = [
  ['Как оформить заказ?', 'Выберите товары, добавьте их в корзину и заполните короткую форму заказа. Если нужна помощь, позвоните нам — мы подскажем.'],
  ['Сколько стоит доставка?', 'Стоимость зависит от города и способа доставки. Точная сумма появится при оформлении заказа до его подтверждения.'],
  ['Как подобрать размер?', 'Откройте страницу товара и сверьтесь с таблицей размеров. Если сомневаетесь, напишите нам — поможем выбрать.'],
  ['Можно ли вернуть товар?', 'Да. Свяжитесь с нами в течение 14 дней после получения. Товар должен сохранить товарный вид и ярлыки.'],
  ['Как оплатить заказ?', 'Доступные способы оплаты будут показаны при оформлении. Можно выбрать удобный вариант из списка.'],
  ['Как узнать статус заказа?', 'После оформления мы свяжемся с вами и сообщим номер заказа. По нему можно уточнить статус у нашей команды.'],
]
const stats = [
  ['Выручка', '104 000 ₽', '+18%', 'stat-lilac'],
  ['Заказы', '52', '+9%', 'stat-rose'],
  ['Средний чек', '2 000 ₽', '+8%', 'stat-peach'],
  ['Новые клиенты', '17', '−3%', 'stat-mint'],
]
const sales = [42, 62, 51, 81, 57, 73, 92]

export function FaqBlock() {
  const [opened, setOpened] = useState(0)
  return <div className="faq-list">{questions.map(([question, answer], index) => <article key={question}><button aria-expanded={opened === index} onClick={() => setOpened(opened === index ? -1 : index)}><span>{question}</span><b>{opened === index ? '−' : '+'}</b></button>{opened === index && <p>{answer}</p>}</article>)}</div>
}

function Faq() {
  return <div className="site-width page-wrap"><div className="breadcrumbs"><Link to="/about">Главная</Link><span>›</span><span>Частые вопросы</span></div><div className="eyebrow">МЫ РЯДОМ</div><h1 className="page-title">Частые вопросы</h1><p className="article-lead">Собрали ответы, чтобы вам было проще выбрать и заказать.</p><FaqBlock /><section className="faq-contact"><div><h2>Не нашли ответ?</h2><p>Мы с удовольствием поможем вам.</p></div><a className="button button-dark" href="tel:+78005553535">Позвонить нам</a></section></div>
}

function Analytics() {
  const [period, setPeriod] = useState('7 дней')
  return <div className="site-width page-wrap admin-wrap"><div className="breadcrumbs"><Link to="/about">Главная</Link><span>›</span><span>Аналитика</span></div><div className="admin-heading"><div><div className="eyebrow">LALA STORE · ПАНЕЛЬ МАГАЗИНА</div><h1 className="page-title">Аналитика</h1><p>Основные показатели магазина за выбранный период.</p></div><div className="period-switch">{['Сегодня', '7 дней', '30 дней'].map((item) => <button key={item} className={period === item ? 'selected' : ''} onClick={() => setPeriod(item)}>{item}</button>)}</div></div>
    <section className="stats-grid">{stats.map(([label, value, change, tone]) => <article className={`stat-card ${tone}`} key={label}><span>{label}</span><strong>{value}</strong><small>{change} к прошлому периоду</small></article>)}</section>
    <div className="analytics-grid"><section className="admin-card sales-card"><div className="card-heading"><div><h2>Выручка по дням</h2><p>Динамика за {period.toLowerCase()}</p></div><span className="chart-key">Продажи</span></div><div className="sales-chart"><div className="chart-y"><span>30 тыс.</span><span>20 тыс.</span><span>10 тыс.</span><span>0</span></div><div className="chart-bars">{sales.map((height, index) => <div className="chart-day" key={index}><i style={{ height: `${height}%` }} /><small>{['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'][index]}</small></div>)}</div></div></section>
      <section className="admin-card"><div className="card-heading"><div><h2>Популярные товары</h2><p>Чаще всего выбирают</p></div></div><div className="rank-list">{[['01', 'Боди розовый', '14 шт.'], ['02', 'Песочник', '11 шт.'], ['03', 'Комбинезон', '9 шт.']].map(([number, item, count]) => <div className="rank-item" key={number}><span>{number}</span><b>{item}</b><small>{count}</small></div>)}</div></section></div>
    <section className="attention-card"><div><span className="attention-mark">!</span><div><h2>Нужно посмотреть</h2><p>Есть несколько важных обновлений</p></div></div><Link to="/delivery-terms">4 товара заканчиваются <span>→</span></Link><Link to="/faq">2 вопроса ждут ответа <span>→</span></Link><Link to="/delivery">6 новых заказов <span>→</span></Link></section>
  </div>
}

export default function FaqAnalytics() {
  return useLocation().pathname === '/admin' ? <Analytics /> : <Faq />
}
