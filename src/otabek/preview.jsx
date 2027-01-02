// Otabek qismini alohida ko'rish. Jamoa ilovasiga ulanmaydi.
import { Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { AdminProducts, DiscountBlock, OtabekProviders, ProductPage } from './index'
import './preview.css'
import AdminLayout, { AdminStub, STUB_PATHS } from './shared/AdminLayout'
import AdminReviews from './shared/AdminReviews'
import Layout from './shared/Layout'
import { Loader } from './shared/States'
import { CatalogStub, NotFound, SoonStub } from './shared/Stubs'

createRoot(document.getElementById('root')).render(
  <HashRouter>
    <OtabekProviders>
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<CatalogStub />} />
            <Route path="catalog" element={<CatalogStub />} />
            <Route path="product/:id" element={<ProductPage />} />
            <Route path="landing" element={<DiscountBlock />} />
            {['cart', 'favorites', 'delivery', 'how-to-buy', 'about', 'instagram'].map((p) => <Route key={p} path={p} element={<SoonStub />} />)}
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="admin" element={<AdminLayout />}>
            <Route path="products" element={<AdminProducts />} />
            <Route path="reviews" element={<AdminReviews />} />
            {STUB_PATHS.map((p) => <Route key={p} index={!p} path={p || undefined} element={<AdminStub path={p} />} />)}
          </Route>
        </Routes>
      </Suspense>
    </OtabekProviders>
  </HashRouter>,
)
