import { useEffect, useState } from 'react'
import './FemriGuide.css'

export interface FemriGuideProps {
  visible: boolean
  message: string | null
  avatars: string[]
  actionLabel?: string
  onAction?: () => void
  dismissible?: boolean
}

export function FemriGuide({
  visible,
  message,
  avatars,
  actionLabel,
  onAction,
  dismissible = false,
}: FemriGuideProps) {
  const [typedState, setTypedState] = useState<{
    source: string | null
    shown: string
    speaking: boolean
    poseIndex: number
  }>({
    source: message,
    shown: '',
    speaking: false,
    poseIndex: 0,
  })
  const [dismissedForMessage, setDismissedForMessage] = useState<string | null>(
    null,
  )

  const isBubbleOpen =
    Boolean(message) && (!dismissible || dismissedForMessage !== message)

  useEffect(() => {
    if (!visible || !message) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) {
      const id = window.requestAnimationFrame(() => {
        setTypedState({
          source: message,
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
        source: message,
        shown: message.slice(0, index),
        speaking: !done,
        poseIndex,
      })

      if (done) {
        window.clearInterval(intervalId)
      }
    }, 24)

    return () => window.clearInterval(intervalId)
  }, [avatars.length, message, visible])

  if (!visible) return null

  const activeShown =
    typedState.source === message ? typedState.shown : ''
  const isSpeaking =
    typedState.source === message ? typedState.speaking : Boolean(message)
  const poseIdx =
    typedState.source === message
      ? Math.min(typedState.poseIndex, Math.max(0, avatars.length - 1))
      : 0
  const currentAvatar = avatars[poseIdx] ?? avatars[0]

  const toggleBubble = () => {
    if (!dismissible || !message) return
    setDismissedForMessage((prev) => (prev === message ? null : message))
  }

  return (
    <aside
      className={`femri-companion${isSpeaking ? ' femri-companion--speaking' : ''}`}
      aria-label="Femri, guide du musée"
    >
      {isBubbleOpen && (
        <div className="femri-companion__bubble" role="status" aria-live="polite">
          <div className="femri-companion__header">
            <span className="femri-companion__badge">FEMRI</span>
            <span className="femri-companion__role">GUIDE DU MUSÉE</span>
            {dismissible && (
              <button
                type="button"
                className="femri-companion__close"
                onClick={() => setDismissedForMessage(message)}
                aria-label="Masquer la bulle de Femri"
              >
                ×
              </button>
            )}
          </div>

          <p className="femri-companion__text">{activeShown}</p>

          {actionLabel && onAction && (
            <button
              type="button"
              className="femri-companion__action"
              onClick={onAction}
            >
              {actionLabel}
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        className={`femri-companion__avatar-btn${dismissible ? ' femri-companion__avatar-btn--interactive' : ''}`}
        onClick={toggleBubble}
        aria-label={
          dismissible
            ? isBubbleOpen
              ? 'Masquer le message de Femri'
              : 'Afficher le message de Femri'
            : 'Femri, guide du musée'
        }
        tabIndex={dismissible ? 0 : -1}
      >
        {currentAvatar && (
          <img
            className="femri-companion__img"
            src={currentAvatar}
            alt="Femri"
            draggable={false}
          />
        )}
      </button>
    </aside>
  )
}
