import { useRef, useState } from 'react'
import { api } from './api/client'
import Icon from './shared/Icons'
import Modal from './shared/Modal'
import { imageUrl } from './imageUrl'
import { AGES, EMPTY_FORM, MAX_BODY, shrinkImage, SIZES, toForm, toProduct, validateProduct } from './productUtils'

export default function ProductForm({ product, products, categories, onClose, onSaved }) {
  const [form, setForm] = useState(() => (product ? toForm(product) : EMPTY_FORM))
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const [saving, setSaving] = useState(false)
  const [url, setUrl] = useState('')
  const lock = useRef(false)
  const formRef = useRef(null)

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: typeof value === 'function' ? value(f[key]) : value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const addUrl = () => {
    const value = url.trim()
    if (!/^(https?:\/\/|\/)\S+$/.test(value)) return setErrors((e) => ({ ...e, images: 'Havola https:// yoki / bilan boshlansin' }))
    set('images', (list) => (list.includes(value) ? list : [...list, value]))
    setUrl('')
  }
  const addFiles = async (e) => {
    const files = [...e.target.files]
    e.target.value = ''
    try {
      const images = await Promise.all(files.map((file) => shrinkImage(file)))
      set('images', (list) => [...list, ...images])
    } catch {
      setErrors((x) => ({ ...x, images: 'Bu fayl rasm emas' }))
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (lock.current) return
    const next = validateProduct(form, products.filter((p) => p.id !== product?.id))
    const body = toProduct(form)
    if (!next.images && new Blob([JSON.stringify(body)]).size > MAX_BODY) next.images = "Rasmlar juda ko'p, bittasini olib tashlang"
    setErrors(next)
    if (Object.keys(next).length) {
      requestAnimationFrame(() => formRef.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center' }))
      return
    }
    lock.current = true
    setSaving(true)
    setFailure('')
    try {
      if (product) await api.patch(`/products/${product.id}`, body)
      else await api.post('/products', { ...body, createdAt: new Date().toISOString() })
      onSaved()
    } catch {
      setFailure("Saqlanmadi. Baza ishlayotganini tekshirib, qayta urining.")
      lock.current = false
      setSaving(false)
    }
  }

  const input = (key, label, props) => (
    <Field label={label} error={errors[key]}>
      <input value={form[key]} onChange={(e) => set(key, e.target.value)} aria-invalid={Boolean(errors[key])} className="field" {...props} />
    </Field>
  )
  const select = (key, label, options) => (
    <Field label={label} error={errors[key]}>
      <select value={form[key]} onChange={(e) => set(key, e.target.value)} aria-invalid={Boolean(errors[key])} className="field">
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </Field>
  )

  const sizes = [...new Set([...SIZES, ...form.sizes])]
  return (
    <Modal wide title={product ? "Mahsulotni o'zgartirish" : "Yangi mahsulot"} onClose={onClose}>
      <form ref={formRef} onSubmit={submit} noValidate className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">{input('name', 'Nomi')}</div>
        {input('article', 'Artikul')}
        {select('categoryId', 'Kategoriya', [['', 'Tanlang'], ...categories.map((c) => [c.id, c.parentId ? `— ${c.name}` : c.name])])}
        {select('age', 'Yoshi (oy)', [['', 'Tanlang'], ...AGES.map((a) => [a, a])])}
        {input('color', 'Rangi')}
        {input('price', 'Narxi, ₽', { inputMode: 'decimal' })}
        {input('oldPrice', "Eski narxi, ₽ (chegirma bo'lsa)", { inputMode: 'decimal' })}
        {input('qty', 'Qoldiq, dona', { inputMode: 'numeric' })}
        {select('status', 'Qayerda', [['in', 'В наличии'], ['stock', 'На складе']])}

        <fieldset className="md:col-span-2">
          <legend className="mb-1 text-sm">O'lchamlari</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => {
              const on = form.sizes.includes(s)
              return <button key={s} type="button" aria-pressed={on} onClick={() => set('sizes', (list) => (on ? list.filter((x) => x !== s) : [...list, s].sort((a, b) => a - b)))} className={`h-9 min-w-11 rounded border ${on ? 'border-sun bg-sun font-bold' : 'border-[#c9cad3]'}`}>{s}</button>
            })}
          </div>
          <ErrorText text={errors.sizes} />
        </fieldset>

        <fieldset className="md:col-span-2">
          <legend className="mb-1 text-sm">Rasmlari (birinchisi asosiy)</legend>
          {form.images.length > 0 && (
            <ul className="mb-3 flex flex-wrap gap-2">
              {form.images.map((src, i) => (
                <li key={src} className="relative">
                  <button type="button" onClick={() => set('images', (list) => [src, ...list.filter((x) => x !== src)])} aria-label={`${i + 1}-rasmni asosiy qilish`} className={`block overflow-hidden rounded border-2 ${i ? 'border-transparent' : 'border-sun'}`}><img src={imageUrl(src)} alt="" className="size-20 object-cover" /></button>
                  <button type="button" onClick={() => set('images', (list) => list.filter((x) => x !== src))} aria-label={`${i + 1}-rasmni olib tashlash`} className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-navy text-white"><Icon name="close" size={12} /></button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            <label className="rounded-lg bg-navy px-4 py-2.5 text-sm text-white has-focus-visible:outline-2">Fayl tanlash<input type="file" accept="image/*" multiple onChange={addFiles} className="sr-only" /></label>
            <input value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addUrl() } }} placeholder="yoki rasm havolasi" aria-label="Rasm havolasi" className="field min-w-40 flex-1" />
            <button type="button" onClick={addUrl} className="rounded-lg bg-fog px-4 text-sm font-bold">Qo'shish</button>
          </div>
          <ErrorText text={errors.images} />
        </fieldset>

        <div className="md:col-span-2">
          <Field label="Tavsif" error={errors.description}>
            <textarea rows="5" value={form.description} onChange={(e) => set('description', e.target.value)} aria-invalid={Boolean(errors.description)} className="field" />
          </Field>
        </div>
        <label className="flex items-center gap-2 md:col-span-2"><input type="checkbox" checked={form.hidden} onChange={(e) => set('hidden', e.target.checked)} className="size-5 accent-sun" />Saytdan yashirish</label>
        {failure && <p role="alert" className="text-sm text-coral md:col-span-2">{failure}</p>}
        <div className="flex justify-end gap-3 md:col-span-2">
          <button type="button" onClick={onClose} className="rounded-lg px-5 py-3 font-bold">Bekor qilish</button>
          <button disabled={saving} className="rounded-lg bg-sun px-7 py-3 font-bold hover:bg-sun-dark disabled:opacity-50">{saving ? 'Saqlanmoqda…' : 'Saqlash'}</button>
        </div>
      </form>
    </Modal>
  )
}

function Field({ label, error, children }) {
  return <label className="block text-sm"><span className="mb-1 block">{label}</span>{children}<ErrorText text={error} /></label>
}
function ErrorText({ text }) {
  return text ? <span role="alert" className="mt-1 block text-sm text-coral">{text}</span> : null
}
