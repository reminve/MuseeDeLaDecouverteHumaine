import { useEffect, useState } from 'react'
import type { FemriIntrusion, FemriStatus } from './femriPreferences'
import './FemriGuide.css'

const INTRUSION_OPTIONS: ReadonlyArray<{
  value: FemriIntrusion
  label: string
  description: string
}> = [
  {
    value: 'high',
    label: 'Complet',
    description: 'Interventions automatiques et relances',
  },
  {
    value: 'medium',
    label: 'Discret',
    description: 'Essentiel uniquement, sans relances',
  },
  {
    value: 'low',
    label: 'Minimal',
    description: 'Silencieux, bulle ouverte au clic',
  },
]

const INTRUSION_LABELS: Record<FemriIntrusion, string> = {
  high: 'Complet',
  medium: 'Discret',
  low: 'Minimal',
}

const INTRUSION_ORDER: readonly FemriIntrusion[] = ['high', 'medium', 'low']

export interface FemriGuideProps {
  visible: boolean
  message: string | null
  messageKey?: number
  avatars: string[]
  actionLabel?: string
  onAction?: () => void
  /** Second choix (ex. « Non merci »), affiché à côté de l'action principale. */
  secondaryActionLabel?: string
  onSecondaryAction?: () => void
  dismissible?: boolean
  /**
   * Femri attend une réponse (défi du casino) : la bulle reste ouverte, sans
   * croix ni moyen de la masquer ou de couper Femri, jusqu'au choix du visiteur.
   */
  locked?: boolean
  clearRightTimeline?: boolean
  side?: 'right' | 'left'
  panic?: boolean
  status: FemriStatus
  intrusion: FemriIntrusion
  soundMuted?: boolean
  forceOpenKey?: number
  onStatusChange: (status: FemriStatus) => void
  onIntrusionChange: (intrusion: FemriIntrusion) => void
  onToggleSoundMute?: () => void
  onRecall: () => void
  onRequestMessage?: () => void
}

export function FemriGuide({
  visible,
  message,
  messageKey = 0,
  avatars,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  dismissible = false,
  locked = false,
  clearRightTimeline = false,
  side = 'right',
  panic = false,
  status,
  intrusion,
  soundMuted = false,
  forceOpenKey = 0,
  onStatusChange,
  onIntrusionChange,
  onToggleSoundMute,
  onRecall,
  onRequestMessage,
}: FemriGuideProps) {
  const token = message ? `${messageKey}:${message}` : null

  const [typedState, setTypedState] = useState<{
    token: string | null
    shown: string
    speaking: boolean
    poseIndex: number
  }>({
    token,
    shown: '',
    speaking: false,
    poseIndex: 0,
  })
  const [dismissedToken, setDismissedToken] = useState<string | null>(null)
  const [manualOpenToken, setManualOpenToken] = useState<string | null>(null)
  const [prevForceOpenKey, setPrevForceOpenKey] = useState(forceOpenKey)

  if (forceOpenKey !== prevForceOpenKey) {
    setPrevForceOpenKey(forceOpenKey)
    setDismissedToken(null)
    if (token) {
      setManualOpenToken(token)
    }
  }

  const isLowIntrusion = intrusion === 'low'
  const isBubbleOpen =
    status === 'active' &&
    Boolean(token) &&
    (locked ||
      (isLowIntrusion
        ? manualOpenToken === token || Boolean(actionLabel)
        : !dismissible || dismissedToken !== token))

  useEffect(() => {
    if (!visible || status !== 'active' || !isBubbleOpen || !message || !token) {
      return
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion || intrusion === 'low') {
      const id = window.requestAnimationFrame(() => {
        setTypedState({
          token,
          shown: message,
          speaking: false,
          poseIndex: Math.max(0, avatars.length - 1),
        })
      })
      return () => window.cancelAnimationFrame(id)
    }

    let index = 0
    const intervalId = window.setInterval(() => {
      index += 1
      const done = index >= message.length
      const ratio = Math.min(0.999, index / message.length)
      const poseIndex =
        avatars.length > 1 ? Math.floor(ratio * avatars.length) : 0

      setTypedState({
        token,
        shown: message.slice(0, index),
        speaking: !done,
        poseIndex,
      })

      if (done) {
        window.clearInterval(intervalId)
      }
    }, 24)

    return () => window.clearInterval(intervalId)
  }, [avatars.length, intrusion, isBubbleOpen, message, status, token, visible])

  if (!visible) return null

  const positionClass =
    side === 'left'
      ? ' femri-position--left'
      : clearRightTimeline
        ? ' femri-position--clear-roulette'
        : ''

  const currentAvatar =
    typedState.token === token
      ? (avatars[Math.min(typedState.poseIndex, Math.max(0, avatars.length - 1))] ??
        avatars[0])
      : avatars[0]

  const soundIcon = soundMuted ? (
    <svg
      className="femri-sound-icon"
      viewBox="0 0 16 16"
      width="14"
      height="14"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path
        fill="currentColor"
        d="M2 6h3l4-3v10l-4-3H2V6zm9 1h1v1h1V7h1v1h-1v1h1v1h-1V9h-1v1h-1V9h1V8h-1V7z"
      />
    </svg>
  ) : (
    <svg
      className="femri-sound-icon"
      viewBox="0 0 16 16"
      width="14"
      height="14"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path
        fill="currentColor"
        d="M2 6h3l4-3v10l-4-3H2V6zm9 0h1v4h-1V6zm2-2h1v8h-1V4z"
      />
    </svg>
  )

  if (status === 'muted') {
    return (
      <div
        className={`femri-recall femri-recall--muted${positionClass}`}
        role="region"
        aria-label="Mascotte Femri coupée"
      >
        <button
          type="button"
          className="femri-recall__btn"
          onClick={onRecall}
          aria-label="Rappeler la mascotte Femri"
        >
          <span className="femri-recall__dot" aria-hidden="true" />
          <span>Rappeler Femri</span>
        </button>
        {onToggleSoundMute && (
          <button
            type="button"
            className={`femri-recall__sound${soundMuted ? ' femri-recall__sound--muted' : ''}`}
            onClick={onToggleSoundMute}
            aria-pressed={soundMuted}
            title={soundMuted ? 'Activer le son' : 'Couper le son'}
            aria-label={soundMuted ? 'Activer le son' : 'Couper le son'}
          >
            {soundIcon}
          </button>
        )}
      </div>
    )
  }

  const activeShown = typedState.token === token ? typedState.shown : ''
  const isSpeaking =
    isBubbleOpen &&
    (typedState.token === token ? typedState.speaking : Boolean(message))

  const toggleBubble = () => {
    if (locked) return
    if (!token) {
      onRequestMessage?.()
      return
    }
    if (isLowIntrusion) {
      setManualOpenToken((prev) => (prev === token ? null : token))
      return
    }
    if (!dismissible) return
    setDismissedToken((prev) => (prev === token ? null : token))
  }

  const handleCloseBubble = () => {
    if (!token) return
    if (isLowIntrusion) {
      setManualOpenToken(null)
    } else {
      setDismissedToken(token)
    }
  }

  const cycleIntrusion = () => {
    const idx = INTRUSION_ORDER.indexOf(intrusion)
    const next = INTRUSION_ORDER[(idx + 1) % INTRUSION_ORDER.length]
    if (next === 'low') {
      setManualOpenToken(null)
    } else {
      setDismissedToken(null)
    }
    onIntrusionChange(next)
  }

  const handleSelectIntrusion = (next: FemriIntrusion) => {
    if (next === intrusion) return
    if (next === 'low') {
      setManualOpenToken(null)
    } else {
      setDismissedToken(null)
    }
    onIntrusionChange(next)
  }

  const isAvatarInteractive =
    !locked && (dismissible || isLowIntrusion || Boolean(onRequestMessage))

  const handleBubbleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && isBubbleOpen && !locked && (dismissible || isLowIntrusion)) {
      event.stopPropagation()
      handleCloseBubble()
    }
  }

  return (
    <aside
      className={`femri-companion${isSpeaking ? ' femri-companion--speaking' : ''}${panic && !isLowIntrusion ? ' femri-companion--panic' : ''}${intrusion === 'medium' ? ' femri-companion--discreet' : ''}${intrusion === 'low' ? ' femri-companion--minimal' : ''}${side === 'left' ? ' femri-companion--left' : clearRightTimeline ? ' femri-companion--clear-roulette' : ''}`}
      aria-label="Femri, guide du musée"
      onKeyDown={handleBubbleKeyDown}
    >
      <span
        className="femri-sr-only"
        role={panic && !isLowIntrusion ? 'alert' : 'status'}
        aria-live={panic && !isLowIntrusion ? 'assertive' : 'polite'}
        aria-atomic="true"
      >
        {isBubbleOpen && message ? `Femri : ${message}` : ''}
      </span>

      {isBubbleOpen && (
        <div className="femri-companion__bubble">
          <div className="femri-companion__header">
            <span className="femri-companion__badge">FEMRI</span>
            <span className="femri-companion__role">GUIDE DU MUSÉE</span>
            {!locked && (dismissible || isLowIntrusion) && (
              <button
                type="button"
                className="femri-companion__close"
                onClick={handleCloseBubble}
                title="Masquer la bulle"
                aria-label="Masquer la bulle de Femri"
              >
                ×
              </button>
            )}
          </div>

          <p className="femri-companion__text" aria-hidden={isSpeaking || undefined}>
            {activeShown}
          </p>

          {actionLabel && onAction && (
            <div className="femri-companion__actions">
              {secondaryActionLabel && onSecondaryAction && (
                <button
                  type="button"
                  className="femri-companion__action femri-companion__action--secondary"
                  onClick={onSecondaryAction}
                >
                  {secondaryActionLabel}
                </button>
              )}
              <button
                type="button"
                className="femri-companion__action"
                onClick={onAction}
              >
                {actionLabel}
              </button>
            </div>
          )}

          <div
            className="femri-companion__controls"
            role="group"
            aria-label="Niveau d'intrusion de Femri"
          >
            <span className="femri-companion__controls-label">Intrusion</span>
            <div className="femri-companion__segmented">
              {INTRUSION_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`femri-companion__seg-btn${intrusion === option.value ? ' femri-companion__seg-btn--active' : ''}`}
                  onClick={() => handleSelectIntrusion(option.value)}
                  aria-pressed={intrusion === option.value}
                  title={option.description}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="femri-companion__character">
        <button
          type="button"
          className={`femri-companion__avatar-btn${isAvatarInteractive ? ' femri-companion__avatar-btn--interactive' : ''}`}
          onClick={toggleBubble}
          aria-expanded={isAvatarInteractive ? isBubbleOpen : undefined}
          aria-label={
            isBubbleOpen
              ? 'Masquer le message de Femri'
              : 'Afficher le message de Femri'
          }
          tabIndex={isAvatarInteractive ? 0 : -1}
        >
          {currentAvatar && (
            <img
              className="femri-companion__img"
              src={currentAvatar}
              alt=""
              aria-hidden="true"
              draggable={false}
            />
          )}
        </button>

        <div
          className="femri-companion__dock"
          role="toolbar"
          aria-label="Contrôles de la mascotte Femri"
        >
          {!isBubbleOpen && (
            <button
              type="button"
              className="femri-dock__btn femri-dock__btn--level"
              onClick={cycleIntrusion}
              title={`Niveau d'intrusion : ${INTRUSION_LABELS[intrusion]} (cliquer pour changer)`}
              aria-label={`Niveau d'intrusion : ${INTRUSION_LABELS[intrusion]}. Cliquer pour changer.`}
            >
              {INTRUSION_LABELS[intrusion]}
            </button>
          )}
          {onToggleSoundMute && (
            <button
              type="button"
              className={`femri-dock__btn femri-dock__btn--sound${soundMuted ? ' femri-dock__btn--muted' : ''}`}
              onClick={onToggleSoundMute}
              aria-pressed={soundMuted}
              title={soundMuted ? 'Activer le son' : 'Couper le son'}
              aria-label={soundMuted ? 'Activer le son' : 'Couper le son'}
            >
              {soundIcon}
              <span>{soundMuted ? 'Muet' : 'Son'}</span>
            </button>
          )}
          {!locked && (
            <button
              type="button"
              className="femri-dock__btn femri-dock__btn--danger"
              onClick={() => onStatusChange('muted')}
              title="Couper la mascotte"
              aria-label="Couper la mascotte Femri"
            >
              Couper
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
