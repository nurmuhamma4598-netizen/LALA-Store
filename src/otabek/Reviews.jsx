import { useState } from 'react'
import Icon from './shared/Icons'
import { ErrorState, Loader } from './shared/States'
import ReviewForm from './ReviewForm'
import { formatDate } from './productUtils'

const PREVIEW = 2

// Uch holat: sharh yo'q / «Отзывы есть» / «Отзывы развернуты» (ochilganda tavsif o'rnini ham egallaydi)
export default function Reviews({ product, request, expanded, onExpand }) {
  const [writing, setWriting] = useState(false)
  const { data, loading, error, retry } = request
  const reviews = data ?? []
  const shown = expanded ? reviews : reviews.slice(0, PREVIEW)

  return (
    <section aria-label="Отзывы">
      <h2 className="flex items-center gap-5 font-title text-2xl font-bold md:text-4xl">
        {expanded && <button type="button" onClick={() => onExpand(false)} aria-label="Свернуть отзывы" className="-ml-2"><Icon name="left" size={32} /></button>}
        Отзывы
      </h2>
      <div className={expanded ? 'md:pl-11' : ''}>
        {loading && <Loader />}
        {error && <ErrorState onRetry={retry} text="Не удалось загрузить отзывы" />}
        {data && !reviews.length && <p className="mt-4 max-w-96 text-muted md:mt-7">У данного товара нет отзывов. Станьте первым, кто оставил отзыв об этом товаре!</p>}

        <ul className="mt-4 max-w-[1000px] space-y-4 md:mt-5 md:space-y-5">
          {shown.map((r) => (
            <li key={r.id}>
              <p className="flex flex-wrap items-baseline gap-x-4">
                <b>{r.name}</b>
                <span className="text-sun" aria-label={`Оценка ${r.rating} из 5`}>{'★'.repeat(r.rating)}<span className="text-[#d5d6dc]">{'★'.repeat(5 - r.rating)}</span></span>
                <time dateTime={r.createdAt} className="text-xs text-[#a3a5b1]">{formatDate(r.createdAt)}</time>
              </p>
              <p className="mt-1 whitespace-pre-line break-words text-muted">{r.text}</p>
              {r.reply && <p className="mt-2 border-l-2 border-sun pl-3 text-sm text-muted"><b className="text-navy">Lala Store:</b> {r.reply}</p>}
            </li>
          ))}
        </ul>

        {!expanded && reviews.length > PREVIEW && (
          <button type="button" onClick={() => onExpand(true)} className="mt-5 block text-sm text-muted underline underline-offset-4 hover:text-navy">Показать еще</button>
        )}
        {data && !writing && (
          <button type="button" onClick={() => setWriting(true)} className={`btn mt-5 h-11 px-9 text-base max-md:w-full md:text-xs ${expanded ? 'md:min-w-72' : ''}`}>Оставить отзыв</button>
        )}
        {writing && <ReviewForm product={product} onClose={() => setWriting(false)} />}
      </div>
    </section>
  )
}
