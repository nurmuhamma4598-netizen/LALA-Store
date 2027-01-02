import { Link } from 'react-router-dom'
import ProductCard from './shared/ProductCard'

// Shu kategoriyadagi boshqa mahsulotlar. Figma'da telefonda bu blok yo'q, shuning uchun md dan boshlab chiqadi.
export default function Recommended({ products, category }) {
  if (!products.length) return null
  return (
    <section className="wrap pb-12 max-md:hidden md:pb-16">
      <h2 className="mb-7 font-title text-4xl font-bold"><Link to={`/catalog?category=${category?.id ?? ''}`}>Рекомендуем</Link></h2>
      <div className="grid grid-cols-4 gap-x-7 gap-y-8 xl:grid-cols-6">
        {products.map((p, i) => <div key={p.id} className={i > 3 ? 'max-xl:hidden' : ''}><ProductCard product={p} /></div>)}
      </div>
    </section>
  )
}
