import { FaHeart, FaRegHeart } from 'react-icons/fa'
import { useAuth } from '../context/useAuth.js'

export function FavoriteButton({
  productId,
  productName = 'товар',
  size = 'md',
  variant = 'icon',
  className = '',
  returnPath,
}) {
  const { isInWishlist, isWishlistBusy, toggleWishlist } = useAuth()
  const active = isInWishlist(productId)
  const busy = isWishlistBusy(productId)

  const iconSize = size === 'sm' ? 15 : size === 'lg' ? 20 : 17
  const dimClass = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9'

  const handleClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    toggleWishlist(productId, { returnPath })
  }

  if (variant === 'pill') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        data-active={active}
        aria-pressed={active}
        aria-label={
          active
            ? `Убрать ${productName} из избранного`
            : `Добавить ${productName} в избранное`
        }
        className={`xo-heart-btn gap-2 px-4 py-2 text-xs font-semibold ${className}`}
      >
        {active ? <FaHeart size={iconSize} /> : <FaRegHeart size={iconSize} />}
        <span>{active ? 'В избранном' : 'В избранное'}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      data-active={active}
      aria-pressed={active}
      aria-label={
        active
          ? `Убрать ${productName} из избранного`
          : `Добавить ${productName} в избранное`
      }
      title={active ? 'Убрать из избранного' : 'В избранное'}
      className={`xo-heart-btn ${dimClass} ${className}`}
    >
      {active ? <FaHeart size={iconSize} /> : <FaRegHeart size={iconSize} />}
    </button>
  )
}
