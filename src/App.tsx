import { useCallback, useEffect, useRef, useState } from 'react'
import { LithaCoffeeComponent } from './components/litha-coffee/react'
import ChatPage from './components/ChatPage'
import { FemriGuide } from './components/FemriGuide'
import GlitchTransition from './components/GlitchTransition'
import { YearRoulette } from './components/YearRoulette'
import { getFloor } from './data/floors'
import MuseePage from './pages/MuseePage'
import femri1 from '../femri1.png'
import femri2 from '../femri2.png'
import femri3 from '../femri3.png'
import femri4 from '../femri4.png'
import femri5 from '../femri5.png'
import './App.css'

const THINKING_MS = 1500
const SPIN_TO_2026_MS = 2400
const DROP_TO_2006_DELAY_MS = 3000
const SPIN_TO_2006_MS = 1400
const ELEVATOR_DOOR_CLOSE_MS = 650
const INTRO_ELEVATOR_EXTRACTION_MS = 4400
const INTRO_AUTO_OPEN_DELAY_MS = 5500
const FLOOR_ELEVATOR_MS = 1500

const FEMRI_INTRO_MESSAGE =
  "Salut, moi c'est Femri ! Bienvenue au Musée de la Découverte Humaine, bâti en un peu moins de 15h22 par les ingénieux Rémi, Yanis et Matthieu. Utilisez la molette de votre souris pour voyager d'époque en époque !"

const FEMRI_INTRO_AVATARS = [femri1, femri2, femri3, femri4]
const FEMRI_FLOOR_AVATARS = [femri4, femri2, femri3, femri5, femri1]

function getMuseumGuideLine(year: number): { message: string; avatars: string[] } {
  const floor = getFloor(year)
  if (floor) {
    return {
      message: `Étage ${floor.number} (${year}) — ${floor.title} ! Cliquez sur les cadres pour explorer, ou changez d'époque.`,
      avatars: [femri4],
    }
  }
  return {
    message: `L'étage ${year} est encore en chantier… Scrollez pour découvrir les autres époques !`,
    avatars: [femri5],
  }
}

type Phase = 'chat' | 'thinking' | 'glitch' | 'elevator-closing' | 'museum'
type RoulettePhase =
  | 'intro'
  | 'to-2026'
  | 'waiting-2006'
  | 'to-2006'
  | 'ready-intro'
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
  const startsDirectlyOnMuseum = path === '/musee'

  const [phase, setPhase] = useState<Phase>(
    startsDirectlyOnMuseum ? 'museum' : 'chat',
  )
  const [prompt, setPrompt] = useState<string | null>(null)

  const [year, setYear] = useState(startsDirectlyOnMuseum ? 2006 : 2046)
  const [liveYear, setLiveYear] = useState(startsDirectlyOnMuseum ? 2006 : 2046)
  const [pageYear, setPageYear] = useState(2006)
  const [roulettePhase, setRoulettePhase] = useState<RoulettePhase>(
    startsDirectlyOnMuseum ? 'interactive' : 'intro',
  )

  const [elevatorLoading, setElevatorLoading] = useState(false)
  const [elevatorProgress, setElevatorProgress] = useState<number | null>(null)
  const [extractionDurationMs, setExtractionDurationMs] = useState(
    INTRO_ELEVATOR_EXTRACTION_MS,
  )

  const initialGuide = startsDirectlyOnMuseum
    ? getMuseumGuideLine(2006)
    : { message: null as string | null, avatars: FEMRI_INTRO_AVATARS }
  const [guideMessage, setGuideMessage] = useState<string | null>(
    initialGuide.message,
  )
  const [guideAvatars, setGuideAvatars] = useState<string[]>(
    initialGuide.avatars,
  )

  const dropTimerRef = useRef<number | undefined>(undefined)
  const floorTimerRef = useRef<number | undefined>(undefined)
  const autoOpenTimerRef = useRef<number | undefined>(undefined)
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
    if (autoOpenTimerRef.current !== undefined) {
      window.clearTimeout(autoOpenTimerRef.current)
      autoOpenTimerRef.current = undefined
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
    if (phase !== 'thinking') return
    const t = window.setTimeout(() => {
      setPhase('glitch')
      clearTimers()
      setRoulettePhase('to-2026')
      setYear(2026)
    }, THINKING_MS)
    return () => window.clearTimeout(t)
  }, [clearTimers, phase])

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

  const openElevatorDoors = useCallback(() => {
    clearTimers()
    setElevatorProgress(100)
    setElevatorLoading(false)
    setRoulettePhase('opening-doors')
  }, [clearTimers])

  const handleGlitchDone = useCallback(() => {
    setPhase('elevator-closing')
    setExtractionDurationMs(INTRO_ELEVATOR_EXTRACTION_MS)
    setGuideAvatars(FEMRI_INTRO_AVATARS)
    setGuideMessage(FEMRI_INTRO_MESSAGE)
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

  const handleUserYearChange = useCallback(
    (nextYear: number) => {
      setYear(nextYear)
      setLiveYear(nextYear)

      if (roulettePhase !== 'interactive') return

      clearTimers()
      setRoulettePhase('floor-transition')
      const pose = FEMRI_FLOOR_AVATARS[nextYear % FEMRI_FLOOR_AVATARS.length]
      setGuideAvatars([pose])
      setGuideMessage(`Direction l'époque ${nextYear}…`)
      setExtractionDurationMs(FLOOR_ELEVATOR_MS - ELEVATOR_DOOR_CLOSE_MS)
      setElevatorProgress(0)
      setElevatorLoading(true)

      pageYearTimerRef.current = window.setTimeout(() => {
        pageYearTimerRef.current = undefined
        setPageYear(nextYear)
      }, ELEVATOR_DOOR_CLOSE_MS)

      floorTimerRef.current = window.setTimeout(() => {
        floorTimerRef.current = undefined
        setElevatorProgress(100)
        setElevatorLoading(false)
        setRoulettePhase('opening-doors')
      }, FLOOR_ELEVATOR_MS)
    },
    [clearTimers, roulettePhase],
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
        setElevatorProgress(100)
        setRoulettePhase('ready-intro')
        clearTimers()
        autoOpenTimerRef.current = window.setTimeout(() => {
          autoOpenTimerRef.current = undefined
          openElevatorDoors()
        }, INTRO_AUTO_OPEN_DELAY_MS)
      }
    },
    [clearTimers, openElevatorDoors, roulettePhase],
  )

  const handleElevatorComplete = useCallback(() => {
    setElevatorProgress(null)
    setRoulettePhase('interactive')
    const line = getMuseumGuideLine(year)
    setGuideMessage(line.message)
    setGuideAvatars(line.avatars)
  }, [year])

  const isMuseum = path === '/musee'
  const isInteractive = roulettePhase === 'interactive'
  const showRoulette = !(isMuseum && isInteractive && getFloor(pageYear) !== null)
  const isIntroSequence =
    roulettePhase === 'intro' ||
    roulettePhase === 'to-2026' ||
    roulettePhase === 'waiting-2006' ||
    roulettePhase === 'to-2006'
  const maxYear = isIntroSequence ? 2050 : 2047
  const spinDurationMs =
    roulettePhase === 'to-2026'
      ? SPIN_TO_2026_MS
      : roulettePhase === 'to-2006'
        ? SPIN_TO_2006_MS
        : undefined

  const isFemriVisible = phase === 'elevator-closing' || isMuseum
  const rouletteSurface = isMuseum && !elevatorLoading ? 'light' : 'dark'

  let pageContent: React.ReactNode
  if (isMuseum) {
    pageContent = (
      <MuseePage year={pageYear} onChangeYear={handleUserYearChange} />
    )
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
      <LithaCoffeeComponent
        isLoading={elevatorLoading}
        progress={elevatorProgress}
        label={String(liveYear)}
        onComplete={handleElevatorComplete}
      />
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
      <FemriGuide
        visible={isFemriVisible}
        message={guideMessage}
        avatars={guideAvatars}
        actionLabel={
          roulettePhase === 'ready-intro' ? 'Entrer dans le musée →' : undefined
        }
        onAction={openElevatorDoors}
        dismissible={isInteractive}
      />
    </>
  )
}

export default App
