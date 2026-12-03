import { useEffect, useRef, useState } from 'react'
import type { Floor, Invention } from '../../data/floors'
import QuizDialog from './QuizDialog'
import './FloorGallery.css'

type Props = {
  floor: Floor
}

/**
 * Un étage du musée vu de face : la molette fait défiler l'étage
 * horizontalement. Survoler un cadre ouvre la boîte de dialogue.
 */
export default function FloorGallery({ floor }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})

  // Molette -> défilement horizontal. On arrête la propagation pour que la
  // roulette des années (écoute globale sur window) ne change pas d'étage.
  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return
      e.preventDefault()
      e.stopPropagation()
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      el.scrollLeft += e.deltaMode === 1 ? delta * 40 : delta
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const active = floor.inventions.find((i) => i.id === activeId) ?? null

  return (
    <div className="floor">
      <div className="floor__scroller" ref={scrollerRef}>
        <div className="floor__track">
          <section className="floor__entrance">
            <div className="floor__intro">
              <p className="floor__kicker">Étage {floor.number}</p>
              <h1 className="floor__years">
                {floor.from} – {floor.to}
              </h1>
              <p className="floor__title">{floor.title}</p>
              <p className="floor__hint">Faites défiler pour visiter l'étage →</p>
            </div>
          </section>

          {floor.inventions.map((inv) => (
            <Exhibit
              key={inv.id}
              invention={inv}
              active={inv.id === activeId}
              answered={answers[inv.id] !== undefined}
              onOpen={() => setActiveId(inv.id)}
            />
          ))}

          <section className="floor__exit">
            <div className="floor__intro">
              <p className="floor__kicker">Fin de l'étage {floor.number}</p>
              <p className="floor__title">
                {Object.keys(answers).length} sur {floor.inventions.length} inventions découvertes
              </p>
              <p className="floor__hint">Reprenez l'ascenseur pour {floor.to + 1}</p>
            </div>
          </section>
        </div>
      </div>

      {active && (
        <QuizDialog
          key={active.id}
          invention={active}
          chosen={answers[active.id]}
          onAnswer={(i) => setAnswers((prev) => ({ ...prev, [active.id]: i }))}
          onClose={() => setActiveId(null)}
        />
      )}
    </div>
  )
}

type ExhibitProps = {
  invention: Invention
  active: boolean
  answered: boolean
  onOpen: () => void
}

function Exhibit({ invention, active, answered, onOpen }: ExhibitProps) {
  return (
    <section className={`exhibit${active ? ' exhibit--active' : ''}`}>
      <button
        type="button"
        className="exhibit__frame"
        onMouseEnter={onOpen}
        onFocus={onOpen}
        onClick={onOpen}
        aria-label={`${invention.name}, ${invention.year} : ouvrir la question`}
      >
        <span className="exhibit__mat">
          {invention.image ? (
            <img className="exhibit__image" src={invention.image} alt="" />
          ) : (
            <span className="exhibit__placeholder">Illustration à venir</span>
          )}
        </span>
      </button>
      <div className="exhibit__label">
        <span className="exhibit__name">{invention.name}</span>
        <span className="exhibit__year">{invention.year}</span>
        {answered && <span className="exhibit__seen">Découvert</span>}
      </div>
    </section>
  )
}
