import { useState } from 'react'
import QuestionModal from './shared/QuestionModal'

export default function Consultation() {
  const [open, setOpen] = useState(false)
  return (
    <section className="bg-fog px-3.5 py-6 text-center md:py-10">
      <h2 className="mx-auto font-title text-2xl font-bold max-md:max-w-52 md:text-4xl">Нужна консультация?</h2>
      <p className="mx-auto mt-3 text-muted max-md:max-w-80 md:mt-4 md:text-xl">Наши специалисты ответят на любой интересующий вопрос</p>
      <button type="button" onClick={() => setOpen(true)} className="btn mt-4 h-11 px-10 text-base md:mt-5 md:text-xs">Задать вопрос</button>
      {open && <QuestionModal onClose={() => setOpen(false)} />}
    </section>
  )
}
