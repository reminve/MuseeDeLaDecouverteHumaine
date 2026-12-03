import { useCallback, useEffect, useState } from 'react'
import ChatPage from './components/ChatPage'
import GlitchTransition from './components/GlitchTransition'
import MuseePage from './pages/MuseePage'

const THINKING_MS = 1500
type Phase = 'chat' | 'thinking' | 'glitch'

function usePath() {
  const [path, setPath] = useState(window.location.pathname)
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const navigate = useCallback((to: string) => {
    window.history.pushState(null, '', to)
    setPath(to)
  }, [])
  return { path, navigate }
}

function App() {
  const { path, navigate } = usePath()
  const [phase, setPhase] = useState<Phase>('chat')
  const [prompt, setPrompt] = useState<string | null>(null)

  // Fausse réflexion de l'IA, puis glitch.
  useEffect(() => {
    if (phase !== 'thinking') return
    const t = window.setTimeout(() => setPhase('glitch'), THINKING_MS)
    return () => window.clearTimeout(t)
  }, [phase])

  const goToMuseum = useCallback(() => navigate('/musee'), [navigate])

  if (path === '/musee') return <MuseePage />

  if (phase === 'glitch' && prompt) {
    return <GlitchTransition prompt={prompt} onDone={goToMuseum} />
  }

  return (
    <ChatPage
      prompt={prompt}
      thinking={phase === 'thinking'}
      onSubmit={(text) => {
        setPrompt(text)
        setPhase('thinking')
      }}
    />
  )
}

export default App
