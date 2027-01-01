import { useState } from 'react'
import { Link } from 'react-router-dom'

const companyLinks = [
  ['/about', 'О компании'],
  ['/payment', 'Условия оплаты и возврата'],
  ['/delivery-terms', 'Условия доставки'],
  ['/howto', 'Как купить'],
]

const contentSections = {
  about: [
    { id: 'history', title: 'История Lala Store', text: 'Наш магазин Lalastore.ru существует с 2019 года и всегда рад приветствовать Мам и Пап, своей теплой атмосферой. В нашем магазине Вы всегда найдете качественную продукцию для Ваших малышей.' },
    { id: 'details', title: 'Реквизиты компании', text: 'ООО "СБВ ГРУПП", ИНН: 7713795458, ОГРН: 5147746119220, г. Москва, Электролитный проезд, д. 3Б.' },
    { id: 'assortment', title: 'Ассортимент товаров', text: 'Боди, песочники, комбинезоны, пледы, головные уборы и наборы для новорожденных.' },
    { id: 'service', title: 'Клиентский сервис', text: 'Наши менеджеры — помощники и консультанты, всегда готовые подсказать и помочь.' }
  ],
  payment: [
    { id: 'cash', title: 'Оплата наличными', text: 'Вы можете оплатить заказ наличными курьеру при получении.' },
    { id: 'card', title: 'Оплата банковской картой', text: 'Оплата банковскими картами осуществляется через АО «АЛЬФА-БАНК». Безопасность гарантирована.' },
    { id: 'return', title: 'Правила возврата товара', text: 'Если товар не подошел, вы можете вернуть его в течение 14 дней с сохранением товарного вида.' }
  ],
  'delivery-terms': [
    { id: 'methods', title: 'Способы доставки', text: 'Курьерская доставка, самовывоз из магазина, постаматы и Почта России.' },
    { id: 'schedule', title: 'Сроки и условия', text: 'Доставка бесплатна при заказе от 3000 рублей. Осмотр и примерка до 15 минут.' }
  ],
  howto: [
    { id: 'catalog', title: '1. Выбор товаров', text: 'Перейдите в каталог, выберите подходящий размер и добавьте в корзину.' },
    { id: 'checkout', title: '2. Оформление заказа', text: 'Заполните адрес и контактные данные, выберите способ доставки.' },
    { id: 'confirm', title: '3. Подтверждение', text: 'Менеджер свяжется с вами для уточнения деталей.' }
  ]
}

export function CompanyTabs({ page }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const isCompanySub = companyLinks.some(([path]) => path === `/${page}`)

  return (
    <nav className="mb-6 overflow-x-auto border-y border-[#e8e8ea] bg-[#f3f3f4]" aria-label="Навигация">
      <div className="flex min-w-[640px] text-xs">
        <div className="relative border-r border-[#d9d9dc] w-1/5">
          <button onClick={() => setMenuOpen(!menuOpen)} className={`flex h-11 w-full items-center justify-center gap-1 px-2 ${isCompanySub ? 'font-bold text-[#33394f]' : 'text-[#b6b8c0]'}`}>
            О компании <span>{menuOpen ? '▲' : '▼'}</span>
          </button>
          {menuOpen && (
            <div className="absolute left-0 top-full z-20 w-60 rounded-b border border-[#e8e8ea] bg-white p-1 shadow-md">
              {companyLinks.map(([path, label]) => (
                <Link key={path} to={path} onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-[#555b70] hover:bg-[#f4f4f5]">{label}</Link>
              ))}
            </div>
          )}
        </div>
        <Link to="/news" className={`flex h-11 w-1/5 items-center justify-center border-r border-[#d9d9dc] ${page === 'news' ? 'font-bold text-[#33394f]' : 'text-[#b6b8c0]'}`}>Новости</Link>
        <Link to="/reviews" className={`flex h-11 w-1/5 items-center justify-center border-r border-[#d9d9dc] ${page === 'reviews' ? 'font-bold text-[#33394f]' : 'text-[#b6b8c0]'}`}>Отзывы</Link>
        <Link to="/contacts" className={`flex h-11 w-1/5 items-center justify-center border-r border-[#d9d9dc] ${page === 'contacts' ? 'font-bold text-[#33394f]' : 'text-[#b6b8c0]'}`}>Контакты</Link>
        <Link to="/licenses" className={`flex h-11 w-1/5 items-center justify-center ${page === 'licenses' ? 'font-bold text-[#33394f]' : 'text-[#b6b8c0]'}`}>Лицензии</Link>
      </div>
    </nav>
  )
}

function TableOfContents({ sections }) {
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="mb-6 rounded-lg bg-[#f8fafc] p-4 border border-slate-200">
      <h4 className="text-xs font-bold text-[#33394f] uppercase tracking-wide mb-2">Содержание (Навигация по странице):</h4>
      <ul className="space-y-1 text-xs text-indigo-600">
        {sections.map(s => (
          <li key={s.id}>
            <button onClick={() => scrollTo(s.id)} className="hover:underline text-left">✦ {s.title}</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function InfoPages({ page }) {
  const sections = contentSections[page] || []

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-2 sm:px-6 lg:px-8" style={{ fontFamily: 'Montserrat, Arial, sans-serif' }}>
      <h1 className="mb-4 text-center text-xl font-bold text-[#33394f] sm:text-2xl">
        {page === 'about' ? 'О компании' : page === 'payment' ? 'Условия оплаты и возврата' : page === 'delivery-terms' ? 'Условия доставки' : page === 'howto' ? 'Как купить' : 'Информационные страницы'}
      </h1>
      
      <CompanyTabs page={page} />

      {sections.length > 0 && <TableOfContents sections={sections} />}

      <div className="space-y-8">
        {page === 'about' && (
          <>
            <section id="history" className="scroll-mt-4">
              <h2 className="text-lg font-bold text-[#33394f] mb-2">История Lala Store</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{sections[0].text}</p>
            </section>
            <section id="details" className="scroll-mt-4">
              <h2 className="text-lg font-bold text-[#33394f] mb-2">Реквизиты компании</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{sections[1].text}</p>
            </section>
            <section id="assortment" className="scroll-mt-4">
              <h2 className="text-lg font-bold text-[#33394f] mb-2">Ассортимент товаров</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{sections[2].text}</p>
            </section>
            <section id="service" className="scroll-mt-4">
              <h2 className="text-lg font-bold text-[#33394f] mb-2">Клиентский сервис</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{sections[3].text}</p>
            </section>
          </>
        )}

        {page === 'payment' && (
          <>
            <section id="cash" className="scroll-mt-4">
              <h2 className="text-lg font-bold text-[#33394f] mb-2">Оплата наличными</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{sections[0].text}</p>
            </section>
            <section id="card" className="scroll-mt-4">
              <h2 className="text-lg font-bold text-[#33394f] mb-2">Оплата банковской картой</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{sections[1].text}</p>
            </section>
            <section id="return" className="scroll-mt-4">
              <h2 className="text-lg font-bold text-[#33394f] mb-2">Правила возврата товара</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{sections[2].text}</p>
            </section>
          </>
        )}

        {page === 'delivery-terms' && (
          <>
            <section id="methods" className="scroll-mt-4">
              <h2 className="text-lg font-bold text-[#33394f] mb-2">Способы доставки</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{sections[0].text}</p>
            </section>
            <section id="schedule" className="scroll-mt-4">
              <h2 className="text-lg font-bold text-[#33394f] mb-2">Сроки и условия доставки</h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">{sections[1].text}</p>
              
              {/* Muddatlar Jadvali */}
              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full min-w-[540px] text-left text-xs sm:text-sm">
                  <thead className="bg-[#f8fafc] text-[#33394f] font-bold">
                    <tr>
                      <th className="p-3 border-b">Регион</th>
                      <th className="p-3 border-b">Курьерская доставка</th>
                      <th className="p-3 border-b">Самовывоз</th>
                      <th className="p-3 border-b">Постамат</th>
                      <th className="p-3 border-b">Почта России</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-slate-600">
                    <tr>
                      <td className="p-3 font-semibold">Московская обл.</td>
                      <td className="p-3">2 рабочих дня</td>
                      <td className="p-3">2 рабочих дня</td>
                      <td className="p-3">3 дня</td>
                      <td className="p-3">5 дней</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold">Урал и Поволжье</td>
                      <td className="p-3">5–7 рабочих дней</td>
                      <td className="p-3">6–9 рабочих дней</td>
                      <td className="p-3">5 дней</td>
                      <td className="p-3">14 дней</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold">Сибирь</td>
                      <td className="p-3">8–10 рабочих дней</td>
                      <td className="p-3">12 рабочих дней</td>
                      <td className="p-3">8 дней</td>
                      <td className="p-3">14–21 день</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {page === 'howto' && (
          <>
            <section id="catalog" className="scroll-mt-4">
              <h2 className="text-lg font-bold text-[#33394f] mb-2">1. Выбор товаров</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{sections[0].text}</p>
            </section>
            <section id="checkout" className="scroll-mt-4">
              <h2 className="text-lg font-bold text-[#33394f] mb-2">2. Оформление заказа</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{sections[1].text}</p>
            </section>
            <section id="confirm" className="scroll-mt-4">
              <h2 className="text-lg font-bold text-[#33394f] mb-2">3. Подтверждение</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{sections[2].text}</p>
            </section>
          </>
        )}
      </div>

      <div className="mt-8 pt-4 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500">
        <span>Телефон поддержки: 8 800 555-35-35</span>
        <Link to="/privacy" className="text-rose-500 hover:underline">Политика конфиденциальности</Link>
      </div>
    </div>
  )
}

export default InfoPages