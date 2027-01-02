import { useState } from 'react'
import { api } from '../api/client'
import { useFetch } from '../api/useFetch'
import { ErrorState, Loader } from './States'

export default function AdminReviews() {
  const { data, loading, error, reload, retry } = useFetch('/reviews?_sort=-createdAt')
  const [failed, setFailed] = useState(false)
  if (loading) return <Loader text="Yuklanmoqda…" />
  if (error) return <ErrorState onRetry={retry} text="Ma'lumot olinmadi" button="Qayta urinish" />
  const approve = (id) => api.patch(`/reviews/${id}`, { approved: true }).then(() => { setFailed(false); reload() }, () => setFailed(true))
  const waiting = data.filter((r) => !r.approved)
  return (
    <>
      <h1 className="mb-1 font-title text-2xl font-bold">Sharhlar</h1>
      <p className="mb-5 text-sm text-muted">Vaqtinchalik ko'rinish, bu bo'limni Abbos qiladi</p>
      {failed && <p role="alert" className="mb-3 text-coral">Saqlanmadi, qayta urinib ko'ring</p>}
      {!waiting.length && <p className="text-muted">Tasdiqlanmagan sharh yo'q</p>}
      <ul className="space-y-3">
        {waiting.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-4 rounded-lg bg-fog p-4">
            <div className="min-w-0 break-words"><b>{r.name}</b> · {r.rating}★<p className="text-sm">{r.text}</p></div>
            <button type="button" onClick={() => approve(r.id)} className="btn px-5 py-2 text-xs">Tasdiqlash</button>
          </li>
        ))}
      </ul>
    </>
  )
}
