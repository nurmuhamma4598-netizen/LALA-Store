import { useState } from 'react'
import { imageUrl } from './imageUrl'
import Icon from './shared/Icons'

// Kompyuterda: chapda 2 ta kichik rasm + strelkalar. Telefonda: katta rasm, tagida kichiklari.
export default function Gallery({ images, name }) {
  const [current, setCurrent] = useState(0)
  const total = images.length
  const go = (step) => setCurrent((c) => (c + step + total) % total)
  const thumbs = Array.from({ length: Math.min(4, total - 1) }, (_, i) => (current + i + 1) % total)
  const arrow = 'absolute z-10 grid size-11 place-items-center rounded-full bg-sun text-white hover:bg-sun-dark'

  if (!total) return <div className="grid aspect-[4/3] place-items-center rounded bg-fog text-muted">Нет фото</div>

  return (
    <div className="relative self-start overflow-hidden rounded md:flex md:flex-row-reverse">
      <div className={`relative ${total > 1 ? 'md:w-2/3' : 'md:w-full'}`}>
        <img src={imageUrl(images[current])} alt={name} className="aspect-[346/264] w-full rounded object-cover md:aspect-square md:rounded-none" />
        {total > 1 && (
          <div className="md:hidden">
            <button type="button" onClick={() => go(-1)} aria-label="Предыдущее фото" className={`${arrow} left-0 top-1/2 -translate-y-1/2`}><Icon name="left" /></button>
            <button type="button" onClick={() => go(1)} aria-label="Следующее фото" className={`${arrow} right-0 top-1/2 -translate-y-1/2`}><Icon name="right" /></button>
          </div>
        )}
      </div>
      {total > 1 && (
        <div className="relative grid grid-cols-4 gap-1 max-md:mt-1 md:flex md:w-1/3 md:flex-col md:gap-0">
          {thumbs.map((index, i) => (
            <button key={index} type="button" onClick={() => setCurrent(index)} aria-label={`Фото ${index + 1}`} className={`overflow-hidden max-md:rounded md:h-1/2 ${i > 1 ? 'md:hidden' : ''}`}>
              <img src={imageUrl(images[index])} alt="" className="aspect-square size-full object-cover" />
            </button>
          ))}
          <div className="max-md:hidden">
            <button type="button" onClick={() => go(-1)} aria-label="Предыдущее фото" className={`${arrow} left-1/2 top-1.5 -translate-x-1/2`}><Icon name="up" /></button>
            <button type="button" onClick={() => go(1)} aria-label="Следующее фото" className={`${arrow} bottom-1.5 left-1/2 -translate-x-1/2`}><Icon name="down" /></button>
          </div>
        </div>
      )}
    </div>
  )
}
