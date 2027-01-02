import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useFetch } from './api/useFetch'
import Breadcrumbs from './shared/Breadcrumbs'
import RecentlyViewed, { rememberViewed } from './shared/RecentlyViewed'
import { ErrorState, Loader } from './shared/States'
import Consultation from './Consultation'
import Gallery from './Gallery'
import ProductInfo from './ProductInfo'
import Recommended from './Recommended'
import Reviews from './Reviews'
import { where } from './productUtils'

export default function ProductPage() {
  const { id } = useParams()
  return <Product key={id} id={id} /> // boshqa mahsulot ochilsa o'lcham, galereya, sharh holati yangidan boshlanadi
}

function Product({ id }) {
  const [expanded, setExpanded] = useState(false)
  const productRequest = useFetch(`/products/${encodeURIComponent(id)}`)
  const product = productRequest.data
  const visible = Boolean(product) && !product.hidden
  const reviews = useFetch(`/reviews?${where({ productId: { eq: id }, approved: { eq: true } })}&_sort=-createdAt`)
  const { data: siblings } = useFetch(visible ? `/products?${where({ categoryId: { eq: product.categoryId }, hidden: { eq: false } })}` : null)
  const { data: categories } = useFetch('/categories')
  const { data: settings } = useFetch('/settings')

  useEffect(() => {
    if (!visible) return
    rememberViewed(product.id)
    document.title = `${product.name} — Lala Store`
    return () => { document.title = 'Lala Store' }
  }, [visible, product])

  if (productRequest.loading) return <Loader />
  if (!visible) {
    const missing = product?.hidden || productRequest.error?.status === 404
    return missing
      ? <ErrorState text="Товар не найден" />
      : <ErrorState onRetry={productRequest.retry} />
  }

  const category = categories?.find((c) => c.id === product.categoryId)
  const parent = categories?.find((c) => c.id === category?.parentId)
  const crumbs = [
    { label: 'Главная', to: '/' },
    { label: 'Каталог', to: '/catalog' },
    ...[parent, category].filter(Boolean).map((c) => ({ label: c.name, to: `/catalog?category=${c.id}` })),
    { label: product.name },
  ]
  const recommended = (siblings ?? []).filter((p) => p.id !== product.id).slice(0, 6)

  return (
    <>
      <p className="wrap flex min-h-14 items-baseline gap-4 py-3 md:gap-8 md:pb-5 md:pt-8">
        <span className="font-title text-2xl font-bold md:text-4xl">{category?.name}</span>
        {siblings && <span className="text-xs text-muted md:text-base">{siblings.length}</span>}
      </p>
      <Breadcrumbs items={crumbs} />

      <div className="wrap grid gap-5 pb-8 md:grid-cols-[47fr_53fr] md:gap-x-10 md:py-12 xl:gap-x-15">
        <Gallery images={product.images} name={product.name} />
        <ProductInfo product={product} deliveryPrice={settings?.deliveryPrice} />
      </div>

      <div className={`wrap grid gap-8 pb-10 md:gap-x-10 md:pb-16 xl:gap-x-15 ${expanded ? '' : 'md:grid-cols-[47fr_53fr]'}`}>
        <section className={expanded ? 'md:hidden' : ''}>
          <h2 className="font-title text-2xl font-bold md:text-4xl">Описание</h2>
          <p className="mt-4 max-w-2xl whitespace-pre-line break-words text-muted md:mt-7 md:text-lg md:leading-[25px]">{product.description}</p>
        </section>
        <Reviews product={product} request={reviews} expanded={expanded} onExpand={setExpanded} />
      </div>

      <Recommended products={recommended} category={category} />
      {/* Figma: kompyuterda avval konsultatsiya, telefonda avval «Ранее вы смотрели» */}
      <div className="flex flex-col gap-6 md:gap-16">
        <div className="max-md:order-2"><Consultation /></div>
        <RecentlyViewed exceptId={product.id} />
      </div>
    </>
  )
}
