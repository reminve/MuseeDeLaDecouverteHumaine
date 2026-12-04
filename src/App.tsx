import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { LithaCoffeeComponent } from 'litha-coffee-component/react'
import ChatPage from './components/ChatPage'
import { FemriGuide } from './components/FemriGuide'
import {
  loadFemriPreferences,
  saveFemriPreferences,
  type FemriIntrusion,
  type FemriPreferences,
  type FemriStatus,
} from './components/femriPreferences'
import GlitchTransition from './components/GlitchTransition'
import { YearRoulette } from './components/YearRoulette'
import { getFloor, type Invention } from './data/floors'
import {
  acceptChallenge,
  resetScore,
  BAILOUT_POINTS,
  getScore,
  offerChallenge,
  rankFor,
  refuseChallenge,
  subscribeOffers,
  useScore,
  type ZeroEvent,
} from './game/score'
import MuseePage from './pages/MuseePage'
import DemoCafePage from './pages/DemoCafePage'
import Nuclear404Page from './pages/Nuclear404Page'
import femri1 from './assets/femri/femri1.png'
import femri2 from './assets/femri/femri2.png'
import femri3 from './assets/femri/femri3.png'
import femri4 from './assets/femri/femri4.png'
import femri5 from './assets/femri/femri5.png'
import {
  playEndMusic,
  playErrorSound,
  playFloorMusic,
  playGlitchSound,
  setMuseumAudioMuted,
  stopAllMuseumAudio,
  stopEndMusic,
  stopErrorSound,
  stopFloorMusic,
  stopGlitchSound,
} from './utils/museumAudio'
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
const IDLE_TIMEOUT_MS = 30000

const FEMRI_INTRO_MESSAGE =
  "Salut, moi c'est Femri ! Bienvenue au Musée de la Découverte Humaine, bâti en un peu moins de 15h22 par les ingénieux Rémi, Yanis et Matthieu. Utilisez la molette de votre souris pour voyager d'époque en époque !"

const FEMRI_PANIC_2047_MESSAGE =
  "Heu… il y a un problème ! On n'a pas encore découvert cette époque… 2047 n'existe pas sur nos plans ! Attendez, l'ascenseur s'emballe !!"

const FEMRI_INTRO_AVATARS = [femri1, femri2, femri3, femri4]
const FEMRI_PANIC_AVATARS = [femri2, femri5, femri2, femri5]
const FEMRI_FLOOR_AVATARS = [femri4, femri2, femri3, femri5, femri1]

const FEMRI_IDLE_LINES: ReadonlyArray<{
  text: (year: number) => string
  avatars: string[]
}> = [
  {
    text: () => "Eh oh… t'es toujours là ?",
    avatars: [femri2],
  },
  {
    text: () => "Hey, c'est bizarre… plus rien ne bouge depuis un moment.",
    avatars: [femri2],
  },
  {
    text: () => "Allô ? Y'a quelqu'un derrière l'écran ?",
    avatars: [femri5],
  },
  {
    text: (y) => `Tu fais une sieste ou tu es resté bloqué en ${y} ?`,
    avatars: [femri5],
  },
  {
    text: () => "Je ne voudrais pas te presser, mais j'ai un os à ronger moi…",
    avatars: [femri3],
  },
  {
    text: () => 'Bon… je m’appuie sur le panneau en t’attendant alors.',
    avatars: [femri5],
  },
  {
    text: () => 'Psst… bouge la souris que je sache que tu es encore là !',
    avatars: [femri2],
  },
]

const FEMRI_RETURN_LINES: ReadonlyArray<{
  text: string
  avatars: string[]
}> = [
  {
    text: "Ah ! Je croyais t'avoir perdu dans une faille temporelle !",
    avatars: [femri1],
  },
  {
    text: "Ouf, te revoilà ! J'allais lancer une alerte au musée…",
    avatars: [femri1],
  },
  {
    text: "Aaah, te voilà ! J'ai failli me sentir tout seul sur mon socle.",
    avatars: [femri3],
  },
  {
    text: "Haha, tu m'as fait peur ! Allez, on reprend la visite ?",
    avatars: [femri4],
  },
  {
    text: "De retour ! Tu vois, j'ai gardé l'époque bien au chaud.",
    avatars: [femri1],
  },
]

const FEMRI_WRONG_EXCLAMATIONS = [
  'Aïe, raté !',
  'Oups, pas tout à fait !',
  'Oh là là, presque !',
  'Aïe aïe aïe, loupé !',
  'Mince, pas celle-là !',
]

// Réactions de Femri quand le visiteur répond juste (pas à chaque fois).
const FEMRI_RIGHT_EXCLAMATIONS = [
  'Bien joué !',
  'Bravo, en plein dans le mille !',
  'Exactement !',
  "Tu m'impressionnes !",
  'Parfait, rien à redire !',
  "Je n'aurais pas mieux dit !",
]

// Probabilité qu'il réagisse à une bonne réponse, et qu'il y ajoute une anecdote.
const FEMRI_RIGHT_CHANCE = { high: 0.6, medium: 0.25 } as const
const FEMRI_RIGHT_BONUS_CHANCE = 0.5

function pickRandomIndex(length: number, exclude: number): number {
  if (length <= 1) return 0
  let idx = Math.floor(Math.random() * length)
  if (idx === exclude) {
    idx = (idx + 1 + Math.floor(Math.random() * (length - 1))) % length
  }
  return idx
}

function getMuseumGuideLine(year: number): { message: string; avatars: string[] } {
  if (year === 2026) {
    return {
      message: 'Étage spécial Decathlon (2026) ! Faites défiler pour découvrir les produits et leurs innovations sportives.',
      avatars: [femri4],
    }
  }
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

const APP_BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '')

function getAppPath(pathname: string): string {
  if (!APP_BASE_PATH) return pathname
  if (pathname === APP_BASE_PATH) return '/'
  if (pathname.startsWith(`${APP_BASE_PATH}/`)) {
    return pathname.slice(APP_BASE_PATH.length)
  }
  return pathname
}

function getAppHref(path: string): string {
  return `${APP_BASE_PATH}${path === '/' ? '/' : path}`
}

function usePath() {
  const [path, setPath] = useState(() => getAppPath(window.location.pathname))
  useEffect(() => {
    const onPop = () => setPath(getAppPath(window.location.pathname))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const navigate = useCallback((to: string) => {
    window.history.pushState(null, '', getAppHref(to))
    setPath(getAppPath(window.location.pathname))
  }, [])
  return { path, navigate }
}

function App() {
  const { path, navigate } = usePath()
  const normalizedPath = path.replace(/\/+$/, '') || '/'
  const startsDirectlyOnMuseum = normalizedPath === '/musee'
  const startsOnDecathlon = normalizedPath === '/musee/decathlon'
  const startsOnDemoCafe = normalizedPath === '/democafe'
  const startsOnNotFound =
    normalizedPath !== '/' && !startsDirectlyOnMuseum && !startsOnDecathlon && !startsOnDemoCafe

  const [phase, setPhase] = useState<Phase>(
    startsDirectlyOnMuseum || startsOnDecathlon || startsOnNotFound ? 'museum' : 'chat',
  )
  const [prompt, setPrompt] = useState<string | null>(null)
  const [elevatorExploding, setElevatorExploding] = useState(false)

  const [year, setYear] = useState(
    startsOnNotFound
      ? FINAL_SCROLL_YEAR
      : startsOnDecathlon
        ? 2026
        : startsDirectlyOnMuseum
          ? 2006
          : 2046,
  )
  const [liveYear, setLiveYear] = useState(
    startsOnNotFound
      ? FINAL_SCROLL_YEAR
      : startsOnDecathlon
        ? 2026
        : startsDirectlyOnMuseum
          ? 2006
          : 2046,
  )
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
  const [extractionDurationMs, setExtractionDurationMs] = useState(
    INTRO_ELEVATOR_EXTRACTION_MS,
  )
  const [quizOpen, setQuizOpen] = useState(false)
  const [femriPrefs, setFemriPrefs] = useState<FemriPreferences>(
    loadFemriPreferences,
  )
  const [femriForceOpenKey, setFemriForceOpenKey] = useState(0)

  const initialGuide = startsDirectlyOnMuseum || startsOnDecathlon
    ? getMuseumGuideLine(startsOnDecathlon ? 2026 : 2006)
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
  const idleTimerRef = useRef<number | undefined>(undefined)
  const isIdleRef = useRef(false)
  const lastIdleIdxRef = useRef(-1)
  const lastReturnIdxRef = useRef(-1)
  const lastWrongIdxRef = useRef(-1)
  const lastRightIdxRef = useRef(-1)
  // Dernière anecdote racontée par découverte, pour ne pas se répéter.
  const lastFactIdxRef = useRef<Record<string, number>>({})
  const hadActiveQuizRef = useRef(false)
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null)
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
    setGuideState((prev) => ({
      message,
      avatars,
      key: prev.key + 1,
    }))
  }, [])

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
    return () => {
      clearTimers()
      stopAllMuseumAudio()
    }
  }, [clearTimers])

  useEffect(() => {
    if (phase === 'glitch') {
      playGlitchSound()
      return () => stopGlitchSound()
    }
    stopGlitchSound()
  }, [phase])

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

  const openElevatorDoors = useCallback(() => {
    // Entrée dans le musée depuis l'accueil : nouvelle visite, le score repart de zéro.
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
        showGuideLine(null, [femri4])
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
        showGuideLine(null, [femri2])
      } else if (hadActiveQuizRef.current) {
        hadActiveQuizRef.current = false
        // Une proposition de défi attendait : Femri la reformule.
        const pending = getScore().offer
        if (pending !== null) offerChallenge(pending)
        else showGuideLine(null, [femri4])
      }
    },
    [showGuideLine],
  )

  /** Anecdote de Femri sur une découverte, différente de la précédente. */
  const pickFemriFact = useCallback((invention: Invention): string | null => {
    const facts = invention.femri
    if (facts.length === 0) return null
    const idx = pickRandomIndex(
      facts.length,
      lastFactIdxRef.current[invention.id] ?? -1,
    )
    lastFactIdxRef.current[invention.id] = idx
    return facts[idx]
  }, [])

  // Réaction de Femri à une réponse, selon le mode de présence :
  // - Complet : réagit à chaque erreur avec une anecdote, et souvent aux bonnes réponses ;
  // - Discret : réagit aux erreurs, rarement (et brièvement) aux bonnes réponses ;
  // - Minimal : ne s'ouvre jamais seul, l'anecdote d'une erreur reste lisible au clic.
  const handleAnswer = useCallback(
    (invention: Invention, correct: boolean) => {
      const prefs = femriPrefsRef.current
      if (prefs.status !== 'active') return

      if (!correct) {
        const idx = pickRandomIndex(
          FEMRI_WRONG_EXCLAMATIONS.length,
          lastWrongIdxRef.current,
        )
        lastWrongIdxRef.current = idx
        const fact =
          pickFemriFact(invention) ?? 'Relis la fiche, tout y est expliqué !'
        showGuideLine(`${FEMRI_WRONG_EXCLAMATIONS[idx]} ${fact}`, [femri2, femri3])
        return
      }

      if (prefs.intrusion === 'low') return
      if (Math.random() >= FEMRI_RIGHT_CHANCE[prefs.intrusion]) return
      const idx = pickRandomIndex(
        FEMRI_RIGHT_EXCLAMATIONS.length,
        lastRightIdxRef.current,
      )
      lastRightIdxRef.current = idx
      const praise = FEMRI_RIGHT_EXCLAMATIONS[idx]
      const bonus =
        prefs.intrusion === 'high' && Math.random() < FEMRI_RIGHT_BONUS_CHANCE
          ? pickFemriFact(invention)
          : null
      showGuideLine(bonus ? `${praise} Bonus : ${bonus}` : praise, [femri1, femri4])
    },
    [pickFemriFact, showGuideLine],
  )

  // Défi de fin d'étage : Femri le propose dans sa bulle, avec les deux choix.
  // La proposition s'affiche même en mode minimal : c'est une question posée au visiteur.
  const score = useScore()
  const showChallengeOffer = useEffectEvent(() => {
    const current = getScore()
    if (current.offer === null) return
    // Femri coupé : pas de défi (il n'est proposé qu'en complet, discret ou minimal).
    if (femriPrefsRef.current.status !== 'active') return
    // Rouvre la bulle, même si le visiteur avait fermé la réplique précédente.
    setFemriForceOpenKey((prev) => prev + 1)
  })
  useEffect(() => subscribeOffers(() => showChallengeOffer()), [])
  // Tant que le visiteur n'a pas répondu, la proposition reste dans la bulle :
  // les autres répliques (inactivité, année, anecdotes…) ne peuvent plus l'écraser.
  // Seul un quiz ouvert la met de côté ; elle revient quand il se referme.
  const challengeOfferOpen = score.offer !== null && !quizOpen
  const femriLine = challengeOfferOpen
    ? {
        message:
          score.points > 0
            ? `Fin de l'étage ! Tu as ${score.points} points. Je te propose un pari : trois questions corsées sur cet étage, et chaque bonne réponse double ta mise. Tu relèves le défi ?`
            : `Fin de l'étage ! Tu n'as pas encore de points… Je t'en prête ${BAILOUT_POINTS} pour jouer, mais une seule fois : si tu retombes à zéro, tu seras éliminé. Trois questions corsées sur cet étage, chaque bonne réponse double ta mise. Tu relèves le défi ?`,
        avatars: [femri1],
        key: -score.offerKey,
      }
    : guideState

  const handleAcceptChallenge = useCallback(() => {
    acceptChallenge()
    showGuideLine("C'est parti ! Choisis ta mise avant chaque question. Bonne chance !", [femri4])
  }, [showGuideLine])

  const handleRefuseChallenge = useCallback(() => {
    refuseChallenge()
    showGuideLine('Pas de souci, tes points restent bien au chaud. Bonne suite de visite !', [femri4])
  }, [showGuideLine])

  const handleChallengeResult = useCallback(
    (correct: boolean, net: number, event?: ZeroEvent) => {
      const prefs = femriPrefsRef.current
      if (prefs.status !== 'active') return
      // Tomber à zéro est toujours annoncé, quel que soit le mode de présence.
      if (event) {
        showGuideLine(
          event === 'bailout'
            ? `Aïe, plus un seul point ! Allez, je te dépanne de ${BAILOUT_POINTS} points… mais une seule fois : si tu retombes à zéro, tu es éliminé des défis !`
            : "Zéro, encore… Je t'avais prévenu : tu es éliminé. Je ne te proposerai plus de défi, mais la visite continue !",
          event === 'bailout' ? [femri3] : [femri2, femri5],
        )
        setFemriForceOpenKey((prev) => prev + 1)
        return
      }
      if (prefs.intrusion === 'low') return
      showGuideLine(
        correct
          ? `Doublé ! +${net} points, j'en connais un qui a bien visité l'étage.`
          : `Aïe, ${-net} points de perdus… Même les meilleurs se font avoir.`,
        correct ? [femri1, femri4] : [femri2, femri3],
      )
    },
    [showGuideLine],
  )

  const handleChallengeFinish = useCallback(
    (total: number, points: number) => {
      const prefs = femriPrefsRef.current
      if (prefs.status !== 'active' || prefs.intrusion === 'low') return
      // L'élimination vient d'être annoncée : pas de bilan par-dessus.
      if (getScore().eliminated && total < 0 && points === 0) return
      const { rank, next } = rankFor(points)
      const verdict =
        total > 0 ? `Bien joué, +${total} points !` : total < 0 ? `Le défi t'a coûté ${-total} points.` : 'Opération blanche.'
      showGuideLine(
        `${verdict} Tu as ${points} points : rang ${rank.label} pour l'instant${next ? ` (${next.label} à partir de ${next.min})` : ', le plus haut !'}.`,
        [femri4],
      )
    },
    [showGuideLine],
  )

  const handleFemriStatusChange = useCallback((status: FemriStatus) => {
    if (status !== 'active') {
      isIdleRef.current = false
    }
    setFemriPrefs((prev) => ({ ...prev, status }))
  }, [])

  const handleFemriIntrusionChange = useCallback(
    (intrusion: FemriIntrusion) => {
      if (intrusion !== 'high') {
        isIdleRef.current = false
      }
      setFemriPrefs((prev) => ({ ...prev, intrusion }))
      if (intrusion === 'high') {
        showGuideLine(
          "Mode complet activé : je t'accompagne à chaque étape !",
          [femri1],
        )
      } else if (intrusion === 'medium') {
        showGuideLine(
          "Mode discret activé : je n'interviens plus que pour l'essentiel.",
          [femri4],
        )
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
    showGuideLine(`Me revoilà ! ${line.message}`, [femri1])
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

  useEffect(() => {
    if (!isFloorMusicActive) {
      stopFloorMusic()
      return
    }

    let cancelled = false
    let unlockCleanup: (() => void) | null = null

    void playFloorMusic().then((started) => {
      if (cancelled || started) return
      const unlock = () => {
        if (cancelled) return
        void playFloorMusic()
        unlockCleanup?.()
        unlockCleanup = null
      }
      window.addEventListener('pointerdown', unlock, { passive: true })
      window.addEventListener('keydown', unlock)
      window.addEventListener('wheel', unlock, { passive: true })
      unlockCleanup = () => {
        window.removeEventListener('pointerdown', unlock)
        window.removeEventListener('keydown', unlock)
        window.removeEventListener('wheel', unlock)
      }
    })

    return () => {
      cancelled = true
      unlockCleanup?.()
    }
  }, [isFloorMusicActive])

  useEffect(() => {
    if (!isNotFound) {
      stopErrorSound()
      stopEndMusic()
      return
    }

    let cancelled = false
    let unlockCleanup: (() => void) | null = null

    playErrorSound()
    void playEndMusic().then((started) => {
      if (cancelled || started) return
      const unlock = () => {
        if (cancelled) return
        void playEndMusic()
        unlockCleanup?.()
        unlockCleanup = null
      }
      window.addEventListener('pointerdown', unlock, { passive: true })
      window.addEventListener('keydown', unlock)
      unlockCleanup = () => {
        window.removeEventListener('pointerdown', unlock)
        window.removeEventListener('keydown', unlock)
      }
    })

    return () => {
      cancelled = true
      unlockCleanup?.()
      stopErrorSound()
      stopEndMusic()
    }
  }, [isNotFound])

  useEffect(() => {
    if (isDemoCafe) {
      document.title = 'Démo Café — litha-coffee-component'
      return
    }
    if (isNotFound) {
      document.title = '404 — Étage introuvable | Musée de la Découverte Humaine'
      return
    }
    if (isMuseum) {
      if (pageYear === 2026) {
        document.title = 'Étage spécial Decathlon (2026) | Musée de la Découverte Humaine'
        return
      }
      const floor = getFloor(pageYear)
      document.title = floor
        ? `Étage ${floor.number} (${floor.from}–${floor.to}) — ${floor.title} | Musée`
        : `Époque ${pageYear} — Musée de la Découverte Humaine`
      return
    }
    document.title = 'Nuitudiants AI'
  }, [isDemoCafe, isMuseum, isNotFound, pageYear])

  const isFemriIdleEnabled =
    isMuseum &&
    isInteractive &&
    femriPrefs.status === 'active' &&
    femriPrefs.intrusion === 'high'

  useEffect(() => {
    if (!isFemriIdleEnabled) {
      isIdleRef.current = false
      if (idleTimerRef.current !== undefined) {
        window.clearTimeout(idleTimerRef.current)
        idleTimerRef.current = undefined
      }
      return
    }

    const scheduleIdle = () => {
      if (idleTimerRef.current !== undefined) {
        window.clearTimeout(idleTimerRef.current)
      }
      idleTimerRef.current = window.setTimeout(() => {
        isIdleRef.current = true
        const idx = pickRandomIndex(
          FEMRI_IDLE_LINES.length,
          lastIdleIdxRef.current,
        )
        lastIdleIdxRef.current = idx
        const entry = FEMRI_IDLE_LINES[idx]
        showGuideLine(entry.text(yearRef.current), entry.avatars)
        scheduleIdle()
      }, IDLE_TIMEOUT_MS)
    }

    const handleActivity = () => {
      if (isIdleRef.current) {
        isIdleRef.current = false
        const idx = pickRandomIndex(
          FEMRI_RETURN_LINES.length,
          lastReturnIdxRef.current,
        )
        lastReturnIdxRef.current = idx
        const entry = FEMRI_RETURN_LINES[idx]
        showGuideLine(entry.text, entry.avatars)
      }
      scheduleIdle()
    }

    const handlePointerMove = (event: PointerEvent) => {
      const prev = lastPointerRef.current
      if (prev) {
        const dist = Math.hypot(event.clientX - prev.x, event.clientY - prev.y)
        if (dist < 8) return
      }
      lastPointerRef.current = { x: event.clientX, y: event.clientY }
      handleActivity()
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        handleActivity()
      }
    }

    scheduleIdle()

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerdown', handleActivity, { passive: true })
    window.addEventListener('keydown', handleActivity)
    window.addEventListener('wheel', handleActivity, { passive: true })
    window.addEventListener('touchstart', handleActivity, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      if (idleTimerRef.current !== undefined) {
        window.clearTimeout(idleTimerRef.current)
        idleTimerRef.current = undefined
      }
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerdown', handleActivity)
      window.removeEventListener('keydown', handleActivity)
      window.removeEventListener('wheel', handleActivity)
      window.removeEventListener('touchstart', handleActivity)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [isFemriIdleEnabled, showGuideLine])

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
  const isFemriPanicking =
    year === FINAL_SCROLL_YEAR && roulettePhase === 'floor-transition'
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
