import { Fragment, useEffect, useEffectEvent, useRef, useState } from 'react'
import { FLOORS, formatYear, type Floor, type Invention } from '../../data/floors'
import {
  CHALLENGE_QUESTIONS,
  canPlayChallenge,
  finishChallenge,
  getScore,
  offerChallenge,
  rewardQuiz,
  useScore,
  withdrawOffer,
  type ZeroEvent,
} from '../../game/score'
import ChallengeDialog from './ChallengeDialog'
import FloorTimeline from './FloorTimeline'
import QuizDialog from './QuizDialog'
import './FloorGallery.css'

type Props = {
  floor: Floor
  /** Demande à l'ascenseur d'aller à une autre année (étage). */
  onChangeYear: (year: number) => void
  /** Réponse donnée à une question (pour les réactions de Femri). */
  onAnswer?: (invention: Invention, correct: boolean) => void
  onActiveInventionChange?: (invention: Invention | null) => void
  onChallengeResult?: (correct: boolean, net: number, event?: ZeroEvent) => void
  onChallengeFinish?: (total: number, points: number) => void
  /** Femri coupé : pas de défi (ni proposition, ni blocage en fin d'étage). */
  femriActive?: boolean
  /** Dernier étage construit : la sortie mène à l'« étage mystère » (l'écran de fin). */
  isLast?: boolean
}

type Zoom = { scale: number; x: number; y: number }

/** Doit correspondre au CSS de `.dialog` : marge à droite et largeur. */
const DIALOG_RIGHT = 48
const DIALOG_GAP = 32
const dialogWidth = (w: number) => Math.min(460, Math.max(320, w * 0.34))
const TARGET_Y = 0.48
const MAX_SCALE = 2.2
/** Délai après une fermeture pendant lequel le survol ne rouvre rien. */
const REOPEN_COOLDOWN_MS = 500
/** Sur les derniers pixels de l'étage, le défilement ralentit. */
const SLOW_ZONE_PX = 500
const MIN_SPEED = 0.3
/** Molette à cumuler en butée de fin d'étage pour monter à l'étage suivant. */
const LEAVE_THRESHOLD = 900
/** Sans molette pendant ce délai, la jauge de sortie retombe. */
const LEAVE_RESET_MS = 900

/**
 * Un étage du musée vu de face : la molette fait défiler l'étage
 * horizontalement. Survoler un cadre zoome dessus (cadre à gauche)
 * et ouvre la question à droite.
 */
export default function FloorGallery({
  floor,
  onChangeYear,
  onAnswer,
  onActiveInventionChange,
  onChallengeResult,
  onChallengeFinish,
  femriActive = true,
  isLast = false,
}: Props) {
  const score = useScore()
  const challengeStatus = score.challenges[floor.number]
  const hasChallenge = floor.challenge.length >= CHALLENGE_QUESTIONS
  const challengeAvailable =
    hasChallenge && challengeStatus === undefined && canPlayChallenge(score)
  // Seul Femri propose le défi : coupé, il ne le propose pas et ne retient pas le visiteur.
  const canChallenge = challengeAvailable && femriActive
  // Le défi est proposé et accepté dans la bulle de Femri ; l'étage ne fait que l'afficher.
  const challengeOpen = score.active === floor.number
  const [challengeTotal, setChallengeTotal] = useState<number | null>(null)
  // Bout du défilement atteint, juste avant la transition d'étage (jauge de sortie) :
  // c'est là que Femri propose son défi.
  const [atEnd, setAtEnd] = useState(false)
  // Proposition en attente ou défi en cours : l'étage est figé (ni défilement, ni œuvre).
  const frozen = challengeOpen || score.offer === floor.number

  // En quittant l'étage sans avoir répondu, la proposition tombe.
  useEffect(() => () => withdrawOffer(floor.number), [floor.number])
  const floorRef = useRef<HTMLElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const coolingDown = useRef(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [zoom, setZoom] = useState<Zoom | null>(null)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [position, setPosition] = useState<number>(floor.from)
  // Jauge (0 -> 1) de sortie vers l'étage supérieur, remplie en scrollant en fin d'étage.
  const [leaving, setLeaving] = useState(0)
  const leaveTimer = useRef<number | undefined>(undefined)
  const leftFloor = useRef(false)
  const leaveAmount = useRef(0)

  /**
   * Points de repère « défilement -> année » : début de l'étage, chaque œuvre
   * centrée à l'écran, fin de l'étage. Entre deux repères, on interpole.
   */
  function anchors(): [number, number][] {
    const el = scrollerRef.current
    if (!el) return []
    const max = el.scrollWidth - el.clientWidth
    const points: [number, number][] = [[0, floor.from]]
    el.querySelectorAll<HTMLElement>('.exhibit').forEach((ex) => {
      const at = ex.offsetLeft + ex.offsetWidth / 2 - el.clientWidth / 2
      points.push([Math.min(max, Math.max(0, at)), Number(ex.dataset.year)])
    })
    points.push([max, floor.to])
    return points
  }

  function isAtEnd() {
    const el = scrollerRef.current
    if (!el) return false
    return el.scrollLeft >= el.scrollWidth - el.clientWidth - 2
  }

  function updatePosition() {
    const el = scrollerRef.current
    if (!el) return
    setAtEnd(isAtEnd())
    const pts = anchors()
    const x = el.scrollLeft
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      if (x <= x1) {
        setPosition(x1 === x0 ? y1 : y0 + ((x - x0) / (x1 - x0)) * (y1 - y0))
        return
      }
    }
    setPosition(floor.to)
  }

  function prefersReducedMotion(): boolean {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  }

  /**
   * Monter à l'étage suivant. Tant que le défi de l'étage est jouable et sans
   * réponse, Femri le propose d'abord (même si toutes les œuvres n'ont pas été
   * vues) : on ne monte qu'après « Relever le défi » ou « Non merci ».
   */
  function leaveUp() {
    if (leftFloor.current || frozen) return
    if (canChallenge) {
      leaveAmount.current = 0
      setLeaving(0)
      offerChallenge(floor.number)
      return
    }
    leftFloor.current = true
    onChangeYear(floor.to + 1)
  }

  function scrollToYear(year: number) {
    const el = scrollerRef.current
    if (!el || frozen) return
    if (activeId !== null) close(false)
    const pts = anchors()
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1]
      const [x1, y1] = pts[i]
      if (year <= y1) {
        const x = y1 === y0 ? x0 : x0 + ((year - y0) / (y1 - y0)) * (x1 - x0)
        el.scrollTo({ left: x, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
        return
      }
    }
  }

  function open(id: string, frame: HTMLElement) {
    if (frozen || id === activeId) return
    const floorEl = floorRef.current
    if (!floorEl) return

    // Zone à cadrer : le cadre et son cartel.
    const box = frame.getBoundingClientRect()
    const label = frame.parentElement?.querySelector('.exhibit__label')?.getBoundingClientRect()
    const bottom = label ? label.bottom : box.bottom
    const area = floorEl.getBoundingClientRect()

    // Position dans le mur (non zoomé), en tenant compte du défilement
    // et du zoom courant si on passe d'une œuvre à l'autre.
    const scroll = scrollerRef.current?.scrollLeft ?? 0
    const cur = zoom ?? { scale: 1, x: 0, y: 0 }
    const left = (box.left - area.left + scroll - cur.x) / cur.scale
    const top = (box.top - area.top - cur.y) / cur.scale
    const width = box.width / cur.scale
    const height = (bottom - box.top) / cur.scale

    // L'œuvre se cale dans l'espace libre à gauche de la boîte de dialogue.
    const freeWidth = area.width - DIALOG_RIGHT - dialogWidth(area.width) - DIALOG_GAP
    const scale = Math.min(MAX_SCALE, (area.height * 0.7) / height, (freeWidth * 0.85) / width)
    // Le mur zoomé doit toujours couvrir tout l'écran en hauteur.
    const y = area.height * TARGET_Y - (top + height / 2) * scale
    openerRef.current = frame
    setZoom({
      scale,
      x: freeWidth / 2 + scroll - (left + width / 2) * scale,
      y: Math.min(0, Math.max(area.height * (1 - scale), y)),
    })
    setActiveId(id)
  }

  function close(restoreFocus = true) {
    coolingDown.current = true
    window.setTimeout(() => (coolingDown.current = false), REOPEN_COOLDOWN_MS)
    setActiveId(null)
    setZoom(null)
    if (restoreFocus && openerRef.current) {
      const opener = openerRef.current
      window.requestAnimationFrame(() => opener.focus({ preventScroll: true }))
    }
  }

  // Molette -> défilement horizontal (et dézoom si une œuvre est ouverte).
  // On arrête la propagation pour que la roulette des années (écoute
  // globale sur window) ne change pas d'étage.
  const onWheel = useEffectEvent((e: WheelEvent) => {
    const el = scrollerRef.current
    if (!el || e.ctrlKey) return
    e.preventDefault()
    e.stopPropagation()
    // Pendant la proposition et le défi de Femri, l'étage ne bouge pas.
    if (frozen) return
    // Molette au-dessus de la question : on ne bouge pas.
    if ((e.target as Element).closest('.dialog')) return
    if (activeId !== null) {
      close(false)
      return
    }
    const raw = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
    const delta = e.deltaMode === 1 ? raw * 40 : raw
    const remaining = el.scrollWidth - el.clientWidth - el.scrollLeft

    // Retour en arrière dans l'étage avant de remonter à l'époque précédente.
    if (delta <= 0) {
      if (el.scrollLeft > 1 || floor.from <= FLOORS[0].from) {
        window.clearTimeout(leaveTimer.current)
        leaveAmount.current = 0
        setLeaving(0)
        el.scrollLeft = Math.max(0, el.scrollLeft + delta)
        return
      }

      if (leftFloor.current) return
      const next = Math.min(1, leaveAmount.current + Math.abs(delta) / LEAVE_THRESHOLD)
      leaveAmount.current = next
      setLeaving(next)
      window.clearTimeout(leaveTimer.current)
      if (next >= 1) {
        leftFloor.current = true
        onChangeYear(floor.from - 1)
      } else {
        leaveTimer.current = window.setTimeout(() => {
          leaveAmount.current = 0
          setLeaving(0)
        }, LEAVE_RESET_MS)
      }
      return
    }

    // Butée de fin d'étage : la molette remplit la jauge de sortie.
    if (remaining <= 1) {
      if (leftFloor.current) return
      // Défi pas encore proposé : Femri parle avant que la jauge de sortie démarre.
      if (canChallenge) {
        offerChallenge(floor.number)
        return
      }
      // Ref plutôt que l'état : plusieurs crans peuvent arriver avant un rendu.
      const next = Math.min(1, leaveAmount.current + delta / LEAVE_THRESHOLD)
      leaveAmount.current = next
      setLeaving(next)
      window.clearTimeout(leaveTimer.current)
      if (next >= 1) {
        leaveUp()
      } else {
        leaveTimer.current = window.setTimeout(() => {
          leaveAmount.current = 0
          setLeaving(0)
        }, LEAVE_RESET_MS)
      }
      return
    }

    // Ralentissement progressif à l'approche de la fin.
    window.clearTimeout(leaveTimer.current)
    leaveAmount.current = 0
    setLeaving(0)
    const speed = remaining < SLOW_ZONE_PX ? Math.max(MIN_SPEED, remaining / SLOW_ZONE_PX) : 1
    el.scrollLeft += Math.min(remaining, delta * speed)
  })

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (frozen) return
    if (e.key === 'Escape' && activeId !== null) {
      close(true)
      return
    }
    if (activeId !== null) return
    const target = e.target as HTMLElement | null
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable)
    ) {
      return
    }
    const el = scrollerRef.current
    if (!el) return
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth'
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      el.scrollBy({ left: 320, behavior })
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      el.scrollBy({ left: -320, behavior })
    } else if (e.key === 'Home') {
      e.preventDefault()
      el.scrollTo({ left: 0, behavior })
    } else if (e.key === 'End') {
      e.preventDefault()
      el.scrollTo({ left: el.scrollWidth, behavior })
    }
  })

  useEffect(() => {
    const el = floorRef.current
    if (!el) return
    const wheel = (e: WheelEvent) => onWheel(e)
    const key = (e: KeyboardEvent) => onKey(e)
    // Étage plus court que l'écran, ou redimensionnement : le bout peut être atteint sans défiler.
    const scroller = scrollerRef.current
    const resize = new ResizeObserver(() => {
      setAtEnd(isAtEnd())
    })
    if (scroller) resize.observe(scroller)
    el.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('keydown', key)
    return () => {
      el.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', key)
      resize.disconnect()
      window.clearTimeout(leaveTimer.current)
    }
  }, [])

  // Le défi démarre (accepté dans la bulle de Femri) : une question ouverte se referme.
  if (challengeOpen && activeId !== null) {
    setActiveId(null)
    setZoom(null)
  }

  const active = floor.inventions.find((i) => i.id === activeId) ?? null

  // Au bout de l'étage, quiz refermé, avec des points : Femri propose son défi.
  // Réévalué à chaque changement (points gagnés au dernier quiz, retour au bout…),
  // et non sur le seul événement de défilement, qui pouvait être manqué.
  const wantsOffer = canChallenge && atEnd && activeId === null && !challengeOpen
  useEffect(() => {
    if (wantsOffer && getScore().offer !== floor.number) offerChallenge(floor.number)
  }, [wantsOffer, floor.number])
  // Femri coupé pendant qu'une proposition attendait (quiz ouvert) : elle tombe.
  useEffect(() => {
    if (!femriActive) withdrawOffer(floor.number)
  }, [femriActive, floor.number])

  useEffect(() => {
    onActiveInventionChange?.(active)
    return () => onActiveInventionChange?.(null)
  }, [active, onActiveInventionChange])

  return (
    <main
      className={`floor floor--n${floor.number}${zoom ? ' floor--zoomed' : ''}`}
      ref={floorRef}
      aria-label={`Étage ${floor.number} : ${floor.title}`}
    >
      <div
        className={`floor__scroller${frozen ? ' floor__scroller--frozen' : ''}`}
        ref={scrollerRef}
        onScroll={updatePosition}
        onClick={(e) => {
          if (activeId !== null && !(e.target as Element).closest('.exhibit__frame')) close(false)
        }}
      >
        <div
          className="floor__track"
          style={zoom ? { transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` } : undefined}
        >
          <section className="floor__entrance">
            <div className="floor__intro">
              <p className="floor__kicker">
                Étage {floor.number}
                {floor.anticipation && ' · Anticipation'}
              </p>
              <h1 className="floor__years">
                {floor.from} – {floor.to}
              </h1>
              <p className="floor__title">{floor.title}</p>
              {floor.anticipation && (
                <p className="floor__note">À partir d'ici, l'histoire est imaginée.</p>
              )}
              <p className="floor__hint">
                Faites défiler ou utilisez ← → pour visiter l'étage
              </p>
              {floor.from > FLOORS[0].from && (
                <p className="floor__note">
                  Scrollez vers le haut au début de l'étage pour revenir à l'époque précédente.
                </p>
              )}
            </div>
          </section>

          {floor.inventions.map((inv, i) => (
            <Fragment key={inv.id}>
              <Exhibit
                invention={inv}
                active={inv.id === activeId}
                answered={answers[inv.id] !== undefined}
                anticipation={floor.anticipation}
                withBench={i % 2 === 0}
                onOpen={(frame) => open(inv.id, frame)}
              />
              {i < floor.inventions.length - 1 && <FakeWindow />}
            </Fragment>
          ))}

          <section className="floor__exit">
            <div className="floor__intro">
              <p className="floor__kicker">Fin de l'étage {floor.number}</p>
              {isLast && <p className="floor__years">Étage ?</p>}
              <p className="floor__title">
                {Object.keys(answers).length} sur{' '}
                {floor.inventions.filter((i) => !i.infoOnly).length} inventions découvertes
              </p>
              {hasChallenge && (
                <div className="challenge-offer">
                  <p className="challenge-offer__text">
                    {challengeOpen
                      ? 'Défi de Femri en cours…'
                      : score.eliminated
                        ? 'Éliminé des défis de Femri : plus de pari pour cette visite.'
                        : challengeStatus === 'played'
                          ? `Défi de Femri joué${challengeTotal !== null ? ` : ${challengeTotal >= 0 ? '+' : '−'}${Math.abs(challengeTotal)} points` : ''}.`
                          : challengeStatus === 'refused'
                            ? 'Défi de Femri refusé : vos points sont à l’abri.'
                            : challengeAvailable && !femriActive
                              ? 'Femri est coupé : rappelez-le pour qu’il vous propose son défi.'
                              : score.points === 0
                              ? canChallenge
                                ? 'Aucun point ? Femri vous en prête 10 pour jouer, une seule fois.'
                                : 'Gagnez des points aux quiz : Femri vous proposera ensuite de les jouer.'
                              : `Vous avez ${score.points} points à jouer avec Femri.`}
                  </p>
                  {canChallenge && !challengeOpen && (
                    <button
                      type="button"
                      className="challenge-offer__link"
                      onClick={() => offerChallenge(floor.number)}
                    >
                      Voir la proposition de Femri
                    </button>
                  )}
                </div>
              )}
              {isLast && (
                <p className="floor__note">Un dernier étage n'apparaît sur aucun plan du musée.</p>
              )}
              <p className="floor__hint">
                {isLast
                  ? "Scrollez ou cliquez ci-dessous pour monter à l'étage mystère"
                  : "Scrollez ou cliquez ci-dessous pour passer à l'étage supérieur"}
              </p>
              <button
                type="button"
                className="floor__exit-btn"
                disabled={frozen}
                onClick={leaveUp}
              >
                {isLast
                  ? "Monter à l'étage mystère →"
                  : "Passer à l'étage supérieur →"}
              </button>
              <div className="floor__leave" aria-hidden="true">
                <span className="floor__leave-bar" style={{ width: `${leaving * 100}%` }} />
              </div>
            </div>
          </section>
        </div>
      </div>

      <FloorTimeline
        from={floor.from}
        to={floor.to}
        position={position}
        onPick={scrollToYear}
        points={score.points}
      />

      {challengeOpen && (
        <ChallengeDialog
          floorNumber={floor.number}
          questions={floor.challenge.slice(0, CHALLENGE_QUESTIONS)}
          onResult={onChallengeResult}
          onFinish={(total) => {
            finishChallenge(floor.number)
            setChallengeTotal(total)
            onChallengeFinish?.(total, score.points)
          }}
        />
      )}

      {active && (
        <QuizDialog
          key={active.id}
          invention={active}
          anticipation={floor.anticipation}
          chosen={answers[active.id]}
          onAnswer={(i) => {
            setAnswers((prev) => ({ ...prev, [active.id]: i }))
            if (i === active.answer) rewardQuiz(active.id)
            onAnswer?.(active, i === active.answer)
          }}
          onClose={() => close(true)}
        />
      )}
    </main>
  )
}

type ExhibitProps = {
  invention: Invention
  active: boolean
  answered: boolean
  anticipation?: boolean
  withBench: boolean
  onOpen: (frame: HTMLElement) => void
}

function Exhibit({ invention, active, answered, anticipation, withBench, onOpen }: ExhibitProps) {
  return (
    <section
      className={`exhibit${active ? ' exhibit--active' : ''}${invention.special === 'nuit-info' ? ' exhibit--nuit-info' : ''}`}
      data-year={invention.year}
    >
      <button
        type="button"
        className="exhibit__frame"
        onClick={(e) => onOpen(e.currentTarget)}
        onFocus={(e) => {
          if (active) return
          const reduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
          e.currentTarget.scrollIntoView({
            inline: 'center',
            block: 'nearest',
            behavior: reduced ? 'auto' : 'smooth',
          })
        }}
        aria-label={`${invention.name}, ${formatYear(invention.year, anticipation)} : ${invention.infoOnly ? 'ouvrir la présentation' : 'ouvrir la question'}`}
      >
        <span className="exhibit__mat">
          <span className="exhibit__picture">
            {invention.image ? (
              <img className="exhibit__image" src={invention.image} alt="" />
            ) : (
              <span className="exhibit__placeholder">Illustration à venir</span>
            )}
          </span>
        </span>
      </button>
      <div className="exhibit__label">
        <span className="exhibit__name">{invention.name}</span>
        <span className="exhibit__year">{formatYear(invention.year, anticipation)}</span>
        {answered && <span className="exhibit__seen">Découvert</span>}
      </div>
      {withBench && (
        <div className="bench" aria-hidden="true">
          <span className="bench__seat" />
          <span className="bench__leg" />
          <span className="bench__leg" />
        </div>
      )}
    </section>
  )
}

/** Fausse fenêtre entre deux œuvres : ciel de nuit, quelques étoiles. */
function FakeWindow() {
  return (
    <section className="bay" aria-hidden="true">
      <div className="window">
        <span className="window__pane" />
        <span className="window__pane" />
        <span className="window__pane" />
        <span className="window__pane" />
        <span className="window__planet" />
      </div>
      <div className="window__sill" />
    </section>
  )
}
