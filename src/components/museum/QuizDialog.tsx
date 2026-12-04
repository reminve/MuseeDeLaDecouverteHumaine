import { formatYear, type Invention } from '../../data/floors'

type Props = {
  invention: Invention
  /** Étage d'anticipation : année affichée « vers … ». */
  anticipation?: boolean
  /** Réponse déjà donnée (index), ou undefined. */
  chosen: number | undefined
  onAnswer: (index: number) => void
  onClose: () => void
}

/** Carte de question, puis réponse et présentation de l'invention. */
export default function QuizDialog({ invention, anticipation, chosen, onAnswer, onClose }: Props) {
  const answered = chosen !== undefined
  const correct = chosen === invention.answer

  return (
    <div className="dialog" role="dialog" aria-label={invention.name}>
      <header className="dialog__header">
        <div>
          <p className="dialog__year">{formatYear(invention.year, anticipation)}</p>
          <h2 className="dialog__name">{invention.name}</h2>
        </div>
        <button type="button" className="dialog__close" onClick={onClose} aria-label="Fermer">
          ×
        </button>
      </header>

      {!answered ? (
        <>
          <p className="dialog__question">{invention.question}</p>
          <div className="dialog__options">
            {invention.options.map((opt, i) => (
              <button key={opt} type="button" className="dialog__option" onClick={() => onAnswer(i)}>
                {opt}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="dialog__result">
          <p className={`dialog__feedback ${correct ? 'dialog__feedback--ok' : 'dialog__feedback--ko'}`}>
            {correct
              ? 'Bonne réponse.'
              : `Pas tout à fait : la bonne réponse était « ${invention.options[invention.answer]} ».`}
          </p>
          <p className="dialog__text">{invention.text}</p>
          <button type="button" className="dialog__done" onClick={onClose}>
            Continuer la visite
          </button>
        </div>
      )}
    </div>
  )
}
