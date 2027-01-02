// Mahsulot uchun yordamchi funksiyalar va forma tekshiruvi
export const LOW_STOCK = 5
export const MAX_BODY = 95000 // json-server bitta so'rovda 100 KB gacha qabul qiladi
export const SIZES = ['56', '62', '68', '74', '75', '76', '80', '86', '92', '98']
export const AGES = ['0-3', '3-6', '6-12', '12-24', '24-36']

const STATUS = {
  in: { label: 'В наличии', color: 'bg-lime' },
  out: { label: 'Нет в наличии', color: 'bg-coral' },
  stock: { label: 'На складе', color: 'bg-sky' },
}

export const isSoldOut = (p) => p.qty <= 0 || p.status === 'out'
export const getStatus = (p) => STATUS[isSoldOut(p) ? 'out' : p.status] ?? STATUS.in

export const formatPrice = (n) => `${Number(n).toLocaleString('ru-RU')} ₽`
export const formatDate = (iso) => new Date(iso).toLocaleDateString('ru-RU')
export const discountPercent = (p) => (p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0)

// json-server ?productId=2 ni songa aylantiradi, bazada esa id matn ("2").
// Shuning uchun filtr _where orqali, turi saqlangan holda yuboriladi.
export const where = (filter) => `_where=${encodeURIComponent(JSON.stringify(filter))}`

export const EMPTY_FORM = {
  name: '', article: '', categoryId: '', age: '', sizes: [], color: '', price: '', oldPrice: '',
  qty: '', status: 'in', images: [], description: '', hidden: false,
}

export function toForm(p) {
  return { ...EMPTY_FORM, ...p, price: String(p.price), oldPrice: p.oldPrice ? String(p.oldPrice) : '', qty: String(p.qty), status: p.status === 'stock' ? 'stock' : 'in' }
}

const toNumber = (text) => (String(text).trim() === '' ? NaN : Number(String(text).trim().replace(',', '.')))

export function validateProduct(form, others) {
  const errors = {}
  const price = toNumber(form.price)
  const qty = toNumber(form.qty)
  const article = form.article.trim()
  if (!form.name.trim()) errors.name = 'Nomini yozing'
  if (!article) errors.article = 'Artikulni yozing'
  else if (others.some((p) => p.article === article)) errors.article = 'Bu artikul boshqa mahsulotda bor'
  if (!form.categoryId) errors.categoryId = 'Kategoriyani tanlang'
  if (!form.age) errors.age = 'Yoshni tanlang'
  if (!form.sizes.length) errors.sizes = "Kamida bitta o'lcham tanlang"
  if (!form.color.trim()) errors.color = 'Rangni yozing'
  if (!(price > 0 && Number.isFinite(price))) errors.price = "Narx 0 dan katta son bo'lsin"
  if (form.oldPrice.trim()) {
    const old = toNumber(form.oldPrice)
    if (!Number.isFinite(old)) errors.oldPrice = 'Faqat son yozing'
    else if (price > 0 && old <= price) errors.oldPrice = "Eski narx yangi narxdan katta bo'lsin"
  }
  if (!Number.isInteger(qty) || qty < 0) errors.qty = "Qoldiq 0 yoki undan katta butun son bo'lsin"
  if (!form.images.length) errors.images = "Kamida bitta rasm qo'shing"
  if (!form.description.trim()) errors.description = 'Tavsifni yozing'
  return errors
}

export function toProduct(form) {
  const qty = toNumber(form.qty)
  return {
    name: form.name.trim(),
    article: form.article.trim(),
    categoryId: form.categoryId,
    age: form.age,
    sizes: form.sizes,
    color: form.color.trim(),
    price: toNumber(form.price),
    oldPrice: form.oldPrice.trim() ? toNumber(form.oldPrice) : null,
    qty,
    status: qty === 0 ? 'out' : form.status,
    images: form.images,
    description: form.description.trim(),
    hidden: form.hidden,
  }
}

export function nextArticle(article, products) {
  let n = 2
  while (products.some((p) => p.article === `${article}-${n}`)) n += 1
  return `${article}-${n}`
}

// Yuklangan rasmni bazaga sig'adigan qilib kichraytiradi
export async function shrinkImage(file, maxLength = 22000) {
  const bitmap = await createImageBitmap(file)
  let side = 560
  let result = ''
  do {
    const k = Math.min(1, side / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * k))
    canvas.height = Math.max(1, Math.round(bitmap.height * k))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    result = canvas.toDataURL('image/webp', 0.7)
    side *= 0.8
  } while (result.length > maxLength && side > 80)
  bitmap.close()
  return result
}
