import { useEffect } from 'react'
import ChatPage from './ChatPage'
import './GlitchTransition.css'

const GLITCH_MS = 1400
const FADE_MS = 400
const REDUCED_FADE_MS = 350

type Props = {
  prompt: string
  onDone: () => void
}

export default function GlitchTransition({ prompt, onDone }: Props) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const duration = prefersReduced ? REDUCED_FADE_MS : GLITCH_MS + FADE_MS
    const t = window.setTimeout(onDone, duration)
    return () => window.clearTimeout(t)
  }, [onDone, prefersReduced])

  return (
    <div className="glitch">
      <span className="glitch__sr-only" role="status" aria-live="polite">
        Transition vers le Musée de la Découverte Humaine…
      </span>
      <div className="glitch__page" aria-hidden="true">
        <ChatPage prompt={prompt} thinking onSubmit={() => {}} ghost />
      </div>
      <div
        className="glitch__fade"
        aria-hidden="true"
        style={{
          animation: prefersReduced
            ? `glitch-fade ${REDUCED_FADE_MS}ms ease-in forwards`
            : `glitch-fade ${FADE_MS}ms ease-in ${GLITCH_MS}ms forwards`,
        }}
      />
    </div>
  )
}
