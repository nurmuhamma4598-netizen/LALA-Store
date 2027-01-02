export function Loader({ text = 'Загрузка…' }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-16 text-muted">
      <span className="size-9 animate-spin rounded-full border-4 border-fog border-t-sun" />
      {text}
    </div>
  )
}

export function ErrorState({ onRetry, text = 'Не удалось загрузить данные', button = 'Повторить' }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-16 text-center">
      <p>{text}</p>
      {onRetry && <button type="button" onClick={onRetry} className="btn px-8 py-3 text-sm">{button}</button>}
    </div>
  )
}
