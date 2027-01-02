import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from './shared/CartContext'
import HeartButton from './shared/HeartButton'
import Icon from './shared/Icons'
import { useToast } from './shared/Toast'
import SizeTableModal from './SizeTableModal'
import { discountPercent, formatPrice, getStatus, isSoldOut } from './productUtils'

export default function ProductInfo({ product, deliveryPrice }) {
  const [size, setSize] = useState('')
  const [error, setError] = useState(false)
  const [table, setTable] = useState(false)
  const { add } = useCart()
  const toast = useToast()
  const status = getStatus(product)
  const soldOut = isSoldOut(product)
  const percent = discountPercent(product)

  const addToCart = () => {
    if (product.sizes.length && !size) {
      setError(true)
      document.getElementById('sizes')?.scrollIntoView({ block: 'center' })
      return
    }
    toast(add(product, size) ? 'Добавлено в корзину' : 'Больше нет в наличии')
  }

  const cartButton = (className) => (
    <button type="button" onClick={addToCart} disabled={soldOut} className={`btn ${className}`}>
      {soldOut ? 'Нет в наличии' : 'В корзину'}
    </button>
  )

  return (
    <div className="md:pt-6 xl:pt-11">
      <div className="flex items-start justify-between gap-4 md:justify-start md:gap-7">
        <h1 className="font-title text-xl font-bold leading-6 md:text-2xl md:leading-8">{product.name}</h1>
        <span className={`mt-0.5 shrink-0 rounded-full px-3 py-0.5 text-xs md:px-3.5 md:py-1 md:text-sm ${status.color}`}>{status.label}</span>
      </div>
      <p className="mt-1.5 text-xs text-muted md:mt-3.5 md:text-sm">Код товара: {product.article}</p>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3 md:mt-5 md:gap-x-8">
        <p className="font-title text-2xl font-bold md:text-[34px] md:leading-tight">
          {percent > 0 && <s className="mr-3 text-base font-medium text-muted md:text-xl">{formatPrice(product.oldPrice)}</s>}
          {formatPrice(product.price)}/шт
          {percent > 0 && <span className="ml-3 rounded-full bg-coral px-3 py-1 align-middle text-sm text-white">−{percent}%</span>}
        </p>
        {cartButton('h-12 px-11 text-sm max-md:hidden')}
        <HeartButton productId={product.id} className="size-11 max-md:ml-auto" />
      </div>

      {product.sizes.length > 0 && (
        <fieldset id="sizes" className="mt-4 md:mt-5" aria-describedby={error ? 'size-error' : undefined}>
          <legend className="sr-only">Размер</legend>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="mr-2.5">Размер:</span>
            {product.sizes.map((s) => (
              <button key={s} type="button" aria-pressed={size === s} disabled={soldOut} onClick={() => { setSize(s); setError(false) }}
                className={`h-9 min-w-9 rounded-sm border px-1.5 ${size === s ? 'border-sun bg-sun font-bold text-white' : 'border-navy enabled:hover:bg-fog'} disabled:opacity-40`}>
                {s}
              </button>
            ))}
            <button type="button" onClick={() => setTable(true)} className="text-sm text-muted underline underline-offset-4 hover:text-navy md:ml-3">Таблица размеров</button>
          </div>
          {error && <p id="size-error" role="alert" className="mt-2 text-sm text-coral">Выберите размер</p>}
        </fieldset>
      )}

      <hr className="my-6 border-[#d9dade]" />

      <div className="grid gap-6 xl:grid-cols-2">
        <Delivery icon="truck" title="Доставка в Краснодар" text="Самовывоз — бесплатно">
          <Link to="/delivery" className="text-muted underline underline-offset-4 hover:text-navy">Рассчитать доставку</Link>
        </Delivery>
        <Delivery icon="box" title="Самовывоз сегодня - бесплатно" text={deliveryPrice ? `Доставка завтра - ${deliveryPrice}` : 'Доставка завтра'} />
      </div>
      <p className="mt-6 max-w-lg text-sm text-muted md:mt-10">Цена действительна только для интернет-магазина и может отличаться от цен в розничных магазинах</p>

      <div className="fixed inset-x-0 bottom-[60px] z-20 bg-white/90 px-3.5 py-2.5 md:hidden">{cartButton('h-11 w-full text-base')}</div>
      {table && <SizeTableModal onClose={() => setTable(false)} />}
    </div>
  )
}

function Delivery({ icon, title, text, children }) {
  return (
    <div className="flex gap-2.5">
      <span className="grid size-[66px] shrink-0 place-items-center rounded-full bg-navy text-white"><Icon name={icon} size={40} /></span>
      <div className="leading-7">
        <p className="font-bold">{title}</p>
        <p>{text}</p>
        {children}
      </div>
    </div>
  )
}
