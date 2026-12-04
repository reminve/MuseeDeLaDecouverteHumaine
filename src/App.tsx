import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { LithaCoffeeComponent } from 'litha-coffee-component/react'
import { FemriGuide } from './components/FemriGuide'
import GlitchTransition from './components/GlitchTransition'
import { YearRoulette } from './components/YearRoulette'
import {
  FEMRI_AVATARS,
  FEMRI_FLOOR_AVATARS,
  FEMRI_INTRO_AVATARS,
  FEMRI_INTRO_MESSAGE,
  FEMRI_PANIC_2047_MESSAGE,
  FEMRI_PANIC_AVATARS,
  FEMRI_RIGHT_BONUS_CHANCE,
  FEMRI_RIGHT_CHANCE,
  FEMRI_RIGHT_EXCLAMATIONS,
  FEMRI_WRONG_EXCLAMATIONS,
  getMuseumGuideLine,
  pickRandomIndex,
} from './data/femriDialogues'
import { getFloor, type Invention } from './data/floors'
import {
  BAILOUT_POINTS,
  STARTING_POINTS,
  acceptChallenge,
  getScore,
  offerChallenge,
  rankFor,
  refuseChallenge,
  resetScore,
  subscribeOffers,
  useScore,
  type ZeroEvent,
} from './game/score'
import { useDocumentTitle } from './hooks/useDocumentTitle'
import { useFemriIdle } from './hooks/useFemriIdle'
import { useMuseumAudio } from './hooks/useMuseumAudio'
import { usePath } from './hooks/usePath'
import ChatPage from './pages/ChatPage'
import DemoCafePage from './pages/DemoCafePage'
import MuseePage from './pages/MuseePage'
import Nuclear404Page from './pages/Nuclear404Page'
import {
  loadFemriPreferences,
  saveFemriPreferences,
  type FemriIntrusion,
  type FemriPreferences,
  type FemriStatus,
} from './utils/femriPreferences'
import { setMuseumAudioMuted, stopAllMuseumAudio } from './utils/museumAudio'
import './App.css'

const FINAL_SCROLL_YEAR = 2047
const FINAL_SCROLL_ROUTE = '/akira'

const THINKING_MS = 1500
const SPIN_TO_2026_MS = 2400
const DROP_TO_2006_DELAY_MS = 3000
const SPIN_TO_2006_MS = 1400
const ELEVATOR_DOOR_CLOSE_MS = 650
const INTRO_ELEVATOR_EXTRACTION_MS = 4400
const INTRO_AUTO_OPEN_DELAY_MS = 5500
const FLOOR_ELEVATOR_MS = 1500
const FINAL_ELEVATOR_MS = 3800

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

function App() {
  const { path, navigate } = usePath()
  const normalizedPath = path.replace(/\/+$/, '') || '/'
  const startsDirectlyOnMuseum = normalizedPath === '/musee'
  const startsOnDecathlon = normalizedPath === '/musee/decathlon'
  const startsOnDemoCafe = normalizedPath === '/democafe'
  const startsOnNotFound =
    normalizedPath !== '/' && !startsDirectlyOnMuseum && !startsOnDecathlon && !startsOnDemoCafe

  const initialYear = startsOnNotFound
    ? FINAL_SCROLL_YEAR
    : startsOnDecathlon
      ? 2026
      : startsDirectlyOnMuseum
        ? 2006
        : 2046

  const [phase, setPhase] = useState<Phase>(
    startsDirectlyOnMuseum || startsOnDecathlon || startsOnNotFound ? 'museum' : 'chat',
  )
  const [prompt, setPrompt] = useState<string | null>(null)
  const [elevatorExploding, setElevatorExploding] = useState(false)

  const [year, setYear] = useState(initialYear)
  const [liveYear, setLiveYear] = useState(initialYear)
  const [pageYear, setPageYear] = useState(
    startsOnNotFound ? FINAL_SCROLL_YEAR : startsOnDecathlon ? 2026 : 2006,
  )
  const [roulettePhase, setRoulettePhase] = useState<RoulettePhase>(
    startsDirectlyOnMuseum || startsOnDecathlon || startsOnNotFound
      ? 'interactive'
      : 'intro',
  )

  const [elevatorLoading, setElevatorLoading] = useState(false)
  const [elevatorProgress, setElevatorProgress] = useState<number | null>(null)
  const [extractionDurationMs, setExtractionDurationMs] = useState(INTRO_ELEVATOR_EXTRACTION_MS)
  const [quizOpen, setQuizOpen] = useState(false)
  const [femriPrefs, setFemriPrefs] = useState<FemriPreferences>(loadFemriPreferences)
  const [femriForceOpenKey, setFemriForceOpenKey] = useState(0)

  const initialGuide =
    startsDirectlyOnMuseum || startsOnDecathlon
      ? (() => {
          const base = getMuseumGuideLine(startsOnDecathlon ? 2026 : 2006)
          return {
            ...base,
            message: `Je t'offre ${STARTING_POINTS} points pour démarrer ! ${base.message}`,
          }
        })()
      : { message: null as string | null, avatars: FEMRI_INTRO_AVATARS }

  const [guideState, setGuideState] = useState<{
    message: string | null
    avatars: string[]
    key: number
  }>({
    message: initialGuide.message,
    avatars: initialGuide.avatars,
    key: 0,
  })

  const dropTimerRef = useRef<number | undefined>(undefined)
  const floorTimerRef = useRef<number | undefined>(undefined)
  const autoOpenTimerRef = useRef<number | undefined>(undefined)
  const pageYearTimerRef = useRef<number | undefined>(undefined)
  const isIdleRef = useRef(false)
  const lastWrongIdxRef = useRef(-1)
  const lastRightIdxRef = useRef(-1)
  const lastFactIdxRef = useRef<Record<string, number>>({})
  const hadActiveQuizRef = useRef(false)
  const yearRef = useRef(year)
  const femriPrefsRef = useRef(femriPrefs)

  useEffect(() => {
    yearRef.current = year
  }, [year])

  useEffect(() => {
    femriPrefsRef.current = femriPrefs
    saveFemriPreferences(femriPrefs)
    setMuseumAudioMuted(femriPrefs.soundMuted)
  }, [femriPrefs])

  const showGuideLine = useCallback((message: string | null, avatars: string[]) => {
    setGuideState((prev) => ({ message, avatars, key: prev.key + 1 }))
  }, [])

  const clearTimers = useCallback(() => {
    for (const ref of [dropTimerRef, floorTimerRef, autoOpenTimerRef, pageYearTimerRef]) {
      if (ref.current !== undefined) {
        window.clearTimeout(ref.current)
        ref.current = undefined
      }
    }
  }, [])

  useEffect(() => {
    return () => {
      clearTimers()
      stopAllMuseumAudio()
    }
  }, [clearTimers])

  useEffect(() => {
    if (!elevatorExploding) return
    const t = window.setTimeout(() => setElevatorExploding(false), 900)
    return () => window.clearTimeout(t)
  }, [elevatorExploding])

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

  useEffect(() => {
    if (phase !== 'elevator-closing') return
    const t = window.setTimeout(() => {
      navigate('/musee')
      setPhase('museum')
    }, ELEVATOR_DOOR_CLOSE_MS)
    return () => window.clearTimeout(t)
  }, [navigate, phase])

  const openElevatorDoors = useCallback(() => {
    resetScore()
    clearTimers()
    setElevatorProgress(100)
    setElevatorLoading(false)
    setRoulettePhase('opening-doors')
  }, [clearTimers])

  const handleGlitchDone = useCallback(() => {
    setPhase('elevator-closing')
    setExtractionDurationMs(INTRO_ELEVATOR_EXTRACTION_MS)
    showGuideLine(FEMRI_INTRO_MESSAGE, FEMRI_INTRO_AVATARS)
    setElevatorProgress(0)
    setElevatorLoading(true)
  }, [showGuideLine])

  const handleUserYearChange = useCallback(
    (nextYear: number) => {
      setYear(nextYear)
      setLiveYear(nextYear)

      if (roulettePhase !== 'interactive') return

      isIdleRef.current = false
      setQuizOpen(false)
      clearTimers()
      setRoulettePhase('floor-transition')

      const isFinalYear = nextYear === FINAL_SCROLL_YEAR
      const prefs = femriPrefsRef.current
      const rideDuration =
        isFinalYear && prefs.status === 'active' && prefs.intrusion !== 'low'
          ? FINAL_ELEVATOR_MS
          : FLOOR_ELEVATOR_MS

      if (isFinalYear) {
        showGuideLine(FEMRI_PANIC_2047_MESSAGE, FEMRI_PANIC_AVATARS)
      } else if (prefs.status === 'active' && prefs.intrusion === 'high') {
        const pose = FEMRI_FLOOR_AVATARS[nextYear % FEMRI_FLOOR_AVATARS.length]
        showGuideLine(`Direction l'époque ${nextYear}…`, [pose])
      } else {
        showGuideLine(null, [FEMRI_AVATARS.guide])
      }

      setExtractionDurationMs(rideDuration - ELEVATOR_DOOR_CLOSE_MS)
      setElevatorProgress(0)
      setElevatorLoading(true)

      pageYearTimerRef.current = window.setTimeout(() => {
        pageYearTimerRef.current = undefined
        setPageYear(nextYear)
      }, ELEVATOR_DOOR_CLOSE_MS)

      floorTimerRef.current = window.setTimeout(() => {
        floorTimerRef.current = undefined
        if (isFinalYear) {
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
      }, rideDuration)
    },
    [clearTimers, navigate, path, roulettePhase, showGuideLine],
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
        const introDelay =
          femriPrefsRef.current.status === 'active' &&
          femriPrefsRef.current.intrusion !== 'low'
            ? INTRO_AUTO_OPEN_DELAY_MS
            : 1200
        autoOpenTimerRef.current = window.setTimeout(() => {
          autoOpenTimerRef.current = undefined
          openElevatorDoors()
        }, introDelay)
      }
    },
    [clearTimers, openElevatorDoors, roulettePhase],
  )

  const handleActiveInventionChange = useCallback(
    (invention: Invention | null) => {
      setQuizOpen(invention !== null)
      if (invention !== null) {
        hadActiveQuizRef.current = true
        showGuideLine(null, [FEMRI_AVATARS.curious])
      } else if (hadActiveQuizRef.current) {
        hadActiveQuizRef.current = false
        const pending = getScore().offer
        if (pending !== null) offerChallenge(pending)
        else showGuideLine(null, [FEMRI_AVATARS.guide])
      }
    },
    [showGuideLine],
  )

  const pickFemriFact = useCallback((invention: Invention): string | null => {
    const facts = invention.femri
    if (facts.length === 0) return null
    const idx = pickRandomIndex(facts.length, lastFactIdxRef.current[invention.id] ?? -1)
    lastFactIdxRef.current[invention.id] = idx
    return facts[idx]
  }, [])

  const handleAnswer = useCallback(
    (invention: Invention, correct: boolean) => {
      const prefs = femriPrefsRef.current
      if (prefs.status !== 'active') return

      if (!correct) {
        const idx = pickRandomIndex(FEMRI_WRONG_EXCLAMATIONS.length, lastWrongIdxRef.current)
        lastWrongIdxRef.current = idx
        const fact = pickFemriFact(invention) ?? 'Relis la fiche, tout y est expliqué !'
        showGuideLine(`${FEMRI_WRONG_EXCLAMATIONS[idx]} ${fact}`, [
          FEMRI_AVATARS.curious,
          FEMRI_AVATARS.playful,
        ])
        return
      }

      if (prefs.intrusion === 'low') return
      if (Math.random() >= FEMRI_RIGHT_CHANCE[prefs.intrusion]) return
      const idx = pickRandomIndex(FEMRI_RIGHT_EXCLAMATIONS.length, lastRightIdxRef.current)
      lastRightIdxRef.current = idx
      const praise = FEMRI_RIGHT_EXCLAMATIONS[idx]
      const bonus =
        prefs.intrusion === 'high' && Math.random() < FEMRI_RIGHT_BONUS_CHANCE
          ? pickFemriFact(invention)
          : null
      showGuideLine(bonus ? `${praise} Bonus : ${bonus}` : praise, [
        FEMRI_AVATARS.happy,
        FEMRI_AVATARS.guide,
      ])
    },
    [pickFemriFact, showGuideLine],
  )

  const score = useScore()
  const showChallengeOffer = useEffectEvent(() => {
    const current = getScore()
    if (current.offer === null || femriPrefsRef.current.status !== 'active') return
    setFemriForceOpenKey((prev) => prev + 1)
  })
  useEffect(() => subscribeOffers(() => showChallengeOffer()), [])

  const challengeOfferOpen = score.offer !== null && !quizOpen
  const femriLine = challengeOfferOpen
    ? {
        message:
          score.points > 0
            ? `Fin de l'étage ! Tu as ${score.points} points. Je te propose un pari : trois questions corsées sur cet étage, et chaque bonne réponse double ta mise. Tu relèves le défi ?`
            : `Fin de l'étage ! Tu n'as pas encore de points… Je t'en prête ${BAILOUT_POINTS} pour jouer, mais une seule fois : si tu retombes à zéro, tu seras éliminé. Trois questions corsées sur cet étage, chaque bonne réponse double ta mise. Tu relèves le défi ?`,
        avatars: [FEMRI_AVATARS.happy],
        key: -score.offerKey,
      }
    : guideState

  const handleAcceptChallenge = useCallback(() => {
    acceptChallenge()
    showGuideLine("C'est parti ! Choisis ta mise avant chaque question. Bonne chance !", [
      FEMRI_AVATARS.guide,
    ])
  }, [showGuideLine])

  const handleRefuseChallenge = useCallback(() => {
    refuseChallenge()
    showGuideLine('Pas de souci, tes points restent bien au chaud. Bonne suite de visite !', [
      FEMRI_AVATARS.guide,
    ])
  }, [showGuideLine])

  const handleChallengeResult = useCallback(
    (correct: boolean, net: number, event?: ZeroEvent) => {
      const prefs = femriPrefsRef.current
      if (prefs.status !== 'active') return
      if (event) {
        showGuideLine(
          event === 'bailout'
            ? `Aïe, plus un seul point ! Allez, je te dépanne de ${BAILOUT_POINTS} points… mais une seule fois : si tu retombes à zéro, tu es éliminé des défis !`
            : "Zéro, encore… Je t'avais prévenu : tu es éliminé. Je ne te proposerai plus de défi, mais la visite continue !",
          event === 'bailout'
            ? [FEMRI_AVATARS.playful]
            : [FEMRI_AVATARS.curious, FEMRI_AVATARS.surprised],
        )
        setFemriForceOpenKey((prev) => prev + 1)
        return
      }
      if (prefs.intrusion === 'low') return
      showGuideLine(
        correct
          ? `Doublé ! +${net} points, j'en connais un qui a bien visité l'étage.`
          : `Aïe, ${-net} points de perdus… Même les meilleurs se font avoir.`,
        correct
          ? [FEMRI_AVATARS.happy, FEMRI_AVATARS.guide]
          : [FEMRI_AVATARS.curious, FEMRI_AVATARS.playful],
      )
    },
    [showGuideLine],
  )

  const handleChallengeFinish = useCallback(
    (total: number, points: number) => {
      const prefs = femriPrefsRef.current
      if (prefs.status !== 'active' || prefs.intrusion === 'low') return
      if (getScore().eliminated && total < 0 && points === 0) return
      const { rank, next } = rankFor(points)
      const verdict =
        total > 0
          ? `Bien joué, +${total} points !`
          : total < 0
            ? `Le défi t'a coûté ${-total} points.`
            : 'Opération blanche.'
      showGuideLine(
        `${verdict} Tu as ${points} points : rang ${rank.label} pour l'instant${next ? ` (${next.label} à partir de ${next.min})` : ', le plus haut !'}.`,
        [FEMRI_AVATARS.guide],
      )
    },
    [showGuideLine],
  )

  const handleFemriStatusChange = useCallback((status: FemriStatus) => {
    if (status !== 'active') isIdleRef.current = false
    setFemriPrefs((prev) => ({ ...prev, status }))
  }, [])

  const handleFemriIntrusionChange = useCallback(
    (intrusion: FemriIntrusion) => {
      if (intrusion !== 'high') isIdleRef.current = false
      setFemriPrefs((prev) => ({ ...prev, intrusion }))
      if (intrusion === 'high') {
        showGuideLine("Mode complet activé : je t'accompagne à chaque étape !", [
          FEMRI_AVATARS.happy,
        ])
      } else if (intrusion === 'medium') {
        showGuideLine("Mode discret activé : je n'interviens plus que pour l'essentiel.", [
          FEMRI_AVATARS.guide,
        ])
      }
    },
    [showGuideLine],
  )

  const handleToggleSoundMute = useCallback(() => {
    setFemriPrefs((prev) => ({ ...prev, soundMuted: !prev.soundMuted }))
  }, [])

  const handleRecallFemri = useCallback(() => {
    setFemriPrefs((prev) => ({ ...prev, status: 'active' }))
    const line = getMuseumGuideLine(yearRef.current)
    showGuideLine(`Me revoilà ! ${line.message}`, [FEMRI_AVATARS.happy])
    setFemriForceOpenKey((prev) => prev + 1)
  }, [showGuideLine])

  const handleRequestFemriMessage = useCallback(() => {
    const line = getMuseumGuideLine(yearRef.current)
    showGuideLine(line.message, line.avatars)
    setFemriForceOpenKey((prev) => prev + 1)
  }, [showGuideLine])

  const handleElevatorComplete = useCallback(() => {
    setElevatorProgress(null)
    setElevatorExploding(false)
    setRoulettePhase('interactive')
    isIdleRef.current = false
    const line = getMuseumGuideLine(year)
    showGuideLine(line.message, line.avatars)
  }, [showGuideLine, year])

  const isDemoCafe = normalizedPath === '/democafe'
  const isMuseum = normalizedPath === '/musee' || normalizedPath === '/musee/decathlon'
  const isNotFound = normalizedPath !== '/' && !isMuseum && !isDemoCafe
  const isInteractive = roulettePhase === 'interactive'
  const isFloorMusicActive = isMuseum && isInteractive && !elevatorLoading

  useMuseumAudio({
    isGlitch: phase === 'glitch',
    isFloorMusicActive,
    isNotFound,
  })

  useDocumentTitle({ isDemoCafe, isNotFound, isMuseum, pageYear })

  useFemriIdle({
    enabled:
      isMuseum &&
      isInteractive &&
      femriPrefs.status === 'active' &&
      femriPrefs.intrusion === 'high',
    yearRef,
    isIdleRef,
    onLine: showGuideLine,
  })

  const showRoulette =
    !isDemoCafe &&
    !(isMuseum && isInteractive && (pageYear === 2026 || getFloor(pageYear) !== null))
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

  const isFemriVisible = !isDemoCafe && (phase === 'elevator-closing' || isMuseum)
  const isFemriPanicking = year === FINAL_SCROLL_YEAR && roulettePhase === 'floor-transition'
  const rouletteSurface = isMuseum && !elevatorLoading ? 'light' : 'dark'

  let pageContent: React.ReactNode
  if (isDemoCafe) {
    pageContent = <DemoCafePage />
  } else if (isNotFound) {
    pageContent = <Nuclear404Page />
  } else if (isMuseum) {
    pageContent = (
      <MuseePage
        year={pageYear}
        onChangeYear={handleUserYearChange}
        onAnswer={handleAnswer}
        onActiveInventionChange={handleActiveInventionChange}
        onProductDetailsChange={setQuizOpen}
        onChallengeResult={handleChallengeResult}
        onChallengeFinish={handleChallengeFinish}
        femriActive={femriPrefs.status === 'active'}
      />
    )
  } else if (phase === 'elevator-closing') {
    pageContent = <div style={{ width: '100%', height: '100%', background: '#fff' }} />
  } else if (phase === 'glitch' && prompt) {
    pageContent = <GlitchTransition prompt={prompt} onDone={handleGlitchDone} />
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
      {!isDemoCafe && (
        <div className={elevatorExploding ? 'elevator-shell--exploding' : undefined}>
          <LithaCoffeeComponent
            isLoading={elevatorLoading}
            progress={elevatorProgress}
            label={String(liveYear)}
            muted={femriPrefs.soundMuted}
            onComplete={handleElevatorComplete}
          />
        </div>
      )}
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
        message={femriLine.message}
        messageKey={femriLine.key}
        avatars={femriLine.avatars}
        actionLabel={
          roulettePhase === 'ready-intro'
            ? 'Entrer dans le musée →'
            : challengeOfferOpen
              ? 'Relever le défi'
              : undefined
        }
        onAction={roulettePhase === 'ready-intro' ? openElevatorDoors : handleAcceptChallenge}
        secondaryActionLabel={
          roulettePhase !== 'ready-intro' && challengeOfferOpen ? 'Non merci' : undefined
        }
        onSecondaryAction={handleRefuseChallenge}
        dismissible={isInteractive}
        locked={challengeOfferOpen}
        clearRightTimeline={showRoulette}
        side={quizOpen ? 'left' : 'right'}
        panic={isFemriPanicking}
        status={femriPrefs.status}
        intrusion={femriPrefs.intrusion}
        soundMuted={femriPrefs.soundMuted}
        forceOpenKey={femriForceOpenKey}
        onStatusChange={handleFemriStatusChange}
        onIntrusionChange={handleFemriIntrusionChange}
        onToggleSoundMute={handleToggleSoundMute}
        onRecall={handleRecallFemri}
        onRequestMessage={handleRequestFemriMessage}
      />
    </>
  )
}

export default App
