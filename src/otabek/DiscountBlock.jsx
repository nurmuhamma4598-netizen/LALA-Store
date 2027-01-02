import { useFetch } from './api/useFetch'
import ProductCard from './shared/ProductCard'
import { ErrorState, Loader } from './shared/States'
import { discountPercent, isSoldOut } from './productUtils'

// Landing bloki: chegirmasi eng katta 4 ta mahsulot
export default function DiscountBlock() {
  const { data, loading, error, retry } = useFetch(`/products?hidden=false`)
  const items = (data ?? [])
    .filter((p) => discountPercent(p) > 0 && !isSoldOut(p))
    .sort((a, b) => discountPercent(b) - discountPercent(a))
    .slice(0, 4)

  return (
    <section id="discounts" className="py-10 md:py-16">
      <div className="wrap">
        <h2 className="mb-6 text-center font-title text-2xl font-bold md:mb-9 md:text-4xl">Товары со скидкой</h2>
        {loading && <Loader />}
        {error && <ErrorState onRetry={retry} />}
        {data && !items.length && <p className="py-8 text-center text-muted">Сейчас скидок нет. Загляните позже!</p>}
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-2 gap-y-8 md:grid-cols-4 md:gap-x-7">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    </section>
  )
}
