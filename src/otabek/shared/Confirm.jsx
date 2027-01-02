import Modal from './Modal'

export default function Confirm({ text, busy, onConfirm, onClose }) {
  return (
    <Modal title="Удалить?" onClose={onClose}>
      <p className="mb-6 text-center">{text}</p>
      <div className="flex justify-center gap-3">
        <button type="button" onClick={onClose} className="rounded-full border border-navy px-7 py-3 text-sm font-bold">Отмена</button>
        <button type="button" onClick={onConfirm} disabled={busy} className="rounded-full bg-coral px-7 py-3 text-sm font-bold text-white disabled:opacity-50">Удалить</button>
      </div>
    </Modal>
  )
}
