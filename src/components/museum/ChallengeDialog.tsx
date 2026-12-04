import { useEffect, useId, useRef, useState } from 'react'
import type { ChallengeQuestion } from '../../data/floors'
import { BAILOUT_POINTS, PAYOUT, settleChallenge, useScore, type ZeroEvent } from '../../game/score'

type Props = {
  floorNumber: number
  questions: ChallengeQuestion[]
  /** Résultat d'une question, pour les réactions de Femri. */
  onResult?: (correct: boolean, net: number, event?: ZeroEvent) => void
  /** Fin du défi (ou élimination), avec le gain net total des mises. */
  onFinish: (total: number) => void
}

const STAKES = [10, 25, 50]

/**
 * Défi de Femri en fin d'étage : trois questions plus difficiles. Avant
 * chacune, le visiteur mise une partie de ses points ; une bonne réponse
 * rapporte toujours deux fois la mise, une mauvaise la fait perdre.
 */
export default function ChallengeDialog({ floorNumber, questions, onResult, onFinish }: Props) {
  const titleId = useId()
  const { points } = useScore()
  const [index, setIndex] = useState(0)
  const [stake, setStake] = useState(() => Math.min(STAKES[0], points))
  const [chosen, setChosen] = useState<number | null>(null)
  const [net, setNet] = useState(0)
  const [total, setTotal] = useState(0)
  const [event, setEvent] = useState<ZeroEvent>()
  const firstRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  const question = questions[index]
  const answered = chosen !== null
  const correct = chosen === question.answer
  const isLast = index === questions.length - 1
  const eliminated = answered && event === 'eliminated'

  useEffect(() => {
    ;(answered ? nextRef : firstRef).current?.focus({ preventScroll: true })
  }, [answered, index])

  function answer(option: number) {
    const result = settleChallenge(stake, option === question.answer)
    setChosen(option)
    setNet(result.net)
    setEvent(result.event)
    setTotal((t) => t + result.net)
    onResult?.(option === question.answer, result.net, result.event)
  }

  function next() {
    if (isLast || eliminated) {
      onFinish(total)
      return
    }
    setIndex((i) => i + 1)
    setChosen(null)
    setEvent(undefined)
    setStake((s) => Math.min(s, points))
  }

  const stakes = [...STAKES.filter((s) => s < points), points]

  return (
    <div className="dialog challenge" role="dialog" aria-labelledby={titleId}>
      <header className="dialog__header">
        <div>
          <p className="dialog__year">
            Défi de Femri · étage {floorNumber} · question {index + 1}/{questions.length}
          </p>
          <h2 id={titleId} className="dialog__name">
            Mise doublée ou perdue
          </h2>
        </div>
      </header>

      <p className="dialog__question">{question.question}</p>

      {!answered ? (
        <>
          <div className="challenge__stake" role="group" aria-label="Points misés">
            <span>Je mise</span>
            {stakes.map((s) => (
              <button
                key={s}
                ref={s === stakes[0] ? firstRef : undefined}
                type="button"
                className="challenge__chip"
                aria-pressed={stake === s}
                onClick={() => setStake(s)}
              >
                {s === points && s !== STAKES[0] ? `Tout (${s})` : s}
              </button>
            ))}
          </div>
          <p className="challenge__payout">
            Bonne réponse : +{stake * (PAYOUT - 1)} points (×{PAYOUT}) · sinon −{stake}
          </p>
          <div className="dialog__options">
            {question.options.map((opt, i) => (
              <button key={opt} type="button" className="dialog__option" onClick={() => answer(i)}>
                {opt}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="dialog__result">
          <p
            role="status"
            className={`dialog__feedback ${correct ? 'dialog__feedback--ok' : 'dialog__feedback--ko'}`}
          >
            {correct ? `Doublé ! +${net} points.` : `Perdu : −${-net} points.`}
          </p>
          <p className="dialog__text">
            {correct ? '' : `La bonne réponse était « ${question.options[question.answer]} ». `}
            {question.explanation}
          </p>
          {event === 'bailout' && (
            <p className="challenge__notice">
              Plus aucun point ! Femri vous dépanne de {BAILOUT_POINTS} points, une seule fois :
              si vous retombez à zéro, vous serez éliminé des défis.
            </p>
          )}
          {eliminated && (
            <p className="challenge__notice challenge__notice--out">
              Retour à zéro : vous êtes éliminé. Femri ne vous proposera plus de défi pendant
              cette visite.
            </p>
          )}
          <button ref={nextRef} type="button" className="dialog__done" onClick={next}>
            {isLast || eliminated ? 'Voir le bilan' : 'Question suivante'}
          </button>
        </div>
      )}
    </div>
  )
}
