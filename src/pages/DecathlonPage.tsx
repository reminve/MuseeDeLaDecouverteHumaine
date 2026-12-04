import { Fragment, useEffect, useEffectEvent, useRef, useState } from 'react'
import { DECATHLON_PRODUCTS, type DecathlonProduct } from '../data/decathlonProducts'
import './DecathlonPage.css'

type Props = {
  onChangeYear: (year: number) => void
  onProductDetailsChange?: (open: boolean) => void
}

type ReadingLevel = 'discovery' | 'technical'

const LEAVE_THRESHOLD = 900
const LEAVE_RESET_MS = 900

export default function DecathlonPage({
  onChangeYear,
  onProductDetailsChange,
}: Props) {
  const floorRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const leaveTimer = useRef<number | undefined>(undefined)
  const leaveAmount = useRef(0)
  const leftFloor = useRef(false)
  const [activeId, setActiveId] = useState<DecathlonProduct['id'] | null>(null)
  const [readingLevel, setReadingLevel] = useState<ReadingLevel>('discovery')
  const [selectedSize, setSelectedSize] = useState('')
  const [shoeSize, setShoeSize] = useState('')
  const [calmMode, setCalmMode] = useState(false)
  const [highContrast, setHighContrast] = useState(false)
  const [largeText, setLargeText] = useState(false)
  const [leaving, setLeaving] = useState(0)
  const active = DECATHLON_PRODUCTS.find((product) => product.id === activeId) ?? null

  function close() {
    setActiveId(null)
    setSelectedSize('')
    setShoeSize('')
    onProductDetailsChange?.(false)
  }

  function open(product: DecathlonProduct) {
    setActiveId(product.id)
    setSelectedSize('')
    setShoeSize('')
    onProductDetailsChange?.(true)
  }

  useEffect(() => () => onProductDetailsChange?.(false), [onProductDetailsChange])

  function resetExitProgress() {
    window.clearTimeout(leaveTimer.current)
    leaveAmount.current = 0
    setLeaving(0)
  }

  const onWheel = useEffectEvent((event: WheelEvent) => {
    const scroller = scrollerRef.current
    if (!scroller || event.ctrlKey) return

    if ((event.target as Element).closest('.decathlon__dialog')) {
      event.stopPropagation()
      return
    }

    event.preventDefault()
    event.stopPropagation()

    if (activeId !== null) {
      close()
      return
    }

    const raw = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX
    const delta = event.deltaMode === 1 ? raw * 40 : raw
    const remaining = scroller.scrollWidth - scroller.clientWidth - scroller.scrollLeft

    if (delta > 0) {
      if (remaining > 1) {
        resetExitProgress()
        const speed = remaining < 500 ? Math.max(0.3, remaining / 500) : 1
        scroller.scrollLeft += Math.min(remaining, delta * speed)
        return
      }

      if (leftFloor.current) return
      const progress = Math.min(1, leaveAmount.current + delta / LEAVE_THRESHOLD)
      leaveAmount.current = progress
      setLeaving(progress)
      window.clearTimeout(leaveTimer.current)
      if (progress === 1) {
        leftFloor.current = true
        onChangeYear(2027)
      } else {
        leaveTimer.current = window.setTimeout(resetExitProgress, LEAVE_RESET_MS)
      }
      return
    }

    if (scroller.scrollLeft > 1) {
      resetExitProgress()
      scroller.scrollLeft = Math.max(0, scroller.scrollLeft + delta)
      return
    }

    if (leftFloor.current) return
    const progress = Math.min(1, leaveAmount.current + Math.abs(delta) / LEAVE_THRESHOLD)
    leaveAmount.current = progress
    setLeaving(progress)
    window.clearTimeout(leaveTimer.current)
    if (progress === 1) {
      leftFloor.current = true
      onChangeYear(2025)
    } else {
      leaveTimer.current = window.setTimeout(resetExitProgress, LEAVE_RESET_MS)
    }
  })

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape' && activeId !== null) close()
  })

  useEffect(() => {
    const floor = floorRef.current
    if (!floor) return
    const wheel = (event: WheelEvent) => onWheel(event)
    const key = (event: KeyboardEvent) => onKey(event)
    floor.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('keydown', key)
    return () => {
      floor.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', key)
      window.clearTimeout(leaveTimer.current)
    }
  }, [])

  function readDescription() {
    if (!active || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const description =
      readingLevel === 'discovery' ? active.beginnerDescription : active.expertDescription
    window.speechSynthesis.speak(
      new SpeechSynthesisUtterance(`${active.name}. ${active.summary} ${description}`),
    )
  }

  function chooseSize(value: string) {
    setSelectedSize(value)
    if (active?.id === 'socks') {
      if (!value) {
        setShoeSize('')
        return
      }
      const size = Number(value)
      setSelectedSize(size <= 38 ? '35/38' : size <= 42 ? '39/42' : '43/46')
      setShoeSize(value)
    }
  }

  return (
    <div
      className={`floor floor--decathlon${calmMode ? ' decathlon--calm' : ''}${highContrast ? ' decathlon--contrast' : ''}${largeText ? ' decathlon--large-text' : ''}${active ? ' floor--zoomed' : ''}`}
      ref={floorRef}
    >
      <div
        className="floor__scroller"
        ref={scrollerRef}
        onClick={(event) => {
          if (active && !(event.target as Element).closest('.exhibit__frame, .decathlon__dialog')) {
            close()
          }
        }}
      >
        <div className="floor__track">
          <section className="floor__entrance">
            <div className="floor__intro">
              <p className="floor__kicker">Étage spécial · Decathlon</p>
              <h1 className="floor__years">2026</h1>
              <p className="floor__title">Le sport, en mieux.</p>
              <p className="floor__note">
                Des idées simples aux équipements de pointe : six objets, six façons de
                réinventer le mouvement.
              </p>
              <p className="floor__hint">Faites défiler pour visiter la galerie →</p>
              <p className="decathlon__floor-direction">↑ Retour · 2016–2025</p>
              <button className="decathlon__floor-link" type="button" onClick={() => onChangeYear(2025)}>
                Prendre l’ascenseur vers 2016–2025
              </button>
            </div>
          </section>

          {DECATHLON_PRODUCTS.map((product, index) => (
            <Fragment key={product.id}>
              <section className="exhibit">
                <button
                  type="button"
                  className="exhibit__frame"
                  onClick={() => open(product)}
                  aria-label={`${product.name} : découvrir la fiche produit`}
                >
                  <span className="exhibit__mat">
                    <span className={`exhibit__picture decathlon__art decathlon__art--${product.id}`}>
                      <ProductArtwork product={product} />
                    </span>
                  </span>
                </button>
                <div className="exhibit__label">
                  <span className="exhibit__name">{product.name}</span>
                  <span className="exhibit__year">{product.milestone}</span>
                </div>
                {index % 2 === 0 && (
                  <div className="bench" aria-hidden="true">
                    <span className="bench__seat" />
                    <span className="bench__leg" />
                    <span className="bench__leg" />
                  </div>
                )}
              </section>
              {index < DECATHLON_PRODUCTS.length - 1 && <DecathlonWindow />}
            </Fragment>
          ))}

          <section className="floor__exit">
            <div className="floor__intro">
              <p className="floor__kicker">Fin de l’étage spécial</p>
              <p className="floor__title">Le musée continue</p>
              <p className="floor__note">
                Scrollez vers le bas pour rejoindre 2027–2035, ou vers le haut pour revenir à
                2016–2025.
              </p>
              <div className="floor__leave" aria-hidden="true">
                <span className="floor__leave-bar" style={{ width: `${leaving * 100}%` }} />
              </div>
              <p className="floor__hint">Continuez à faire défiler ↓</p>
              <button className="decathlon__floor-link" type="button" onClick={() => onChangeYear(2027)}>
                Prendre l’ascenseur vers 2027–2035
              </button>
            </div>
          </section>
        </div>
      </div>

      <nav className="timeline decathlon__timeline" aria-label="Étage Decathlon">
        <span className="timeline__readout">2026</span>
        <span className="decathlon__logo">DECATHLON</span>
        <span className="decathlon__timeline-prompt">Faites défiler pour visiter</span>
      </nav>

      {active && (
        <section className="dialog decathlon__dialog" role="dialog" aria-modal="true" aria-labelledby="product-name">
          <header className="dialog__header">
            <div>
              <p className="dialog__year">{active.milestone}</p>
              <p className="decathlon__brand">{active.brand} · {active.category}</p>
              <h2 className="dialog__name" id="product-name">{active.name}</h2>
            </div>
            <button type="button" className="dialog__close" onClick={close} aria-label="Fermer">
              ×
            </button>
          </header>

          <p className="decathlon__product-summary">{active.summary}</p>
          {active.rating && active.reviewCount && (
            <p className="decathlon__rating">
              <span aria-label={`${active.rating} sur 5`}>★ {active.rating}</span>
              <span> · {active.reviewCount} avis</span>
            </p>
          )}

          <div className="decathlon__personalisation" aria-label="Adapter la description">
            <span>Votre niveau</span>
            <button
              type="button"
              aria-pressed={readingLevel === 'discovery'}
              onClick={() => setReadingLevel('discovery')}
            >
              Je découvre
            </button>
            <button
              type="button"
              aria-pressed={readingLevel === 'technical'}
              onClick={() => setReadingLevel('technical')}
            >
              Je connais
            </button>
          </div>
          <p className="decathlon__description" aria-live="polite">
            {readingLevel === 'discovery' ? active.beginnerDescription : active.expertDescription}
          </p>

          {active.sizes && (
            <div className="decathlon__size">
              <label htmlFor="product-size">
                {active.id === 'socks'
                  ? 'Ma pointure'
                  : active.id === 'easybreath'
                    ? 'Taille du masque'
                    : active.id === 'kipsta'
                      ? 'Taille du ballon'
                      : 'Taille du cadre'}
              </label>
              <select
                id="product-size"
                value={active.id === 'socks' ? shoeSize : selectedSize}
                onChange={(event) => chooseSize(event.target.value)}
              >
                <option value="">Choisir</option>
                {active.id === 'socks'
                  ? Array.from({ length: 12 }, (_, index) => String(index + 35)).map((size) => (
                      <option key={size} value={size}>{size}</option>
                    ))
                  : active.sizes.map((size) => <option key={size} value={size}>{size}</option>)}
              </select>
              {selectedSize && (
                <span className="decathlon__size-hint" role="status">
                  {active.id === 'socks'
                    ? `Votre pointure ${shoeSize} correspond au lot ${selectedSize}.`
                    : `Taille ${selectedSize} sélectionnée.`}
                </span>
              )}
              {active.id === 'gravel' && (
                <a className="decathlon__workshop-link" href="https://www.decathlon.fr/store-locator">
                  Essayer et demander conseil en atelier ↗
                </a>
              )}
            </div>
          )}

          <div className="decathlon__features">
            <h3>Ce qui change tout</h3>
            <ul>
              {active.benefits.map((benefit) => (
                <li key={benefit.label}>
                  <strong>{benefit.label}</strong>
                  <span>{benefit.value}</span>
                </li>
              ))}
            </ul>
          </div>

          <details className="decathlon__specs">
            <summary>Voir les caractéristiques</summary>
            <dl>
              {active.specs.map((spec) => (
                <div key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
          </details>

          <aside className="decathlon__advice">
            <strong>À associer : {active.accessory.name}</strong>
            <p>{active.accessory.reason}</p>
            {active.id === 'gravel' && (
              <a href="https://www.decathlon.fr/services/atelier" target="_blank" rel="noreferrer">
                Découvrir l’entretien en atelier ↗
              </a>
            )}
          </aside>

          {active.innovationUrl && (
            <a className="decathlon__story" href={active.innovationUrl} target="_blank" rel="noreferrer">
              L’histoire de cette innovation ↗
            </a>
          )}

          <div className="decathlon__accessibility">
            <button type="button" aria-pressed={calmMode} onClick={() => setCalmMode((value) => !value)}>
              {calmMode ? 'Quitter lecture épurée' : 'Lecture épurée'}
            </button>
            <button type="button" aria-pressed={highContrast} onClick={() => setHighContrast((value) => !value)}>
              Contraste renforcé
            </button>
            <button type="button" aria-pressed={largeText} onClick={() => setLargeText((value) => !value)}>
              Texte agrandi
            </button>
            <button type="button" onClick={readDescription} disabled={!('speechSynthesis' in window)}>
              Écouter
            </button>
          </div>

          <a className="decathlon__buy" href={active.productUrl} target="_blank" rel="noreferrer">
            {active.price} · Voir chez Decathlon ↗
          </a>
        </section>
      )}
    </div>
  )
}

function ProductArtwork({ product }: { product: DecathlonProduct }) {
  if (product.image) {
    return (
      <img
        className="exhibit__image"
        src={product.image}
        alt=""
        onError={(event) => {
          event.currentTarget.hidden = true
        }}
      />
    )
  }

  if (product.id === 'tent') {
    return (
      <svg viewBox="0 0 300 210" aria-hidden="true">
        <path d="M25 180 147 35l128 145z" fill="#0876cb" />
        <path d="m147 35 15 145h113z" fill="#e1efff" />
        <path d="m147 35-20 145h-102z" fill="#075ca6" />
        <path d="m127 180 20-80 22 80z" fill="#152e48" />
        <path d="M25 180h250v12H25z" fill="#f3c640" />
        <path d="M147 35 25 180m122-145 128 145" fill="none" stroke="#18344d" strokeWidth="5" />
      </svg>
    )
  }

  if (product.id === 'easybreath') {
    return (
      <svg viewBox="0 0 300 210" aria-hidden="true">
        <path d="M73 80q0-24 24-24h108q24 0 24 24v54q0 26-25 34l-53 18-53-18q-25-8-25-34z" fill="#0876cb" />
        <path d="M92 82q0-10 12-10h84q12 0 12 10v42q0 11-13 16l-35 12V99h-12v53l-35-12q-13-5-13-16z" fill="#b9e8f4" />
        <path d="M137 98h26v55l-13 7-13-7z" fill="#f4f8fc" />
        <path d="M181 65V35q0-15 15-15h25v12h-20q-8 0-8 8v29" fill="none" stroke="#075ca6" strokeWidth="12" />
        <path d="M195 20h30v12h-30z" fill="#f3c640" />
        <path d="M78 95H57v30h21m145-30h21v30h-21" fill="none" stroke="#075ca6" strokeWidth="8" />
      </svg>
    )
  }

  if (product.id === 'rcrf') {
    return (
      <svg viewBox="0 0 340 210" aria-hidden="true">
        <circle cx="78" cy="145" r="44" fill="none" stroke="#18344d" strokeWidth="7" />
        <circle cx="263" cy="145" r="44" fill="none" stroke="#18344d" strokeWidth="7" />
        <path d="m78 145 59-68 42 68H78l39-51h68l37 51m-98-68h-25m84 0 16 13" fill="none" stroke="#0876cb" strokeWidth="9" strokeLinejoin="round" />
        <path d="M117 77h-20m105 0h18m-93 68 23-68" fill="none" stroke="#18344d" strokeWidth="7" strokeLinecap="round" />
        <path d="m137 77 13-14h28m-71 14-13-11h-18" fill="none" stroke="#f3c640" strokeWidth="6" strokeLinecap="round" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 240 210" aria-hidden="true">
      <circle cx="120" cy="105" r="83" fill="#0876cb" />
      <path d="m120 22 29 22-11 34h-36L91 44zm-83 57 34-8 22 28-13 34-35 4-20-30zm166 0-34-8-22 28 13 34 35 4 20-30zm-127 82 4-32 33-14 30 14 4 32-35 27zm88 0-4-32-33-14 35-5 25 25-2 26z" fill="#f3c640" />
      <path d="m91 44 11 34-29-7zm58 0-11 34 29-7M38 109l42 24-35 4m157-28-42 24 35 4M80 161l42-14 35 14-2 0-35 27zm87 0-45-14 30-7z" fill="#f9fbff" />
    </svg>
  )
}

function DecathlonWindow() {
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
