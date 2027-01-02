import { lazy } from 'react'
import { AuthProvider } from './shared/AuthContext'
import { CartProvider } from './shared/CartContext'
import { FavoritesProvider } from './shared/HeartButton'
import { ToastProvider } from './shared/Toast'

export { default as ProductPage } from './ProductPage'
export { default as DiscountBlock } from './DiscountBlock'
export const AdminProducts = lazy(() => import('./AdminProducts'))

// Savat, ♥, kirish va xabarlar. Jamoaniki tayyor bo'lganda shu yerda almashtiriladi.
export function OtabekProviders({ children }) {
  return (
    <div className="otabek">
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <FavoritesProvider>{children}</FavoritesProvider>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </div>
  )
}
