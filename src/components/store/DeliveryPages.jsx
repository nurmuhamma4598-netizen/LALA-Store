import { CompanyTabs } from './InfoPages.jsx'

export function PublicLicenses({ licenses }) {
  const documents = licenses.filter(item => item.published !== false)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-2 sm:px-6 lg:px-8" style={{ fontFamily: 'Montserrat, Arial, sans-serif' }}>
      <h1 className="mb-4 text-center text-xl font-bold text-[#33394f] sm:text-2xl">Лицензии и документы</h1>
      <CompanyTabs page="licenses" />
      <p className="mb-6 text-xs text-slate-500">Официальные сертификаты, разрешения и правовые документы магазина Lalastore.ru:</p>

      {documents.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((item, i) => (
            <article key={item.id || i} className="border border-slate-200 bg-white p-4 rounded-xl shadow-sm">
              <div className="mb-3 h-40 w-full flex items-center justify-center bg-slate-50 rounded-lg overflow-hidden">
                {item.image ? (
                  <img src={item.image} alt={item.title} className="h-full w-full object-contain" />
                ) : (
                  <div className="text-center p-4">
                    <span className="text-4xl">📄</span>
                    <p className="text-[10px] text-slate-400 mt-2">Сертификат соответствия</p>
                  </div>
                )}
              </div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wide">Документ №{i + 1}</span>
              <h3 className="mt-1 text-sm font-bold text-[#33394f]">{item.title}</h3>
              <p className="mt-2 text-xs text-slate-500 leading-relaxed">{item.description}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="p-8 text-center text-sm text-slate-500">Документов пока нет. Добавьте их в Admin Panel.</p>
      )}
    </div>
  )
}

const recentlyViewedItems = [
  { id: 1, name: 'Боди розовый с ушками', price: '1 250', image: '🐰' },
  { id: 2, name: 'Песочник трикотажный', price: '990', image: '☀️' },
  { id: 3, name: 'Комбинезон хлопковый', price: '1 890', image: '🧸' },
  { id: 4, name: 'Шапочка для новорожденного', price: '450', image: '👶' }
]

export function DeliveryPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-4 sm:px-6 lg:px-8" style={{ fontFamily: 'Montserrat, Arial, sans-serif' }}>
      <p className="text-[10px] font-bold uppercase tracking-[.2em] text-rose-500">LALA STORE · ЗАБОТА В ПУТИ</p>
      <h1 className="mt-1 text-3xl font-bold text-slate-800">Доставка</h1>
      <p className="mb-6 text-sm text-slate-500">Бережно собираем и привозим заказы для ваших малышей.</p>

      <section className="grid gap-6 rounded-2xl bg-rose-50 p-5 sm:p-8 md:grid-cols-2 mb-10">
        <div className="flex flex-col justify-center">
          <span className="text-xs font-bold text-rose-500 uppercase tracking-wider">БЫСТРО И БЕЗОПАСНО</span>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-800">Доставка по всей России</h2>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            Мы предлагаем курьерскую доставку до двери, самовывоз из партнерских точек, постаматы и отправку Почтой России.
          </p>
        </div>
        <div className="bg-rose-100 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800">Бесплатная доставка</h3>
            <p className="text-xs text-slate-500 mt-1">При заказе на сумму от 3 000 рублей по всем регионам РФ.</p>
          </div>
          <div className="mt-4 border-t border-rose-200 pt-3 flex justify-between text-xs font-semibold text-rose-600">
            <span>Проверка и примерка: 15 минут</span>
            <span>Возврат: 14 дней</span>
          </div>
        </div>
      </section>

      {/* «Ранее вы смотрели» */}
      <section className="mt-12">
        <p className="text-[10px] font-bold uppercase tracking-[.2em] text-rose-500">ДЛЯ ВАС</p>
        <h2 className="mt-1 text-xl font-bold text-slate-800">Ранее вы смотрели</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {recentlyViewedItems.map(item => (
            <article key={item.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white p-3 hover:shadow-md transition">
              <div className="grid h-32 place-items-center bg-rose-50 rounded-lg text-4xl">
                {item.image}
              </div>
              <div className="mt-2">
                <h3 className="text-xs font-semibold text-slate-700 truncate">{item.name}</h3>
                <p className="mt-1 text-xs font-bold text-slate-800">{item.price} ₽</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

export default DeliveryPage