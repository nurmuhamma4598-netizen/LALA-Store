import { useRef, useState } from 'react'
import { api } from './api/client'
import { useFetch } from './api/useFetch'
import AdminTable from './shared/AdminTable'
import Confirm from './shared/Confirm'
import { ErrorState, Loader } from './shared/States'
import { useToast } from './shared/Toast'
import ProductForm from './ProductForm'
import { imageUrl } from './imageUrl'
import { formatPrice, isSoldOut, LOW_STOCK, nextArticle } from './productUtils'

const stateOf = (p) => (p.hidden ? 'Yashirin' : isSoldOut(p) ? 'Tugagan' : 'Saytda')

export default function AdminProducts() {
  const { data: products, loading, error, reload, retry } = useFetch('/products?_sort=-createdAt')
  const { data: categories, error: categoriesError, retry: retryCategories } = useFetch('/categories')
  const [category, setCategory] = useState('')
  const [state, setState] = useState('')
  const [editing, setEditing] = useState(null) // null | {} (yangi) | mahsulot
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const working = useRef(false)
  const toast = useToast()

  if (error || categoriesError) return <ErrorState onRetry={() => { retry(); retryCategories() }} text="Ma'lumot olinmadi. Baza ishlayaptimi?" button="Qayta urinish" />
  if (loading || !categories) return <Loader text="Yuklanmoqda…" />

  // Bir vaqtda bitta amal: tugma ikki marta bosilsa ham bitta so'rov ketadi
  const run = async (action, message) => {
    if (working.current) return
    working.current = true
    setBusy(true)
    try {
      await action()
      toast(message)
      reload()
    } catch {
      toast("Saqlanmadi. Qayta urinib ko'ring")
    }
    working.current = false
    setBusy(false)
  }

  const toggleHidden = (p) => run(() => api.patch(`/products/${p.id}`, { hidden: !p.hidden }), p.hidden ? 'Saytda chiqdi' : 'Yashirildi')
  const copy = (p) => run(() => {
    const { id: _id, ...rest } = p
    return api.post('/products', { ...rest, name: `${p.name} (nusxa)`, article: nextArticle(p.article, products), hidden: true, createdAt: new Date().toISOString() })
  }, 'Nusxa olindi (yashirin)')
  const remove = async () => {
    await run(() => api.remove(`/products/${deleting.id}?_dependent=reviews`), "O'chirildi")
    setDeleting(null)
  }

  const nameOf = (id) => categories.find((c) => c.id === id)?.name ?? '—'
  const rows = products.filter((p) => (!category || p.categoryId === category) && (!state || stateOf(p) === state))
  const action = 'rounded-lg px-2 py-1.5 hover:bg-black/5 disabled:opacity-40'
  const select = 'rounded-lg bg-fog px-3 py-2 text-sm'

  const columns = [
    { key: 'name', label: 'Mahsulot', render: (p) => (
      <span className="flex items-center gap-3 max-lg:text-right">
        <img src={imageUrl(p.images[0])} alt="" className="size-11 rounded object-cover max-lg:order-2" />
        <span className="min-w-0"><b className="font-semibold">{p.name}</b><span className="block text-xs text-muted">{p.article}</span></span>
      </span>) },
    { key: 'category', label: 'Kategoriya', render: (p) => <span>{nameOf(p.categoryId)}</span> },
    { key: 'price', label: 'Narx', sort: (p) => p.price, render: (p) => <span className="whitespace-nowrap">{formatPrice(p.price)}{p.oldPrice > p.price && <s className="ml-2 text-xs text-muted">{formatPrice(p.oldPrice)}</s>}</span> },
    { key: 'qty', label: 'Qoldiq', sort: (p) => p.qty, render: (p) => <span>{p.qty}</span> },
    { key: 'state', label: 'Holat', render: (p) => <span>{stateOf(p)}</span> },
    { key: 'actions', label: '', render: (p) => (
      <span className="flex flex-wrap justify-end gap-1 text-xs font-semibold max-lg:w-full max-lg:justify-between">
        <button type="button" className={action} onClick={() => setEditing(p)}>O'zgartirish</button>
        <button type="button" className={action} disabled={busy} onClick={() => copy(p)}>Nusxa</button>
        <button type="button" className={action} disabled={busy} onClick={() => toggleHidden(p)}>{p.hidden ? "Ko'rsatish" : 'Yashirish'}</button>
        <button type="button" className={`${action} text-coral`} onClick={() => setDeleting(p)}>O'chirish</button>
      </span>) },
  ]

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-4">
        <h1 className="font-title text-2xl font-bold">Mahsulotlar</h1>
        <button type="button" onClick={() => setEditing({})} className="rounded-lg bg-sun px-4 py-2.5 text-sm font-bold hover:bg-sun-dark">+ Qo'shish</button>
      </div>
      <AdminTable
        key={category + state}
        rows={rows}
        columns={columns}
        search={(p) => `${p.name} ${p.article}`}
        placeholder="Qidiruv: nom, artikul"
        rowClass={(p) => (p.qty < LOW_STOCK ? 'bg-[#fdf0c4]' : '')}
        empty={products.length ? 'Hech narsa topilmadi' : "Hali mahsulot yo'q"}
        filters={
          <>
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Kategoriya" className={select}>
              <option value="">Kategoriya: hammasi</option>
              {categories.filter((c) => products.some((p) => p.categoryId === c.id)).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={state} onChange={(e) => setState(e.target.value)} aria-label="Holat" className={select}>
              <option value="">Holat: hammasi</option>
              {['Saytda', 'Tugagan', 'Yashirin'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </>
        }
      />
      <p className="mt-4 text-sm text-muted">Sariq qator — kam qoldi (5 tadan kam)</p>

      {editing && (
        <ProductForm
          product={editing.id ? editing : null}
          products={products}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); toast('Saqlandi'); reload() }}
        />
      )}
      {deleting && <Confirm text={deleting.name} busy={busy} onConfirm={remove} onClose={() => setDeleting(null)} />}
    </>
  )
}
