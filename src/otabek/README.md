# Otabek: mahsulot sahifasi, sharhlar, tavsiyalar

Hammasi `src/otabek` ichida, umumiy fayllar o'zgartirilmagan.

## Alohida ko'rish

```bash
npm ci
node -e "require('fs').copyFileSync('src/otabek/db.example.json','db.local')"
npx --yes json-server@1.0.0-beta.15 db.local --port 3001
npm run dev   # ikkinchi terminalda
```

| Manzil (Vite manzilidan keyin) | Nima |
| --- | --- |
| `/src/otabek/preview.html#/product/1` | Mahsulot sahifasi, sharhlar, «Рекомендуем» |
| `/src/otabek/preview.html#/landing` | Landing: «Товары со скидкой» |
| `/src/otabek/preview.html#/admin/products` | Admin: Mahsulotlar |

## Ilovaga ulash

`src/index.css`, `@import "tailwindcss";` dan keyin:

```css
@import "./otabek/otabek.css";
```

`App.jsx`:

```jsx
import { AdminProducts, DiscountBlock, OtabekProviders, ProductPage } from './otabek'

<Route path="product/:id" element={<OtabekProviders><ProductPage /></OtabekProviders>} />
<Route path="admin/products" element={<OtabekProviders><AdminProducts /></OtabekProviders>} />
```

- `DiscountBlock` landing ichiga qo'yiladi, u ham `OtabekProviders` ichida bo'lishi kerak.
- `AdminProducts` `lazy`, shuning uchun tepasida `Suspense` bo'lsin. Admin himoyasi jamoaning `/admin` ramkasida.
- Headerdagi savat soni oshishi uchun header ham shu `OtabekProviders` ichida bo'lsin yoki `shared/CartContext` Sayidnikiga almashtirilsin.
- Baza manzili `VITE_API_URL`, berilmasa `http://localhost:3001`.

json-server 1.0.0-beta.15 `?productId=2` dagi 2 ni songa aylantiradi, bazada esa id matn.
Shuning uchun id bo'yicha filtr `_where` bilan yoziladi (`productUtils.js` dagi `where`).
Bitta so'rov 100 KB dan oshmasligi kerak, yuklangan rasmlar shu uchun kichraytiriladi.
