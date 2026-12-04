import {
  Fragment,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { DECATHLON_PRODUCTS, type DecathlonProduct } from '../data/decathlonProducts'
import GravelSheet from './decathlon/GravelSheet'
import SocksSheet from './decathlon/SocksSheet'
import './DecathlonPage.css'

/** Éléments atteignables au clavier, pour garder le focus dans la fiche. */
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'

/** Tailles de texte proposées dans la fiche (ajustement typographique). */
const TEXT_SCALES = [
  { id: 1, label: 'A', name: 'Texte normal' },
  { id: 1.15, label: 'A+', name: 'Texte grand' },
  { id: 1.3, label: 'A++', name: 'Texte très grand' },
]

// Photos produits retravaillées comme les autres étages (7:5, palette réduite).
const PRODUCT_IMAGES = import.meta.glob<string>('../assets/decathlon/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
})
function productImage(product: DecathlonProduct): string | undefined {
  return PRODUCT_IMAGES[`../assets/decathlon/${product.id}.png`]
}

// Libellés courts de la frise.
const SHORT_LABELS: Record<DecathlonProduct['id'], string> = {
  tent: 'Tente',
  easybreath: 'Masque',
  socks: 'Chaussettes',
  gravel: 'Gravel',
  rcrf: 'Vélo route',
  kipsta: 'Ballon',
}

// Mêmes réglages de zoom que les autres étages (FloorGallery).
const DIALOG_RIGHT = 48
const DIALOG_GAP = 32
const dialogWidth = (w: number) => Math.min(460, Math.max(320, w * 0.34))
const TARGET_Y = 0.48
const MAX_SCALE = 2.2
const REOPEN_COOLDOWN_MS = 500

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
  const [calmMode, setCalmMode] = useState(false)
  const [highContrast, setHighContrast] = useState(false)
  const [textScale, setTextScale] = useState(1)
  const [readableFont, setReadableFont] = useState(false)
  const dialogRef = useRef<HTMLElement>(null)
  const [leaving, setLeaving] = useState(0)
  const [zoom, setZoom] = useState<{ scale: number; x: number; y: number } | null>(null)
  const [position, setPosition] = useState(0)
  const [seen, setSeen] = useState<Set<DecathlonProduct['id']>>(() => new Set())
  const coolingDown = useRef(false)
  const openerRef = useRef<HTMLElement | null>(null)
  const active = DECATHLON_PRODUCTS.find((product) => product.id === activeId) ?? null

  function close(restoreFocus = true) {
    coolingDown.current = true
    window.setTimeout(() => (coolingDown.current = false), REOPEN_COOLDOWN_MS)
    setActiveId(null)
    setZoom(null)
    setSelectedSize('')
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    onProductDetailsChange?.(false)
    if (restoreFocus && openerRef.current) {
      const opener = openerRef.current
      window.requestAnimationFrame(() => opener.focus({ preventScroll: true }))
    }
  }

  /** Ouvre la fiche : le cadre se cale à gauche, la fiche à droite (comme les autres étages). */
  function open(product: DecathlonProduct, frame: HTMLElement, fromHover = false) {
    if (product.id === activeId) return
    if (fromHover && (activeId !== null || coolingDown.current)) return
    const floorEl = floorRef.current
    if (!floorEl) return

    const box = frame.getBoundingClientRect()
    const label = frame.parentElement?.querySelector('.exhibit__label')?.getBoundingClientRect()
    const bottom = label ? label.bottom : box.bottom
    const area = floorEl.getBoundingClientRect()
    const scroll = scrollerRef.current?.scrollLeft ?? 0
    const cur = zoom ?? { scale: 1, x: 0, y: 0 }
    const left = (box.left - area.left + scroll - cur.x) / cur.scale
    const top = (box.top - area.top - cur.y) / cur.scale
    const width = box.width / cur.scale
    const height = (bottom - box.top) / cur.scale

    const freeWidth = area.width - DIALOG_RIGHT - dialogWidth(area.width) - DIALOG_GAP
    const scale = Math.min(MAX_SCALE, (area.height * 0.7) / height, (freeWidth * 0.85) / width)
    const y = area.height * TARGET_Y - (top + height / 2) * scale
    openerRef.current = frame
    setZoom({
      scale,
      x: freeWidth / 2 + scroll - (left + width / 2) * scale,
      y: Math.min(0, Math.max(area.height * (1 - scale), y)),
    })
    setActiveId(product.id)
    setSeen((prev) => new Set(prev).add(product.id))
    setSelectedSize('')
    // Géométrie variable : le gravel s'adresse d'abord à un public confirmé.
    setReadingLevel(product.id === 'gravel' ? 'technical' : 'discovery')
    onProductDetailsChange?.(true)
  }

  // À l'ouverture d'une fiche, le focus passe sur son titre (annoncé par les lecteurs
  // d'écran) ; il revient au cadre à la fermeture (voir `close`).
  useEffect(() => {
    if (activeId === null) return
    dialogRef.current?.querySelector<HTMLElement>('.dialog__name')?.focus({ preventScroll: true })
  }, [activeId])

  /** Piège à focus : Tab et Maj+Tab bouclent dans la fiche ouverte. */
  function trapFocus(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.key !== 'Tab' || !dialogRef.current) return
    const items = [...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (el) => el.offsetParent !== null,
    )
    if (items.length === 0) return
    const first = items[0]
    const last = items[items.length - 1]
    const current = document.activeElement
    if (event.shiftKey && (current === first || !dialogRef.current.contains(current))) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && current === last) {
      event.preventDefault()
      first.focus()
    }
  }

  /** Position dans la frise : 0 = premier produit, 5 = dernier (interpolé au défilement). */
  function anchors(): number[] {
    const el = scrollerRef.current
    if (!el) return []
    const max = el.scrollWidth - el.clientWidth
    return [...el.querySelectorAll<HTMLElement>('.exhibit')].map((ex) =>
      Math.min(max, Math.max(0, ex.offsetLeft + ex.offsetWidth / 2 - el.clientWidth / 2)),
    )
  }

  function updatePosition() {
    const el = scrollerRef.current
    const pts = anchors()
    if (!el || pts.length === 0) return
    const x = el.scrollLeft
    if (x <= pts[0]) return setPosition(0)
    for (let i = 1; i < pts.length; i++) {
      if (x <= pts[i]) {
        setPosition(i - 1 + (x - pts[i - 1]) / Math.max(1, pts[i] - pts[i - 1]))
        return
      }
    }
    setPosition(pts.length - 1)
  }

  function scrollToProduct(index: number) {
    const el = scrollerRef.current
    const pts = anchors()
    if (!el || pts[index] === undefined) return
    if (activeId !== null) close(false)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: pts[index], behavior: reduced ? 'auto' : 'smooth' })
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
      close(false)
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
    const features = active.benefits.map((b) => `${b.label} : ${b.value}`).join('. ')
    const utterance = new SpeechSynthesisUtterance(
      `${active.name}. ${active.summary} ${description} ${features}. Prix : ${active.price}.`,
    )
    utterance.lang = 'fr-FR'
    window.speechSynthesis.speak(utterance)
  }

  const current = Math.round(position)

  return (
    <div
      className={`floor floor--decathlon${calmMode ? ' decathlon--calm' : ''}${highContrast ? ' decathlon--contrast' : ''}${readableFont ? ' decathlon--readable' : ''}${active ? ' floor--zoomed' : ''}`}
      style={{ '--text-scale': textScale } as CSSProperties}
      ref={floorRef}
    >
      <div
        className="floor__scroller"
        ref={scrollerRef}
        onScroll={updatePosition}
        onClick={(event) => {
          if (active && !(event.target as Element).closest('.exhibit__frame, .decathlon__dialog')) {
            close()
          }
        }}
      >
        <div
          className="floor__track"
          style={zoom ? { transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` } : undefined}
        >
          <section className="floor__entrance">
            {/* Enseigne suspendue au-dessus de l'accueil de l'étage. */}
            <div className="decathlon__sign" role="img" aria-label="Decathlon, 50 ans">
              <span className="decathlon__sign-logo" />
            </div>
            <div className="floor__intro">
              <p className="floor__kicker">Étage spécial · Decathlon</p>
              <h1 className="floor__years">2026</h1>
              <p className="floor__title">Le sport, en mieux.</p>
              <p className="floor__note">
                Six objets, six façons de réinventer le mouvement.
              </p>
              <p className="floor__hint">Faites défiler pour visiter l’étage →</p>
              <button className="decathlon__floor-link" type="button" onClick={() => onChangeYear(2025)}>
                ↑ Redescendre en 2016–2025
              </button>
            </div>
          </section>

          {DECATHLON_PRODUCTS.map((product, index) => (
            <Fragment key={product.id}>
              <section className="exhibit">
                <button
                  type="button"
                  className="exhibit__frame"
                  onClick={(event) => open(product, event.currentTarget)}
                  aria-label={`${product.name} : découvrir la fiche produit`}
                >
                  <span className="exhibit__mat">
                    <span className="exhibit__picture">
                      <ProductArtwork product={product} />
                      {/* Zone de survol réduite, comme sur les autres étages. */}
                      <span
                        className="exhibit__hotspot"
                        aria-hidden="true"
                        onMouseEnter={(event) => {
                          const frame = event.currentTarget.closest('button')
                          if (frame) open(product, frame, true)
                        }}
                      />
                    </span>
                  </span>
                </button>
                <div className="exhibit__label">
                  <span className="decathlon__label-brand">{product.brand}</span>
                  <span className="exhibit__name">{product.name}</span>
                  <span className="exhibit__year">{product.milestone}</span>
                  {seen.has(product.id) && <span className="exhibit__seen">Découvert</span>}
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
              <p className="floor__title">
                {seen.size} sur {DECATHLON_PRODUCTS.length} produits découverts
              </p>
              <p className="floor__hint">Scrollez pour passer à l’étage supérieur ↓</p>
              <div className="floor__leave" aria-hidden="true">
                <span className="floor__leave-bar" style={{ width: `${leaving * 100}%` }} />
              </div>
              <button className="decathlon__floor-link" type="button" onClick={() => onChangeYear(2027)}>
                Monter en 2027–2035 ↓
              </button>
            </div>
          </section>
        </div>
      </div>

      <nav className="timeline decathlon__timeline" aria-label="Frise de l’étage Decathlon">
        <span className="timeline__readout">2026</span>
        <div className="timeline__ruler">
          <span
            className="timeline__marker"
            style={{ left: `${(position / (DECATHLON_PRODUCTS.length - 1)) * 100}%` }}
            aria-hidden="true"
          />
          {DECATHLON_PRODUCTS.map((product, index) => (
            <button
              key={product.id}
              type="button"
              className={`timeline__tick${index === current ? ' timeline__tick--active' : ''}`}
              onClick={() => scrollToProduct(index)}
              aria-label={`Aller à ${product.name}`}
            >
              <span className="timeline__bar" />
              <span className="timeline__year">{SHORT_LABELS[product.id]}</span>
            </button>
          ))}
        </div>
      </nav>

      {active && (
        <section
          ref={dialogRef}
          className={`dialog decathlon__dialog decathlon__dialog--${active.id}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-name"
          onKeyDown={trapFocus}
        >
          <header className="dialog__header">
            <div>
              <p className="dialog__year">{active.milestone}</p>
              <p className="decathlon__brand">{active.brand} · {active.category}</p>
              <h2 className="dialog__name" id="product-name" tabIndex={-1}>{active.name}</h2>
            </div>
            <button type="button" className="dialog__close" onClick={() => close()} aria-label="Fermer la fiche">
              ×
            </button>
          </header>

          {/* Réglages de lecture en tête de fiche : accessibles avant le contenu. */}
          <div className="decathlon__accessibility" role="group" aria-label="Confort de lecture">
            <button type="button" aria-pressed={calmMode} onClick={() => setCalmMode((value) => !value)}>
              Lecture épurée
            </button>
            <button type="button" aria-pressed={highContrast} onClick={() => setHighContrast((value) => !value)}>
              Contraste renforcé
            </button>
            <button type="button" aria-pressed={readableFont} onClick={() => setReadableFont((value) => !value)}>
              Police lisible
            </button>
            {TEXT_SCALES.map((scale) => (
              <button
                key={scale.id}
                type="button"
                aria-pressed={textScale === scale.id}
                aria-label={scale.name}
                onClick={() => setTextScale(scale.id)}
              >
                {scale.label}
              </button>
            ))}
            <button type="button" onClick={readDescription} disabled={!('speechSynthesis' in window)}>
              Écouter
            </button>
          </div>

          <p className="decathlon__product-summary">{active.summary}</p>
          {active.rating && active.reviewCount && (
            <p className="decathlon__rating">
              <span aria-hidden="true">★ {active.rating}</span>
              <span className="decathlon__sr-only">Note de {active.rating} sur 5</span>
              <span> · {active.reviewCount} avis</span>
            </p>
          )}

          <div className="decathlon__personalisation" role="group" aria-label="Adapter la description à mon niveau">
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

          {active.id === 'socks' ? (
            <SocksSheet key={active.id} />
          ) : active.id === 'gravel' ? (
            <GravelSheet key={active.id} />
          ) : (
            <>
              {active.sizes && (
                <div className="decathlon__size">
                  <label htmlFor="product-size">
                    {active.id === 'easybreath'
                      ? 'Taille du masque'
                      : active.id === 'kipsta'
                        ? 'Taille du ballon'
                        : 'Taille du cadre'}
                  </label>
                  <select
                    id="product-size"
                    value={selectedSize}
                    onChange={(event) => setSelectedSize(event.target.value)}
                  >
                    <option value="">Choisir</option>
                    {active.sizes.map((size) => <option key={size} value={size}>{size}</option>)}
                  </select>
                  {selectedSize && (
                    <span className="decathlon__size-hint" role="status">
                      Taille {selectedSize} sélectionnée.
                    </span>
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
              </aside>
            </>
          )}

          {active.innovationUrl && (
            <a className="decathlon__story" href={active.innovationUrl} target="_blank" rel="noreferrer">
              L’histoire de cette innovation ↗
            </a>
          )}

          <a className="decathlon__buy" href={active.productUrl} target="_blank" rel="noreferrer">
            {active.price} · Voir chez Decathlon ↗
          </a>
        </section>
      )}
    </div>
  )
}

function ProductArtwork({ product }: { product: DecathlonProduct }) {
  const src = productImage(product)
  return src ? (
    <img className="exhibit__image" src={src} alt="" />
  ) : (
    <span className="exhibit__placeholder">Illustration à venir</span>
  )
}

/** Fenêtre ouverte sur la montagne (clin d’œil aux Alpes, berceau de Quechua). */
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
