import { useState } from 'react'

const initialOverview = {
  'Bugun': { orders: 9, average: 2044, clients: 4, change: ['+12%', '+3%', '+5%', '+1%'], bars: [25, 43, 35, 70, 49, 63, 86], transactions: [7200, 5600, 5600, 3400] },
  '7 kun': { orders: 52, average: 2000, clients: 17, change: ['+18%', '+9%', '+8%', '−3%'], bars: [42, 62, 51, 81, 57, 73, 92], transactions: [32000, 30000, 42000, 9000] },
  '30 kun': { orders: 198, average: 2061, clients: 64, change: ['+21%', '+14%', '+6%', '+11%'], bars: [53, 72, 64, 91, 70, 82, 96], transactions: [130000, 122000, 156000, 17000] },
}

const bestProducts = [['Боди розовый', 14], ['Песочник', 11], ['Комбинезон', 9], ['Шапочка', 8], ['Плед', 6]]
const categories = [['Одежда', 46], ['Комбинезоны', 27], ['Наборы', 17], ['Аксессуары', 10]]
const labels = { 'Bugun': ['09', '11', '13', '15', '17', '19', '21'], '7 kun': ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'], '30 kun': ['1–4', '5–8', '9–12', '13–16', '17–20', '21–25', '26–30'] }

const money = value => value.toLocaleString('ru-RU') + ' ₽'

export function AdminAnalytics() {
  const [range, setRange] = useState('7 kun')
  const [ordersCount, setOrdersCount] = useState(52)
  const [customRevenue, setCustomRevenue] = useState(104000)
  const [cancelCount, setCancelCount] = useState(0)

  // Yangi buyurtma qo'shilganda tushum va grafik oshadi
  const handleAddOrder = () => {
    setOrdersCount(prev => prev + 1)
    setCustomRevenue(prev => prev + 2500)
  }

  // Bekor qilinganda tushum kamayadi (tushumga kirmaydi)
  const handleCancelOrder = () => {
    if (ordersCount > 0) {
      setOrdersCount(prev => prev - 1)
      setCustomRevenue(prev => Math.max(0, prev - 2500))
      setCancelCount(prev => prev + 1)
    }
  }

  const data = initialOverview[range]
  const currentRevenue = range === '7 kun' ? customRevenue : data.transactions.slice(0, 3).reduce((sum, v) => sum + v, 0)
  const currentOrders = range === '7 kun' ? ordersCount : data.orders

  const cards = [
    ['Tushum', money(currentRevenue), data.change[0]],
    ['Buyurtmalar', currentOrders, data.change[1]],
    ["O'rtacha chek", money(data.average), data.change[2]],
    ['Yangi mijozlar', data.clients, data.change[3]]
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-5 text-[#303247]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold">Analitika</h2>
          <p className="text-xs text-slate-500">Do'kon ko'rsatkichlari (Bekor qilingan buyurtmalar tushumga kirmaydi)</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {Object.keys(initialOverview).map(item => (
            <button key={item} onClick={() => setRange(item)} className={'rounded-lg px-3 py-2 text-xs sm:text-sm ' + (range === item ? 'bg-[#ffdb5d] font-bold text-[#303247]' : 'bg-[#eeeeF2] text-slate-600 hover:bg-slate-200')}>{item}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map(([name, value, change], i) => (
          <article key={name} className="rounded-xl border border-[#e6e6eb] bg-white p-3 sm:p-4">
            <p className="text-xs text-slate-500 sm:text-sm">{name}</p>
            <strong className="mt-1 block text-xl font-extrabold sm:text-2xl">{value}</strong>
            <span className={'mt-1 block text-xs font-semibold ' + (change.startsWith('−') ? 'text-rose-600' : 'text-emerald-600')}>{change}</span>
          </article>
        ))}
      </div>

      <div className="flex gap-2 p-1 rounded-xl bg-slate-100 max-w-sm">
        <button onClick={handleAddOrder} className="flex-1 rounded-lg bg-emerald-600 text-white text-xs py-2 font-semibold hover:bg-emerald-700">+ Yangi Buyurtma (+2 500 ₽)</button>
        <button onClick={handleCancelOrder} className="flex-1 rounded-lg bg-rose-600 text-white text-xs py-2 font-semibold hover:bg-rose-700">Bekor qilish (-2 500 ₽)</button>
      </div>

      {cancelCount > 0 && (
        <p className="text-xs text-rose-600 font-medium">⚠️ {cancelCount} ta bekor qilingan buyurtma tushumga kiritilmadi.</p>
      )}

      <div className="rounded-xl border border-[#e6e6eb] bg-white p-4 sm:p-5">
        <h3 className="font-bold">Tushum grafigi (Kunlar bo'yicha)</h3>
        <div className="mt-4 flex h-44 items-end justify-around gap-2 border-b border-slate-100">
          {data.bars.map((height, i) => (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <div style={{ height: Math.min(100, height * (range === '7 kun' ? (customRevenue / 104000) : 1)) + '%' }} className="w-3/4 max-w-10 rounded-t-md bg-[#8d85c4]" />
              <span className="pb-1 text-[10px] text-slate-400">{labels[range][i]}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-[#e6e6eb] bg-white p-4">
          <h3 className="font-bold">Eng ko'p sotilgan 5 mahsulot</h3>
          <ol className="mt-3 space-y-3">
            {bestProducts.map(([name, qty], i) => (
              <li key={name} className="flex items-center gap-3 text-sm">
                <span className="w-5 text-xs text-slate-400">{i + 1}.</span>
                <span className="flex-1">{name}</span>
                <b>{qty} ta</b>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-xl border border-[#e6e6eb] bg-white p-4">
          <h3 className="font-bold">Kategoriyalar bo'yicha savdo</h3>
          <div className="mt-4 space-y-3">
            {categories.map(([name, share]) => (
              <div key={name} className="grid grid-cols-[90px_1fr_35px] items-center gap-2 text-xs">
                <span>{name}</span>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div style={{ width: share + '%' }} className="h-full rounded-full bg-[#8d85c4]" />
                </div>
                <b className="text-right">{share}%</b>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-[#e6e6eb] bg-white p-4">
        <h3 className="font-bold">Diqqat kerak</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-3 text-sm border border-amber-200">
            <span>📉 Kam qoldi (qoldiq):</span> <b>4 mahsulot</b>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-sky-50 px-3 py-3 text-sm border border-sky-200">
            <span>🛒 Yangi buyurtmalar:</span> <b>6 ta</b>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-rose-50 px-3 py-3 text-sm border border-rose-200">
            <span>❓ Javobsiz savollar:</span> <b>2 ta</b>
          </div>
        </div>
      </section>
    </div>
  )
}

export default AdminAnalytics