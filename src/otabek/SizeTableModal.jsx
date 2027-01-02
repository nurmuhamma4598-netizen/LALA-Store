import Modal from './shared/Modal'

const ROWS = [
  ['0–1 мес.', '50–56 см', '56'],
  ['1–3 мес.', '57–62 см', '62'],
  ['3–6 мес.', '63–68 см', '68'],
  ['6–9 мес.', '69–74 см', '74–76'],
  ['9–12 мес.', '75–80 см', '80'],
  ['1–1,5 года', '81–86 см', '86'],
  ['1,5–2 года', '87–92 см', '92'],
  ['2–3 года', '93–98 см', '98'],
]

export default function SizeTableModal({ onClose }) {
  return (
    <Modal title="Таблица размеров" onClose={onClose}>
      <table className="w-full text-center text-sm md:text-base">
        <thead className="bg-sun text-white">
          <tr>{['Возраст', 'Рост', 'Размер'].map((h) => <th key={h} scope="col" className="px-2 py-2.5">{h}</th>)}</tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row[2]} className="even:bg-fog">
              {row.map((cell, i) => <td key={cell} className={`px-2 py-2.5 ${i === 2 ? 'font-bold' : ''}`}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </Modal>
  )
}
