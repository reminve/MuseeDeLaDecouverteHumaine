import { useEffect, useRef, type RefObject } from 'react'
import {
  FEMRI_IDLE_LINES,
  FEMRI_RETURN_LINES,
  pickRandomIndex,
} from '../data/femriDialogues'

const IDLE_TIMEOUT_MS = 30000

interface FemriIdleOptions {
  enabled: boolean
  yearRef: RefObject<number>
  isIdleRef: RefObject<boolean>
  onLine: (message: string, avatars: string[]) => void
}

export function useFemriIdle({
  enabled,
  yearRef,
  isIdleRef,
  onLine,
}: FemriIdleOptions) {
  const idleTimerRef = useRef<number | undefined>(undefined)
  const lastIdleIdxRef = useRef(-1)
  const lastReturnIdxRef = useRef(-1)
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    if (!enabled) {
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
        const idx = pickRandomIndex(FEMRI_IDLE_LINES.length, lastIdleIdxRef.current)
        lastIdleIdxRef.current = idx
        const entry = FEMRI_IDLE_LINES[idx]
        onLine(entry.text(yearRef.current), entry.avatars)
        scheduleIdle()
      }, IDLE_TIMEOUT_MS)
    }

    const handleActivity = () => {
      if (isIdleRef.current) {
        isIdleRef.current = false
        const idx = pickRandomIndex(FEMRI_RETURN_LINES.length, lastReturnIdxRef.current)
        lastReturnIdxRef.current = idx
        const entry = FEMRI_RETURN_LINES[idx]
        onLine(entry.text, entry.avatars)
      }
      scheduleIdle()
    }

    const handlePointerMove = (event: PointerEvent) => {
      const prev = lastPointerRef.current
      if (prev && Math.hypot(event.clientX - prev.x, event.clientY - prev.y) < 8) {
        return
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
  }, [enabled, isIdleRef, onLine, yearRef])
}
