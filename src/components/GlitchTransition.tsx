import { useEffect } from 'react'
import ChatPage from './ChatPage'
import './GlitchTransition.css'

const GLITCH_MS = 1400
const FADE_MS = 400

type Props = {
  prompt: string
  onDone: () => void
}

/** La page de chat tremble et se décale en couleurs, puis fond vers le blanc. */
export default function GlitchTransition({ prompt, onDone }: Props) {
  useEffect(() => {
    const t = window.setTimeout(onDone, GLITCH_MS + FADE_MS)
    return () => window.clearTimeout(t)
  }, [onDone])

  return (
    <div className="glitch" aria-hidden="true">
      <div className="glitch__page">
        <ChatPage prompt={prompt} thinking onSubmit={() => {}} ghost />
      </div>
      <div
        className="glitch__fade"
        style={{ animation: `glitch-fade ${FADE_MS}ms ease-in ${GLITCH_MS}ms forwards` }}
      />
    </div>
  )
}
