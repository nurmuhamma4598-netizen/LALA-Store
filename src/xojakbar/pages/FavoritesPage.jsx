import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiHeart, FiShoppingBag, FiTrash2, FiCheck } from 'react-icons/fi'
import { getProducts } from '../api/xojakbarApi.js'
import { useAuth } from '../context/useAuth.js'
import { FavoriteButton } from '../components/FavoriteButton.jsx'
import { XoConfirmModal, XoErrorState, XoLoader } from '../components/SharedUI.jsx'

function statusMeta(status) {
  if (status === 'out' || status === 'Нет в наличии') {
    return { label: 'Нет в наличии', cls: 'xo-badge-out', unavailable: true }
  }
  if (status === 'stock' || status === 'На складе') {
    return { label: 'На складе', cls: 'xo-badge-stock', unavailable: false }
  }
  return { label: 'В наличии', cls: 'xo-badge-in', unavailable: false }
}

function DefaultFavoriteCard({ product, onAddToCart, addedCount }) {
  const meta = statusMeta(product.status)
  const imageSrc = Array.isArray(product.images) ? product.images[0] : product.image

  return (
    <article className="xo-product-card">
      <div className="relative overflow-hidden rounded-xl bg-[#f7f8fa]">
        <img
          src={imageSrc}
          alt={product.name}
          className="aspect-square w-full object-cover"
          loading="lazy"
        />
        <span className={`xo-badge absolute left-2.5 top-2.5 ${meta.cls}`}>{meta.label}</span>
        <div className="absolute right-2.5 top-2.5">
          <FavoriteButton
            productId={product.id}
            productName={product.name}
            size="sm"
            returnPath="/favorites"
          />
        </div>
      </div>

      <div className="mt-3 flex flex-1 flex-col items-center text-center">
        <h3 className="line-clamp-2 min-h-[2.6em] text-sm font-bold leading-snug text-[#33394F]">
          {product.name}
        </h3>
        <p className="mt-1 text-xs text-[#33394F]/55">
          {product.sizes?.length ? `Размеры: ${product.sizes.join(', ')}` : 'Универсальный'}
          {product.age ? ` · ${product.age} лет` : ''}
        </p>

        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="text-base font-bold text-[#33394F]">
            {Number(product.price).toLocaleString('ru-RU')} ₽
          </span>
          {product.oldPrice && (
            <span className="text-xs text-[#33394F]/40 line-through">
              {Number(product.oldPrice).toLocaleString('ru-RU')} ₽
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={meta.unavailable}
          onClick={() => onAddToCart(product)}
          className="xo-btn-primary mt-3.5 h-10 w-full px-4 text-xs"
        >
          {meta.unavailable ? (
            'Нет в наличии'
          ) : addedCount > 0 ? (
            <>
              <FiCheck size={15} /> В корзине · {addedCount}
            </>
          ) : (
            <>
              <FiShoppingBag size={14} /> В корзину
            </>
          )}
        </button>
      </div>
    </article>
  )
}

export function FavoritesPage({
  catalogPath = '/catalog',
  ProductCardComponent = null,
  onAddToCart,
}) {
  const { user, authLoading, wishlistIds, clearWishlist, openLogin, showToast } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirmClearOpen, setConfirmClearOpen] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [cartCounts, setCartCounts] = useState({})

  const handleRetry = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const list = await getProducts()
      setProducts(list)
    } catch (err) {
      setError(err?.message || 'Не удалось загрузить товары')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function init() {
      try {
        const list = await getProducts()
        if (!cancelled) setProducts(list)
      } catch (err) {
        if (!cancelled) setError(err?.message || 'Не удалось загрузить товары')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    init()
    return () => {
      cancelled = true
    }
  }, [])

  const handleAdd = (product) => {
    if (onAddToCart) {
      onAddToCart(product)
      return
    }
    setCartCounts((prev) => ({
      ...prev,
      [product.id]: (prev[product.id] || 0) + 1,
    }))
    showToast(`«${product.name}» добавлен в корзину`, 'success')
  }

  const handleConfirmClear = async () => {
    setClearing(true)
    try {
      await clearWishlist()
      setConfirmClearOpen(false)
    } catch {
      showToast('Не удалось очистить избранное', 'error')
    } finally {
      setClearing(false)
    }
  }

  const favoriteProducts = products.filter((p) => wishlistIds.has(String(p.id)))

  return (
    <section className="xo-scope mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <nav aria-label="Хлебные крошки" className="mb-4 text-[14px] text-[#33394F]/60">
        <Link to="/" className="hover:text-[#33394F]">
          Главная
        </Link>{' '}
        <span>—</span> <span className="text-[#33394F]">Избранное</span>
      </nav>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="xo-heading text-2xl sm:text-4xl">Избранное</h1>
          {user && !loading && (
            <span className="rounded-full bg-[#f3f4f6] px-3 py-1 text-sm font-semibold text-[#33394F]/70">
              {favoriteProducts.length}
            </span>
          )}
        </div>

        {user && favoriteProducts.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="xo-btn-secondary h-10 px-4 text-xs"
          >
            <FiTrash2 size={14} />
            Очистить избранное
          </button>
        )}
      </div>

      {authLoading || loading ? (
        <XoLoader label="Загружаем избранные товары…" />
      ) : error ? (
        <XoErrorState message={error} onRetry={handleRetry} />
      ) : !user ? (
        <div className="mx-auto my-8 max-w-md rounded-2xl border border-[#eef0f3] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#fff5f5] text-[#e5484d]">
            <FiHeart size={28} />
          </div>
          <h2 className="xo-heading text-xl">Войдите, чтобы видеть избранное</h2>
          <p className="mt-2 text-sm text-[#33394F]/70">
            Сохраняйте понравившиеся вещи и возвращайтесь к ним с любого устройства.
          </p>
          <button type="button" onClick={openLogin} className="xo-btn-primary mt-6 w-full sm:w-auto">
            Войти
          </button>
        </div>
      ) : favoriteProducts.length === 0 ? (
        <div className="mx-auto my-8 max-w-md rounded-2xl border border-[#eef0f3] bg-[#fffdf5] p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#33394F]/35 shadow-sm">
            <FiHeart size={28} />
          </div>
          <h2 className="xo-heading text-2xl">Пока пусто</h2>
          <p className="mt-2 text-sm text-[#33394F]/70">
            Нажмите на сердечко на карточке товара, чтобы добавить его в избранное.
          </p>
          <Link to={catalogPath} className="xo-btn-primary mt-6 w-full sm:w-auto">
            В каталог
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {favoriteProducts.map((product) =>
            ProductCardComponent ? (
              <ProductCardComponent
                key={product.id}
                product={product}
                onAdd={handleAdd}
                heart={
                  <FavoriteButton
                    productId={product.id}
                    productName={product.name}
                    size="sm"
                    returnPath="/favorites"
                  />
                }
              />
            ) : (
              <DefaultFavoriteCard
                key={product.id}
                product={product}
                onAddToCart={handleAdd}
                addedCount={cartCounts[product.id] || 0}
              />
            ),
          )}
        </div>
      )}

      <XoConfirmModal
        open={confirmClearOpen}
        title="Очистить избранное?"
        message="Все товары будут удалены из вашего списка избранного."
        confirmText="Очистить"
        loading={clearing}
        onConfirm={handleConfirmClear}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </section>
  )
}
