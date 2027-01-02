import { Link } from 'react-router-dom'
import { imageUrl } from '../imageUrl'
import { discountPercent, formatPrice, getStatus } from '../productUtils'

export default function ProductCard({ product }) {
  const status = getStatus(product)
  const percent = discountPercent(product)
  const url = `/product/${product.id}`
  return (
    <article className="flex h-full flex-col text-center">
      <Link to={url} className="relative block">
        <img src={imageUrl(product.images[0])} alt={product.name} loading="lazy" className="aspect-[231/242] w-full rounded object-cover" />
        <span className={`absolute rounded-full px-3 py-0.5 text-xs max-md:bottom-0 max-md:left-1/2 max-md:-translate-x-1/2 max-md:translate-y-1/2 max-md:whitespace-nowrap md:-left-1.5 md:top-1.5 md:px-3.5 md:py-1 md:text-sm ${status.color}`}>{status.label}</span>
        {percent > 0 && <span className="absolute right-1.5 top-1.5 rounded-full bg-coral px-2.5 py-1 text-sm font-bold text-white">−{percent}%</span>}
      </Link>
      <Link to={url} className="mt-4 font-title text-[13px] font-bold leading-tight text-balance md:text-base md:leading-5">{product.name}</Link>
      <p className="mt-auto flex flex-wrap items-baseline justify-center gap-x-2 py-3 font-title font-bold">
        {percent > 0 && <s className="text-sm font-medium text-muted">{formatPrice(product.oldPrice)}</s>}
        <span>{formatPrice(product.price)}/шт</span>
      </p>
      <Link to={url} className="btn mx-auto w-full px-2 py-2.5 text-[11px] max-md:max-w-36 md:py-3 md:text-xs">Купить в 1 клик</Link>
    </article>
  )
}
