/*
 * Score de la visite : points gagnés aux quiz, puis misés au défi de Femri en
 * fin d'étage. Un petit store partagé (useSyncExternalStore) entre les étages,
 * Femri et l'écran de fin, gardé le temps de l'onglet (sessionStorage).
 * Les points n'ont aucune valeur réelle.
 */
import { useSyncExternalStore } from 'react'

/** Points gagnés pour une bonne réponse à un quiz (une seule fois par œuvre). */
export const QUIZ_POINTS = 10
/** Au défi, une bonne réponse rapporte toujours deux fois la mise. */
export const PAYOUT = 2
export const CHALLENGE_QUESTIONS = 3
/**
 * Points offerts par Femri, une seule fois : quand le joueur tombe à zéro au
 * défi, ou pour lui permettre de jouer s'il arrive en fin d'étage sans point.
 */
export const BAILOUT_POINTS = 10

export type ChallengeStatus = 'refused' | 'played'

export type ScoreState = {
  points: number
  /** Œuvres déjà récompensées (revenir sur un étage ne rapporte rien de plus). */
  rewarded: string[]
  /** Défi de chaque étage, indexé par numéro d'étage. */
  challenges: Record<number, ChallengeStatus>
  /** Femri a déjà dépanné le joueur une fois. */
  bailoutUsed: boolean
  /** Retombé à zéro après le dépannage : plus de défi jusqu'à la fin de la visite. */
  eliminated: boolean
  /** Étage dont Femri attend la réponse à sa proposition (non sauvegardé). */
  offer: number | null
  /** Incrémenté à chaque (re)proposition, pour que Femri la répète. */
  offerKey: number
  /** Proposition demandée par le visiteur (et non déclenchée en arrivant au bout de l'étage). */
  offerExplicit: boolean
  /** Étage dont le défi est en cours (non sauvegardé). */
  active: number | null
}

const STORAGE_KEY = 'musee-score-v1'
const INITIAL: ScoreState = {
  points: 0,
  rewarded: [],
  challenges: {},
  bailoutUsed: false,
  eliminated: false,
  offer: null,
  offerKey: 0,
  offerExplicit: false,
  active: null,
}

function load(): ScoreState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL
    const saved = JSON.parse(raw) as Partial<ScoreState>
    return {
      ...INITIAL,
      points: saved.points ?? 0,
      rewarded: saved.rewarded ?? [],
      challenges: saved.challenges ?? {},
      bailoutUsed: saved.bailoutUsed ?? false,
      eliminated: saved.eliminated ?? false,
    }
  } catch {
    return INITIAL
  }
}

let state: ScoreState = typeof window === 'undefined' ? INITIAL : load()
const listeners = new Set<() => void>()

function set(next: ScoreState) {
  state = next
  try {
    const { points, rewarded, challenges, bailoutUsed, eliminated } = state
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ points, rewarded, challenges, bailoutUsed, eliminated }),
    )
  } catch {
    // Stockage indisponible : le score reste en mémoire.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useScore(): ScoreState {
  return useSyncExternalStore(subscribe, () => state, () => INITIAL)
}

export function getScore(): ScoreState {
  return state
}

/** Bonne réponse à un quiz : +10 points, la première fois seulement. */
export function rewardQuiz(inventionId: string) {
  if (state.rewarded.includes(inventionId)) return
  set({ ...state, points: state.points + QUIZ_POINTS, rewarded: [...state.rewarded, inventionId] })
}

/**
 * Ce qui arrive quand le joueur tombe à zéro au défi : la première fois, Femri
 * le dépanne de 10 points ; la seconde, il est éliminé des défis.
 */
export type ZeroEvent = 'bailout' | 'eliminated'

/** Règle une question du défi : la mise est doublée ou perdue. */
export function settleChallenge(
  stake: number,
  correct: boolean,
): { net: number; event?: ZeroEvent } {
  const safe = Math.min(stake, state.points)
  const net = correct ? safe * (PAYOUT - 1) : -safe
  const points = state.points + net
  if (points > 0) {
    set({ ...state, points })
    return { net }
  }
  if (!state.bailoutUsed) {
    set({ ...state, points: BAILOUT_POINTS, bailoutUsed: true })
    return { net, event: 'bailout' }
  }
  set({ ...state, points: 0, eliminated: true })
  return { net, event: 'eliminated' }
}

/**
 * Femri propose (ou rappelle) le défi de cet étage. `explicit` : le visiteur l'a
 * demandé, Femri répond même s'il avait été coupé.
 */
export function offerChallenge(floor: number, explicit = false) {
  if (state.eliminated || state.active !== null || state.challenges[floor]) return
  // Sans point et sans dépannage disponible, il n'y a rien à miser.
  if (state.points === 0 && state.bailoutUsed) return
  set({ ...state, offer: floor, offerKey: state.offerKey + 1, offerExplicit: explicit })
  offerListeners.forEach((listener) => listener())
}

const offerListeners = new Set<() => void>()

/** Prévient Femri à chaque proposition de défi (il doit la formuler). */
export function subscribeOffers(listener: () => void) {
  offerListeners.add(listener)
  return () => {
    offerListeners.delete(listener)
  }
}

/** Le visiteur quitte l'étage sans avoir répondu : la proposition tombe. */
export function withdrawOffer(floor: number) {
  if (state.offer === floor) set({ ...state, offer: null })
}

/** Le visiteur pourra-t-il jouer le défi ? (sans point, Femri lui prête de quoi miser) */
export function canPlayChallenge(s: ScoreState): boolean {
  return !s.eliminated && (s.points > 0 || !s.bailoutUsed)
}

export function acceptChallenge() {
  if (state.offer === null) return
  // Aucun point : Femri offre ses 10 points de dépannage pour pouvoir miser.
  const bailout = state.points === 0
  set({
    ...state,
    points: bailout ? BAILOUT_POINTS : state.points,
    bailoutUsed: state.bailoutUsed || bailout,
    active: state.offer,
    offer: null,
  })
}

export function refuseChallenge() {
  if (state.offer === null) return
  set({ ...state, challenges: { ...state.challenges, [state.offer]: 'refused' }, offer: null })
}

export function finishChallenge(floor: number) {
  set({ ...state, challenges: { ...state.challenges, [floor]: 'played' }, active: null })
}

/** Nouvelle visite : le score repart de zéro. */
export function resetScore() {
  set(INITIAL)
}

/* ---------------------------------------------------------------------
   Rangs
   Sans aucun pari, un sans-faute aux 20 quiz donne 200 points : de quoi
   atteindre l'Argent. L'Or demande d'avoir gagné des défis, le Platine
   d'avoir osé de grosses mises et de les avoir remportées.
   --------------------------------------------------------------------- */

export type Rank = { id: 'bronze' | 'silver' | 'gold' | 'platinum'; label: string; min: number }

export const RANKS: Rank[] = [
  { id: 'bronze', label: 'Bronze', min: 0 },
  { id: 'silver', label: 'Argent', min: 150 },
  { id: 'gold', label: 'Or', min: 300 },
  { id: 'platinum', label: 'Platine', min: 600 },
]

export function rankFor(points: number): { rank: Rank; next: Rank | null } {
  const index = RANKS.findLastIndex((r) => points >= r.min)
  return { rank: RANKS[index], next: RANKS[index + 1] ?? null }
}
