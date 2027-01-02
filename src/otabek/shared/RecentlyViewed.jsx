import { useFetch } from '../api/useFetch'
import ProductCard from './ProductCard'
import { read, write } from './storage'

const KEY = 'lala_viewed'
export const rememberViewed = (id) => write(KEY, [id, ...read(KEY, []).filter((i) => i !== id)].slice(0, 12))

export default function RecentlyViewed({ exceptId }) {
  const { data } = useFetch('/products')
  const items = read(KEY, [])
    .filter((id) => id !== exceptId)
    .map((id) => data?.find((p) => p.id === id && !p.hidden))
    .filter(Boolean)
    .slice(0, 6)
  if (!items.length) return null
  return (
    <section className="bg-fog py-8 md:py-10">
      <div className="wrap">
        <h2 className="mb-5 font-title text-2xl font-bold max-md:text-center md:mb-7 md:text-4xl">Ранее вы смотрели</h2>
        <div className="grid grid-cols-2 gap-x-2 gap-y-6 md:grid-cols-4 md:gap-x-7 xl:grid-cols-6">
          {items.map((p, i) => <div key={p.id} className={i > 3 ? 'max-xl:hidden' : ''}><ProductCard product={p} /></div>)}
        </div>
      </div>
    </section>
  )
}
