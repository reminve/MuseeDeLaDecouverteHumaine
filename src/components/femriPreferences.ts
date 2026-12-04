export type FemriStatus = 'active' | 'muted'
export type FemriIntrusion = 'high' | 'medium' | 'low'

export interface FemriPreferences {
  status: FemriStatus
  intrusion: FemriIntrusion
  soundMuted: boolean
}

const FEMRI_STORAGE_KEY = 'musee-femri-preferences-v1'

const DEFAULT_PREFERENCES: FemriPreferences = {
  status: 'active',
  intrusion: 'high',
  soundMuted: false,
}

export function loadFemriPreferences(): FemriPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES
  try {
    const raw = window.localStorage.getItem(FEMRI_STORAGE_KEY)
    if (!raw) return DEFAULT_PREFERENCES
    const parsed = JSON.parse(raw) as {
      status?: string
      intrusion?: string
      soundMuted?: unknown
    }
    const status: FemriStatus =
      parsed.status === 'muted' || parsed.status === 'minimized'
        ? 'muted'
        : 'active'
    const intrusion: FemriIntrusion =
      parsed.intrusion === 'high' ||
      parsed.intrusion === 'medium' ||
      parsed.intrusion === 'low'
        ? parsed.intrusion
        : DEFAULT_PREFERENCES.intrusion
    const soundMuted = parsed.soundMuted === true
    return { status, intrusion, soundMuted }
  } catch {
    return DEFAULT_PREFERENCES
  }
}

export function saveFemriPreferences(prefs: FemriPreferences): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(FEMRI_STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    return
  }
}
