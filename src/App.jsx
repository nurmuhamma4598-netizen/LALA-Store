import { Routes, Route } from 'react-router-dom'
import { FiShoppingBag } from 'react-icons/fi'

function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-neutral-50 text-neutral-900 p-6">
      <div className="flex items-center gap-3 mb-4">
        <FiShoppingBag className="text-4xl" />
        <h1 className="text-4xl font-bold tracking-tight">LALA Store</h1>
      </div>
      <p className="text-neutral-600 text-center max-w-md">
        Проект готов: React, Vite, Tailwind CSS, React Router и React Icons установлены и настроены.
      </p>
    </main>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  )
}

export default App
