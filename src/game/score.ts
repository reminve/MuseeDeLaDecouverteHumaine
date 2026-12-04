import { useSyncExternalStore } from 'react'

export const STARTING_POINTS = 30
export const QUIZ_POINTS = 10
export const PAYOUT = 2
export const CHALLENGE_QUESTIONS = 3
export const BAILOUT_POINTS = 10

export type ChallengeStatus = 'refused' | 'played'
export type ZeroEvent = 'bailout' | 'eliminated'

export type ScoreState = {
  points: number
  rewarded: string[]
  challenges: Record<number, ChallengeStatus>
  bailoutUsed: boolean
  eliminated: boolean
  offer: number | null
  offerKey: number
  active: number | null
}

const STORAGE_KEY = 'musee-score-v2'
const INITIAL: ScoreState = {
  points: STARTING_POINTS,
  rewarded: [],
  challenges: {},
  bailoutUsed: false,
  eliminated: false,
  offer: null,
  offerKey: 0,
  active: null,
}

function load(): ScoreState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL
    const saved = JSON.parse(raw) as Partial<ScoreState>
    return {
      ...INITIAL,
      points: saved.points ?? STARTING_POINTS,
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
const offerListeners = new Set<() => void>()

function set(next: ScoreState) {
  state = next
  try {
    const { points, rewarded, challenges, bailoutUsed, eliminated } = state
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ points, rewarded, challenges, bailoutUsed, eliminated }),
    )
  } catch {
    // ignore storage errors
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

export function rewardQuiz(inventionId: string) {
  if (state.rewarded.includes(inventionId)) return
  set({
    ...state,
    points: state.points + QUIZ_POINTS,
    rewarded: [...state.rewarded, inventionId],
  })
}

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

export function offerChallenge(floor: number) {
  if (state.eliminated || state.active !== null || state.challenges[floor]) return
  if (state.points === 0 && state.bailoutUsed) return
  set({ ...state, offer: floor, offerKey: state.offerKey + 1 })
  offerListeners.forEach((listener) => listener())
}

export function subscribeOffers(listener: () => void) {
  offerListeners.add(listener)
  return () => {
    offerListeners.delete(listener)
  }
}

export function withdrawOffer(floor: number) {
  if (state.offer === floor) set({ ...state, offer: null })
}

export function canPlayChallenge(s: ScoreState): boolean {
  return !s.eliminated && (s.points > 0 || !s.bailoutUsed)
}

export function acceptChallenge() {
  if (state.offer === null) return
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
  set({
    ...state,
    challenges: { ...state.challenges, [state.offer]: 'refused' },
    offer: null,
  })
}

export function finishChallenge(floor: number) {
  set({
    ...state,
    challenges: { ...state.challenges, [floor]: 'played' },
    active: null,
  })
}

export function resetScore() {
  set(INITIAL)
}

export type Rank = {
  id: 'bronze' | 'silver' | 'gold' | 'platinum'
  label: string
  min: number
}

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
