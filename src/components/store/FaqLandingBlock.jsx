import { useState } from 'react'

const faqData = [
  { q: 'Как оформить и оплатить заказ?', a: 'Выберите товары в каталоге, перейдите в корзину и заполните данные. Доступна оплата картой онлайн (АО «АЛЬФА-БАНК») или наличными при получении.' },
  { q: 'Каковы сроки и стоимость доставки?', a: 'Доставка по Москве и области занимает 2 дня, по регионам — от 5 дней. Бесплатно при заказе от 3000 рублей.' },
  { q: 'Можно ли примерить вещи при курьере?', a: 'Да, курьер подождет до 15 минут, пока вы примерите и осмотрите одежду. Возможен частичный выкуп.' },
  { q: 'Как подобрать правильный размер для малыша?', a: 'Сверьтесь с таблицей размеров на странице каждого товара. При сомнениях наши менеджеры помогут по телефону.' },
  { q: 'Какие правила возврата товара?', a: 'Вы можете вернуть неподошедший товар в течение 14 дней при сохранении ярлыков, чека и товарного вида.' }
]

export function FaqLandingBlock() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8" style={{ fontFamily: 'Montserrat, Arial, sans-serif' }}>
      <p className="text-[10px] font-bold uppercase tracking-[.2em] text-rose-500">ЧАСТЫЕ ВОПРОСЫ (FAQ)</p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">Вопросы и ответы</h2>
      <p className="mb-6 text-sm text-slate-500">Отвечаем на самые популярные вопросы о доставке, оплате, примерке и возврате.</p>

      <div className="max-w-3xl divide-y divide-slate-200 border-t border-b border-slate-200">
        {faqData.map((item, idx) => (
          <article key={idx} className="py-4">
            <button 
              onClick={() => setOpenIndex(openIndex === idx ? -1 : idx)}
              className="flex w-full items-center justify-between gap-4 text-left font-semibold text-slate-700 text-sm sm:text-base"
            >
              <span>{item.q}</span>
              <span className="text-rose-500 text-xl">{openIndex === idx ? '−' : '+'}</span>
            </button>
            {openIndex === idx && (
              <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">{item.a}</p>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}

export default FaqLandingBlock