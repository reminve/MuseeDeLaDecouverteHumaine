import { useCallback, useEffect, useRef, useState } from 'react'
import ChatPage from './components/ChatPage'
import GlitchTransition from './components/GlitchTransition'
import { YearRoulette } from './components/YearRoulette'
import MuseePage from './pages/MuseePage'
import './App.css'

const THINKING_MS = 1500
const DROP_TO_2006_DELAY_MS = 3000

type Phase = 'chat' | 'thinking' | 'glitch'
type RoulettePhase = 'intro' | 'to-2026' | 'waiting-2006' | 'to-2006' | 'interactive'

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
  const startsDirectlyOnMuseum = path === '/musee'

  const [phase, setPhase] = useState<Phase>('chat')
  const [prompt, setPrompt] = useState<string | null>(null)

  const [year, setYear] = useState(startsDirectlyOnMuseum ? 2006 : 2046)
  const [roulettePhase, setRoulettePhase] = useState<RoulettePhase>(
    startsDirectlyOnMuseum ? 'interactive' : 'intro',
  )
  const dropTimerRef = useRef<number | undefined>(undefined)

  const clearDropTimer = useCallback(() => {
    if (dropTimerRef.current !== undefined) {
      window.clearTimeout(dropTimerRef.current)
      dropTimerRef.current = undefined
    }
  }, [])

  useEffect(() => {
    return () => clearDropTimer()
  }, [clearDropTimer])

  // Fausse réflexion de l'IA, puis glitch + démarrage de la roulette (2046 -> 2026).
  useEffect(() => {
    if (phase !== 'thinking') return
    const t = window.setTimeout(() => {
      setPhase('glitch')
      clearDropTimer()
      setRoulettePhase('to-2026')
      setYear(2026)
    }, THINKING_MS)
    return () => window.clearTimeout(t)
  }, [clearDropTimer, phase])

  const handleYearCommit = useCallback(
    (settledYear: number) => {
      if (roulettePhase === 'to-2026' && settledYear === 2026) {
        setRoulettePhase('waiting-2006')
        clearDropTimer()
        dropTimerRef.current = window.setTimeout(() => {
          dropTimerRef.current = undefined
          setRoulettePhase('to-2006')
          setYear(2006)
        }, DROP_TO_2006_DELAY_MS)
      } else if (roulettePhase === 'to-2006' && settledYear === 2006) {
        setRoulettePhase('interactive')
      }
    },
    [clearDropTimer, roulettePhase],
  )

  const goToMuseum = useCallback(() => navigate('/musee'), [navigate])

  const isMuseum = path === '/musee'
  const isInteractive = roulettePhase === 'interactive'
  const maxYear = isInteractive ? 2047 : 2050

  let pageContent: React.ReactNode
  if (isMuseum) {
    pageContent = <MuseePage />
  } else if (phase === 'glitch' && prompt) {
    pageContent = <GlitchTransition prompt={prompt} onDone={goToMuseum} />
  } else {
    pageContent = (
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

  return (
    <>
      {pageContent}
      <aside className="roulette-overlay" aria-label="Horodatage chronologique">
        <YearRoulette
          minYear={2006}
          maxYear={maxYear}
          value={year}
          onChange={setYear}
          onYearCommit={handleYearCommit}
          interactive={isInteractive}
          surface={isMuseum ? 'light' : 'dark'}
          showGrid={false}
          globalWheel
          ariaLabel="Sélecteur d'année"
        />
      </aside>
    </>
  )
}

export default App
