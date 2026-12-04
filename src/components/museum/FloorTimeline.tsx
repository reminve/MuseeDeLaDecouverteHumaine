type Props = {
  from: number
  to: number
  /** Année « continue » correspondant à la position dans l'étage. */
  position: number
  onPick: (year: number) => void
  /** Points de la visite, affichés à droite de la frise. */
  points?: number
}

/** Frise horizontale de l'étage, en haut de l'écran, synchronisée avec le défilement. */
export default function FloorTimeline({ from, to, position, onPick, points }: Props) {
  const years = Array.from({ length: to - from + 1 }, (_, i) => from + i)
  const current = Math.round(position)
  const pct = ((position - from) / (to - from)) * 100

  return (
    <nav className="timeline" aria-label="Frise de l'étage">
      <span className="timeline__readout" aria-hidden="true">
        {current}
      </span>
      <div className="timeline__ruler">
        <span className="timeline__marker" style={{ left: `${pct}%` }} aria-hidden="true" />
        {years.map((y) => (
          <button
            key={y}
            type="button"
            className={`timeline__tick${y === current ? ' timeline__tick--active' : ''}`}
            onClick={() => onPick(y)}
            aria-label={`Aller à ${y}`}
            aria-current={y === current ? 'step' : undefined}
          >
            <span className="timeline__bar" />
            <span className="timeline__year">{y}</span>
          </button>
        ))}
      </div>
      {points !== undefined && (
        <span className="timeline__points" aria-label={`${points} points`}>
          {points} pts
        </span>
      )}
    </nav>
  )
}
