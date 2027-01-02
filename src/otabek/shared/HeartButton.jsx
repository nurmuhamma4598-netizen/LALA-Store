import { createContext, useContext, useEffect, useState } from 'react'
import Icon from './Icons'
import { read, write } from './storage'

const FavoritesContext = createContext(null)
export const useFavorites = () => useContext(FavoritesContext)

export function FavoritesProvider({ children }) {
  const [ids, setIds] = useState(() => read('lala_favorites', []))
  useEffect(() => write('lala_favorites', ids), [ids])
  const toggle = (id) => setIds((list) => (list.includes(id) ? list.filter((i) => i !== id) : [...list, id]))
  return <FavoritesContext value={{ ids, toggle }}>{children}</FavoritesContext>
}

export default function HeartButton({ productId, className = '' }) {
  const { ids, toggle } = useFavorites()
  const active = ids.includes(productId)
  return (
    <button type="button" onClick={() => toggle(productId)} aria-pressed={active} aria-label={active ? 'Убрать из избранного' : 'В избранное'} className={`grid place-items-center ${active ? 'text-sun' : 'text-navy'} ${className}`}>
      <Icon name="heart" size={30} fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}
