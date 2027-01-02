import { createContext, useContext, useEffect, useState } from 'react'
import { read, write } from './storage'

const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => read('lala_cart', []))
  useEffect(() => write('lala_cart', items), [items])

  // Bitta mahsulotning hamma o'lchamlari birga qoldiqdan oshmaydi. false = joy yo'q.
  const add = (product, size) => {
    const inCart = items.filter((i) => i.productId === product.id).reduce((sum, i) => sum + i.qty, 0)
    if (inCart >= product.qty) return false
    setItems((list) => {
      const same = (i) => i.productId === product.id && i.size === size
      return list.some(same)
        ? list.map((i) => (same(i) ? { ...i, qty: i.qty + 1 } : i))
        : [...list, { productId: product.id, size, qty: 1 }]
    })
    return true
  }

  const count = items.reduce((sum, i) => sum + i.qty, 0)
  return <CartContext value={{ items, count, add }}>{children}</CartContext>
}
