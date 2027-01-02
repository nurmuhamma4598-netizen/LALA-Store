import { Link, useSearchParams } from 'react-router-dom'
import { useFetch } from '../api/useFetch'
import ProductCard from './ProductCard'
import { ErrorState, Loader } from './States'

// Jamoadoshlar sahifalari o'rniga: mahsulotlarni ochib ko'rish uchun oddiy ro'yxat
export function CatalogStub() {
  const [params] = useSearchParams()
  const { data, loading, error, retry } = useFetch('/products')
  const { data: categories } = useFetch('/categories')
  const category = params.get('category')
  const q = (params.get('q') ?? '').toLowerCase()
  if (loading) return <Loader />
  if (error) return <ErrorState onRetry={retry} />
  const inCategory = (id) => id === category || categories?.find((c) => c.id === id)?.parentId === category
  const items = data.filter((p) => !p.hidden && (!category || inCategory(p.categoryId)) && p.name.toLowerCase().includes(q))
  return (
    <div className="wrap py-8">
      <h1 className="mb-6 font-title text-2xl font-bold md:text-4xl">{categories?.find((c) => c.id === category)?.name ?? 'Каталог'}</h1>
      {!items.length && <p className="py-12 text-center text-muted">Ничего не найдено</p>}
      <div className="grid grid-cols-2 gap-x-2 gap-y-8 md:grid-cols-4 md:gap-x-7 xl:grid-cols-6">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>
    </div>
  )
}

export const SoonStub = () => <p className="py-24 text-center text-muted">Страница в разработке</p>

export const NotFound = () => (
  <div className="grid place-items-center gap-6 py-24">
    <h1 className="font-title text-6xl font-bold">404</h1>
    <Link to="/" className="btn px-8 py-3">На главную</Link>
  </div>
)
