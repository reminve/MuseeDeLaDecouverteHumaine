import { useEffect, useId, useRef } from 'react'
import { formatYear, type Invention } from '../../data/floors'

type Props = {
  invention: Invention
  anticipation?: boolean
  chosen: number | undefined
  onAnswer: (index: number) => void
  onClose: () => void
}

export default function QuizDialog({
  invention,
  anticipation,
  chosen,
  onAnswer,
  onClose,
}: Props) {
  const titleId = useId()
  const firstOptionRef = useRef<HTMLButtonElement>(null)
  const doneButtonRef = useRef<HTMLButtonElement>(null)

  const isInfoOnly = Boolean(invention.infoOnly)
  const answered = isInfoOnly || chosen !== undefined
  const correct = chosen === invention.answer

  useEffect(() => {
    if (answered) {
      doneButtonRef.current?.focus({ preventScroll: true })
    } else {
      firstOptionRef.current?.focus({ preventScroll: true })
    }
  }, [answered, invention.id])

  return (
    <div
      className={`dialog${invention.special === 'nuit-info' ? ' dialog--nuit-info' : ''}`}
      role="dialog"
      aria-labelledby={titleId}
    >
      <header className="dialog__header">
        <div>
          <p className="dialog__year">{formatYear(invention.year, anticipation)}</p>
          <h2 id={titleId} className="dialog__name">
            {invention.name}
          </h2>
        </div>
        <button
          type="button"
          className="dialog__close"
          onClick={onClose}
          aria-label="Fermer la fiche"
        >
          ×
        </button>
      </header>

      {!answered ? (
        <>
          <p className="dialog__question">{invention.question}</p>
          <div className="dialog__options">
            {invention.options.map((opt, i) => (
              <button
                key={opt}
                ref={i === 0 ? firstOptionRef : undefined}
                type="button"
                className="dialog__option"
                onClick={() => onAnswer(i)}
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="dialog__result">
          {!isInfoOnly && (
            <p
              role="status"
              aria-live="polite"
              className={`dialog__feedback ${correct ? 'dialog__feedback--ok' : 'dialog__feedback--ko'}`}
            >
              {correct
                ? 'Bonne réponse.'
                : `Pas tout à fait : la bonne réponse était « ${invention.options[invention.answer]} ».`}
            </p>
          )}
          <p className="dialog__text">{invention.text}</p>
          {invention.credit && (
            <p className="dialog__credit">
              Image :{' '}
              <a href={invention.credit.url} target="_blank" rel="noreferrer">
                {invention.credit.author}
              </a>
              , {invention.credit.license}
            </p>
          )}
          <button
            ref={doneButtonRef}
            type="button"
            className="dialog__done"
            onClick={onClose}
          >
            Continuer la visite
          </button>
        </div>
      )}
    </div>
  )
}
