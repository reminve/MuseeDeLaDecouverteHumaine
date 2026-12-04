import { useCallback, useEffect, useRef, useState } from 'react'
import { LithaCoffeeComponent } from './components/litha-coffee/react'
import ChatPage from './components/ChatPage'
import GlitchTransition from './components/GlitchTransition'
import { YearRoulette } from './components/YearRoulette'
import MuseePage from './pages/MuseePage'
import { getFloor } from './data/floors'
import Nuclear404Page from './pages/Nuclear404Page'
import './App.css'

const FINAL_SCROLL_YEAR = 2047
const FINAL_SCROLL_ROUTE = '/akira'

const THINKING_MS = 1500
const SPIN_TO_2026_MS = 2400
const DROP_TO_2006_DELAY_MS = 3000
const SPIN_TO_2006_MS = 1400
const ELEVATOR_DOOR_CLOSE_MS = 650
const INTRO_ELEVATOR_EXTRACTION_MS = 4400
const FLOOR_ELEVATOR_MS = 1500

type Phase = 'chat' | 'thinking' | 'glitch' | 'elevator-closing' | 'museum'
type RoulettePhase =
  | 'intro'
  | 'to-2026'
  | 'waiting-2006'
  | 'to-2006'
  | 'floor-transition'
  | 'opening-doors'
  | 'interactive'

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
  const startsOnDecathlon = path === '/musee/decathlon'
  const startsDirectlyOnMuseum = path === '/musee' || startsOnDecathlon
  const startsOnNotFound = path !== '/' && path !== '/musee' && !startsOnDecathlon

  const [phase, setPhase] = useState<Phase>(
    startsDirectlyOnMuseum || startsOnNotFound ? 'museum' : 'chat',
  )
  const [prompt, setPrompt] = useState<string | null>(null)
  const [elevatorExploding, setElevatorExploding] = useState(false)

  const [year, setYear] = useState(
    startsOnNotFound ? FINAL_SCROLL_YEAR : startsOnDecathlon ? 2026 : startsDirectlyOnMuseum ? 2006 : 2046,
  )
  const [liveYear, setLiveYear] = useState(
    startsOnNotFound ? FINAL_SCROLL_YEAR : startsOnDecathlon ? 2026 : startsDirectlyOnMuseum ? 2006 : 2046,
  )
  // Année de l'étage affiché derrière les portes : ne change qu'une fois les
  // portes de l'ascenseur fermées (l'intro arrive toujours en 2006).
  const [pageYear, setPageYear] = useState(
    startsOnNotFound ? FINAL_SCROLL_YEAR : startsOnDecathlon ? 2026 : 2006,
  )
  const [roulettePhase, setRoulettePhase] = useState<RoulettePhase>(
    startsDirectlyOnMuseum || startsOnNotFound ? 'interactive' : 'intro',
  )

  const [elevatorLoading, setElevatorLoading] = useState(false)
  const [elevatorProgress, setElevatorProgress] = useState<number | null>(null)
  const [extractionDurationMs, setExtractionDurationMs] = useState(
    INTRO_ELEVATOR_EXTRACTION_MS,
  )

  const dropTimerRef = useRef<number | undefined>(undefined)
  const floorTimerRef = useRef<number | undefined>(undefined)
  const pageYearTimerRef = useRef<number | undefined>(undefined)

  const clearTimers = useCallback(() => {
    if (dropTimerRef.current !== undefined) {
      window.clearTimeout(dropTimerRef.current)
      dropTimerRef.current = undefined
    }
    if (floorTimerRef.current !== undefined) {
      window.clearTimeout(floorTimerRef.current)
      floorTimerRef.current = undefined
    }
    if (pageYearTimerRef.current !== undefined) {
      window.clearTimeout(pageYearTimerRef.current)
      pageYearTimerRef.current = undefined
    }
  }, [])

  useEffect(() => {
    return () => clearTimers()
  }, [clearTimers])

  useEffect(() => {
    if (!elevatorExploding) return
    const t = window.setTimeout(() => setElevatorExploding(false), 900)
    return () => window.clearTimeout(t)
  }, [elevatorExploding])

  // Fausse réflexion de l'IA, puis glitch + démarrage de la roulette (2046 -> 2026).
  useEffect(() => {
    if (phase !== 'thinking') return
    const t = window.setTimeout(() => {
      setPhase('glitch')
      clearTimers()
      setRoulettePhase('to-2026')
      setYear(2026)
    }, THINKING_MS)
    return () => window.clearTimeout(t)
  }, [clearTimers, phase])

  // Fait progresser le baromètre et la tasse pendant que l'ascenseur voyage.
  useEffect(() => {
    if (!elevatorLoading) return

    let rafId: number | null = null
    const startTimer = window.setTimeout(() => {
      const startTime = performance.now()
      const duration = Math.max(150, extractionDurationMs)
      const tick = (now: number) => {
        const pct = Math.min(99, ((now - startTime) / duration) * 99)
        setElevatorProgress(pct)
        if (pct < 99) {
          rafId = window.requestAnimationFrame(tick)
        }
      }
      rafId = window.requestAnimationFrame(tick)
    }, ELEVATOR_DOOR_CLOSE_MS)

    return () => {
      window.clearTimeout(startTimer)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
    }
  }, [elevatorLoading, extractionDurationMs])

  // À la fin du bug de l'IA : l'ascenseur temporel se ferme d'abord, puis le musée se place derrière les portes.
  const handleGlitchDone = useCallback(() => {
    setPhase('elevator-closing')
    setExtractionDurationMs(INTRO_ELEVATOR_EXTRACTION_MS)
    setElevatorProgress(0)
    setElevatorLoading(true)
  }, [])

  useEffect(() => {
    if (phase !== 'elevator-closing') return
    const t = window.setTimeout(() => {
      navigate('/musee')
      setPhase('museum')
    }, ELEVATOR_DOOR_CLOSE_MS)
    return () => window.clearTimeout(t)
  }, [navigate, phase])

  // Au scroll d'un étage dans le musée : relance l'ascenseur pendant 1.5s.
  const handleUserYearChange = useCallback(
    (nextYear: number) => {
      setYear(nextYear)
      setLiveYear(nextYear)

      if (roulettePhase !== 'interactive') return

      clearTimers()
      setRoulettePhase('floor-transition')
      setExtractionDurationMs(FLOOR_ELEVATOR_MS - ELEVATOR_DOOR_CLOSE_MS)
      setElevatorProgress(0)
      setElevatorLoading(true)

      // On change d'étage seulement quand les portes sont fermées.
      pageYearTimerRef.current = window.setTimeout(() => {
        pageYearTimerRef.current = undefined
        setPageYear(nextYear)
      }, ELEVATOR_DOOR_CLOSE_MS)

      floorTimerRef.current = window.setTimeout(() => {
        floorTimerRef.current = undefined
        if (nextYear === FINAL_SCROLL_YEAR) {
          setElevatorExploding(true)
          navigate(FINAL_SCROLL_ROUTE)
        } else {
          setElevatorExploding(false)
          const nextPath = nextYear === 2026 ? '/musee/decathlon' : '/musee'
          if (path !== nextPath) {
            navigate(nextPath)
          }
        }
        setElevatorProgress(100)
        setElevatorLoading(false)
        setRoulettePhase('opening-doors')
      }, FLOOR_ELEVATOR_MS)
    },
    [clearTimers, navigate, path, roulettePhase],
  )

  const handleYearCommit = useCallback(
    (settledYear: number) => {
      if (roulettePhase === 'to-2026' && settledYear === 2026) {
        setRoulettePhase('waiting-2006')
        clearTimers()
        dropTimerRef.current = window.setTimeout(() => {
          dropTimerRef.current = undefined
          setRoulettePhase('to-2006')
          setYear(2006)
        }, DROP_TO_2006_DELAY_MS)
      } else if (roulettePhase === 'to-2006' && settledYear === 2006) {
        // Arrivé en 2006 : ouverture des portes de l'ascenseur sur le musée.
        setElevatorProgress(100)
        setElevatorLoading(false)
        setRoulettePhase('opening-doors')
      }
    },
    [clearTimers, roulettePhase],
  )

  const handleElevatorComplete = useCallback(() => {
    setElevatorProgress(null)
    setElevatorExploding(false)
    setRoulettePhase('interactive')
  }, [])

  const isMuseum = path === '/musee' || path === '/musee/decathlon'
  const isNotFound = path !== '/' && path !== '/musee' && !startsOnDecathlon
  const isInteractive = roulettePhase === 'interactive'
  // Sur un étage construit, la frise de l'étage (en haut) remplace la roulette ;
  // la roulette reste visible à droite pendant les trajets en ascenseur.
  const showRoulette = !(isMuseum && isInteractive && (getFloor(pageYear) !== null || pageYear === 2026))
  const isIntroSequence =
    roulettePhase === 'intro' ||
    roulettePhase === 'to-2026' ||
    roulettePhase === 'waiting-2006' ||
    roulettePhase === 'to-2006'
  const maxYear = isIntroSequence ? 2050 : FINAL_SCROLL_YEAR
  const spinDurationMs =
    roulettePhase === 'to-2026'
      ? SPIN_TO_2026_MS
      : roulettePhase === 'to-2006'
        ? SPIN_TO_2006_MS
        : undefined

  // Encre claire (blanc) sur le chat, le glitch, la 404 rouge/violet néon et les portes sombres ;
  // passe en encre foncée dès que les portes s'ouvrent sur le musée clair.
  const rouletteSurface = isMuseum && !elevatorLoading ? 'light' : 'dark'

  let pageContent: React.ReactNode
  if (isNotFound) {
    pageContent = <Nuclear404Page />
  } else if (isMuseum) {
    pageContent = <MuseePage year={pageYear} onChangeYear={handleUserYearChange} />
  } else if (phase === 'elevator-closing') {
    pageContent = (
      <div style={{ width: '100%', height: '100%', background: '#fff' }} />
    )
  } else if (phase === 'glitch' && prompt) {
    pageContent = (
      <GlitchTransition prompt={prompt} onDone={handleGlitchDone} />
    )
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
      <div className={elevatorExploding ? 'elevator-shell--exploding' : undefined}>
        <LithaCoffeeComponent
          isLoading={elevatorLoading}
          progress={elevatorProgress}
          label={String(liveYear)}
          onComplete={handleElevatorComplete}
        />
      </div>
      {showRoulette && (
        <aside className="roulette-overlay" aria-label="Horodatage chronologique">
          <YearRoulette
            minYear={2006}
            maxYear={maxYear}
            value={year}
            onChange={handleUserYearChange}
            onYearCommit={handleYearCommit}
            onDisplayYearChange={setLiveYear}
            interactive={isInteractive}
            surface={rouletteSurface}
            spinDurationMs={spinDurationMs}
            showGrid={false}
            globalWheel
            ariaLabel="Sélecteur d'année"
          />
        </aside>
      )}
    </>
  )
}

export default App
