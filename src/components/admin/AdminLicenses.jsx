import { useState } from 'react'

export function AdminLicenses({ licenses, onSave }) {
  const [editing, setEditing] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [error, setError] = useState('')

  const startNew = () => {
    setError('')
    setEditing({ id: 'doc-' + Date.now(), title: '', description: '', image: '', published: true })
  }

  const submit = (e) => {
    e.preventDefault()
    if (!editing.title.trim() || !editing.description.trim()) {
      setError('Название и описание обязательны!')
      return
    }
    const next = licenses.some(item => item.id === editing.id)
      ? licenses.map(item => item.id === editing.id ? editing : item)
      : [editing, ...licenses]
    onSave(next)
    setEditing(null)
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Управление Лицензиями</h2>
          <p className="text-xs text-slate-500">Добавленные здесь документы мгновенно отобразятся на сайте.</p>
        </div>
        <button onClick={startNew} className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700">+ Добавить</button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-50 text-slate-500">
              <th className="p-3">Название</th>
              <th className="p-3">Описание</th>
              <th className="p-3">Статус</th>
              <th className="p-3">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {licenses.map(item => (
              <tr key={item.id}>
                <td className="p-3 font-medium text-slate-800">{item.title}</td>
                <td className="p-3 text-slate-500 max-w-xs truncate">{item.description}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs ${item.published ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {item.published ? 'На сайте' : 'Скрыт'}
                  </span>
                </td>
                <td className="p-3 flex gap-2">
                  <button onClick={() => setEditing(item)} className="text-xs font-semibold text-slate-600 hover:text-indigo-600">Изменить</button>
                  <button onClick={() => setDeleteId(item.id)} className="text-xs font-semibold text-rose-600 hover:text-rose-800">Удалить</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <form onSubmit={submit} className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
            <h3 className="text-lg font-bold mb-4">{editing.id.startsWith('doc-') && !licenses.some(x=>x.id===editing.id) ? 'Добавить' : 'Изменить'} документ</h3>
            {error && <p className="text-xs text-rose-600 mb-2">{error}</p>}
            <label className="block text-xs font-semibold mb-2">Название:
              <input value={editing.title} onChange={e => setEditing({...editing, title: e.target.value})} className="w-full mt-1 border p-2 rounded text-sm" placeholder="Напр., Лицензия на детскую продукцию" />
            </label>
            <label className="block text-xs font-semibold mb-2">Описание:
              <textarea value={editing.description} onChange={e => setEditing({...editing, description: e.target.value})} className="w-full mt-1 border p-2 rounded text-sm" rows="3" placeholder="Описание документа..." />
            </label>
            <label className="block text-xs font-semibold mb-3">Ссылка на изображение (необязательно):
              <input value={editing.image || ''} onChange={e => setEditing({...editing, image: e.target.value})} className="w-full mt-1 border p-2 rounded text-sm" placeholder="https://..." />
            </label>
            <label className="flex items-center gap-2 text-xs mb-4">
              <input type="checkbox" checked={editing.published} onChange={e => setEditing({...editing, published: e.target.checked})} /> Опубликовать на сайте
            </label>
            <div className="flex justify-end gap-2 text-xs">
              <button type="button" onClick={() => setEditing(null)} className="border px-3 py-1.5 rounded">Отмена</button>
              <button className="bg-slate-800 text-white px-4 py-1.5 rounded font-semibold">Сохранить</button>
            </div>
          </form>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-5">
            <h3 className="text-md font-bold mb-2">Удалить этот документ?</h3>
            <p className="text-xs text-slate-500 mb-4">Документ больше не будет отображаться на сайте.</p>
            <div className="flex justify-end gap-2 text-xs">
              <button onClick={() => setDeleteId(null)} className="border px-3 py-1.5 rounded">Отмена</button>
              <button onClick={() => { onSave(licenses.filter(x => x.id !== deleteId)); setDeleteId(null) }} className="bg-rose-600 text-white px-4 py-1.5 rounded font-semibold">Удалить</button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default AdminLicenses