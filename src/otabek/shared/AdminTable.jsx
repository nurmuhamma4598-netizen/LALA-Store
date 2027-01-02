import { useState } from 'react'
import Icon from './Icons'

const PER_PAGE = 8

// columns: [{ key, label, render, sort? }]; telefonda har qator kartochka bo'ladi
export default function AdminTable({ rows, columns, search, placeholder, filters, rowClass, empty = 'Hech narsa topilmadi' }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: null, dir: 1 })
  const [page, setPage] = useState(1)

  const q = query.trim().toLowerCase()
  let list = q ? rows.filter((r) => search(r).toLowerCase().includes(q)) : rows
  const column = columns.find((c) => c.key === sort.key)
  if (column) list = [...list].sort((a, b) => (column.sort(a) - column.sort(b)) * sort.dir)
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const current = Math.min(page, pages)
  const visible = list.slice((current - 1) * PER_PAGE, current * PER_PAGE)

  const toggle = (key) => {
    setPage(1)
    setSort((s) => (s.key !== key ? { key, dir: 1 } : s.dir === 1 ? { key, dir: -1 } : { key: null, dir: 1 }))
  }
  const arrow = (key) => (sort.key !== key ? '↕' : sort.dir === 1 ? '↑' : '↓')

  return (
    <>
      <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} placeholder={placeholder} aria-label={placeholder} className="field mb-3" />
      <div className="mb-4 flex flex-wrap gap-2">
        {filters}
        {columns.filter((c) => c.sort).map((c) => (
          <button key={c.key} type="button" onClick={() => toggle(c.key)} className={`rounded-lg px-3 py-2 text-sm ${sort.key === c.key ? 'bg-sun font-bold' : 'bg-fog'}`}>{c.label} {arrow(c.key)}</button>
        ))}
      </div>
      {visible.length ? (
        <table className="w-full text-left text-sm max-lg:block">
          <thead className="text-muted max-lg:hidden">
            <tr>{columns.map((c) => <th key={c.key} scope="col" aria-sort={sort.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined} className="border-b border-[#e6e6ec] px-3 py-2.5 font-normal">{c.label}</th>)}</tr>
          </thead>
          <tbody className="max-lg:block max-lg:space-y-3">
            {visible.map((row) => (
              <tr key={row.id} className={`max-lg:block max-lg:rounded-lg max-lg:border max-lg:border-[#e6e6ec] max-lg:p-2 lg:border-b lg:border-[#e6e6ec] ${rowClass?.(row) ?? ''}`}>
                {columns.map((c) => (
                  <td key={c.key} className="px-3 py-2 max-lg:flex max-lg:items-center max-lg:justify-between max-lg:gap-4">
                    {c.label && <span className="text-muted lg:hidden">{c.label}</span>}
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="py-12 text-center text-muted">{empty}</p>}
      {pages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-4">
          <button type="button" aria-label="Oldingi sahifa" disabled={current === 1} onClick={() => setPage(current - 1)} className="disabled:opacity-30"><Icon name="left" /></button>
          {current} / {pages}
          <button type="button" aria-label="Keyingi sahifa" disabled={current === pages} onClick={() => setPage(current + 1)} className="disabled:opacity-30"><Icon name="right" /></button>
        </div>
      )}
    </>
  )
}
