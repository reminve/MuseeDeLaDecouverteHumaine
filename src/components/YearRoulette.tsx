import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { RollingPixelDigit } from './PixelDigit'
import './YearRoulette.css'

export interface YearRouletteProps {
  minYear?: number
  maxYear?: number
  value?: number
  defaultValue?: number
  onChange?: (year: number) => void
  onYearCommit?: (year: number) => void
  onDisplayYearChange?: (year: number) => void
  globalWheel?: boolean
  interactive?: boolean
  surface?: 'dark' | 'light'
  spinDurationMs?: number
  showGrid?: boolean
  ariaLabel?: string
  className?: string
}

const TICK_STEP_PX = 28
const VISIBLE_TICKS = 7
const DRUM_KEYFRAMES: Keyframe[] = [
  {
    transform:
      'perspective(280px) translateY(-9px) rotateX(-64deg) scaleX(0.92)',
    opacity: 0,
    offset: 0,
  },
  {
    transform:
      'perspective(280px) translateY(-3.5px) rotateX(-46deg) scaleX(0.965)',
    opacity: 0.1,
    offset: 0.08,
  },
  {
    transform:
      'perspective(280px) translateY(-1.5px) rotateX(-28deg) scaleX(0.985)',
    opacity: 0.28,
    offset: 0.22,
  },
  {
    transform:
      'perspective(280px) translateY(-0.5px) rotateX(-12deg) scaleX(0.995)',
    opacity: 0.6,
    offset: 0.36,
  },
  {
    transform: 'perspective(280px) translateY(0px) rotateX(0deg) scaleX(1)',
    opacity: 1,
    offset: 0.5,
  },
  {
    transform:
      'perspective(280px) translateY(0.5px) rotateX(12deg) scaleX(0.995)',
    opacity: 0.6,
    offset: 0.64,
  },
  {
    transform:
      'perspective(280px) translateY(1.5px) rotateX(28deg) scaleX(0.985)',
    opacity: 0.28,
    offset: 0.78,
  },
  {
    transform:
      'perspective(280px) translateY(3.5px) rotateX(46deg) scaleX(0.965)',
    opacity: 0.1,
    offset: 0.92,
  },
  {
    transform:
      'perspective(280px) translateY(9px) rotateX(64deg) scaleX(0.92)',
    opacity: 0,
    offset: 1,
  },
]

interface SnapEvent extends Event {
  snapTargetBlock?: Element | null
}

function clamp(val: number, min: number, max: number) {
  return Math.min(Math.max(val, min), max)
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3)
}

export function YearRoulette({
  minYear = 2006,
  maxYear = 2047,
  value,
  defaultValue = 2046,
  onChange,
  onYearCommit,
  onDisplayYearChange,
  globalWheel = false,
  interactive = true,
  surface = 'dark',
  spinDurationMs,
  showGrid = false,
  ariaLabel = "Sélecteur d'année",
  className = '',
}: YearRouletteProps) {
  const safeMin = Math.min(minYear, maxYear)
  const safeMax = Math.max(minYear, maxYear)
  const isControlled = value !== undefined

  const initialYear = clamp(
    isControlled ? value : defaultValue,
    safeMin,
    safeMax,
  )

  const [displayYear, setDisplayYear] = useState(initialYear)
  const [directionState, setDirectionState] = useState<{
    year: number
    dir: 1 | -1
  }>({ year: initialYear, dir: 1 })

  if (directionState.year !== displayYear) {
    setDirectionState({
      year: displayYear,
      dir: displayYear > directionState.year ? 1 : -1,
    })
  }

  const direction = directionState.dir
  const [isDragging, setIsDragging] = useState(false)
  const [isSpinning, setIsSpinning] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLUListElement>(null)

  const displayYearRef = useRef(initialYear)
  const committedYearRef = useRef(initialYear)
  const onChangeRef = useRef(onChange)
  const onCommitRef = useRef(onYearCommit)
  const onDisplayYearChangeRef = useRef(onDisplayYearChange)
  const isMountedRef = useRef(false)

  const spinRef = useRef<{
    rafId: number | null
    active: boolean
    targetYear: number | null
  }>({
    rafId: null,
    active: false,
    targetYear: null,
  })

  const wheelStateRef = useRef<{
    accumulator: number
    lastEventTime: number
    cooldownUntil: number
  }>({
    accumulator: 0,
    lastEventTime: 0,
    cooldownUntil: 0,
  })

  const dragStateRef = useRef<{
    active: boolean
    pointerId: number | null
    startY: number
    startScrollTop: number
    moved: boolean
  }>({
    active: false,
    pointerId: null,
    startY: 0,
    startScrollTop: 0,
    moved: false,
  })

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    onCommitRef.current = onYearCommit
  }, [onYearCommit])

  useEffect(() => {
    onDisplayYearChangeRef.current = onDisplayYearChange
  }, [onDisplayYearChange])

  const years = useMemo(() => {
    const list: number[] = []
    for (let y = safeMin; y <= safeMax; y++) {
      list.push(y)
    }
    return list
  }, [safeMin, safeMax])

  const getStepPx = useCallback(() => {
    const scroller = scrollerRef.current
    if (!scroller) return TICK_STEP_PX
    const firstItem = scroller.querySelector<HTMLElement>(
      '.year-roulette__tick-slot',
    )
    return firstItem?.offsetHeight || TICK_STEP_PX
  }, [])

  const cancelSpin = useCallback(() => {
    if (spinRef.current.rafId !== null) {
      window.cancelAnimationFrame(spinRef.current.rafId)
      spinRef.current.rafId = null
    }
    if (spinRef.current.active) {
      spinRef.current.active = false
      spinRef.current.targetYear = null
      setIsSpinning(false)
    }
  }, [])

  const updateDisplayYear = useCallback(
    (nextYear: number) => {
      const clamped = clamp(nextYear, safeMin, safeMax)
      if (clamped !== displayYearRef.current) {
        displayYearRef.current = clamped
        setDisplayYear(clamped)
        onDisplayYearChangeRef.current?.(clamped)
      }
    },
    [safeMax, safeMin],
  )

  const commitUserYear = useCallback(
    (nextYear: number, settled: boolean) => {
      const clamped = clamp(nextYear, safeMin, safeMax)
      const changed = clamped !== committedYearRef.current
      committedYearRef.current = clamped
      updateDisplayYear(clamped)

      if (changed) {
        onChangeRef.current?.(clamped)
      }
      if (settled) {
        onCommitRef.current?.(clamped)
      }
    },
    [safeMax, safeMin, updateDisplayYear],
  )

  /**
   * Weighted roulette spin animation from current scrollTop to `targetYear`.
   * Rolls every intermediate year across the pixel readout in lockstep with the 3D bars.
   */
  const spinToYear = useCallback(
    (
      targetYear: number,
      options?: {
        durationMs?: number
        instant?: boolean
        notifyChange?: boolean
      },
    ) => {
      const scroller = scrollerRef.current
      if (!scroller) return

      const clamped = clamp(targetYear, safeMin, safeMax)
      const step = getStepPx()
      const endTop = (clamped - safeMin) * step

      cancelSpin()

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (options?.notifyChange) {
        const changed = clamped !== committedYearRef.current
        committedYearRef.current = clamped
        if (changed) onChangeRef.current?.(clamped)
      } else {
        committedYearRef.current = clamped
      }

      if (
        options?.instant ||
        reducedMotion ||
        Math.abs(scroller.scrollTop - endTop) < 0.5
      ) {
        scroller.scrollTop = endTop
        updateDisplayYear(clamped)
        onCommitRef.current?.(clamped)
        return
      }

      const startTop = scroller.scrollTop
      const deltaYears = Math.abs((endTop - startTop) / step)
      const duration =
        options?.durationMs ?? clamp(170 + deltaYears * 40, 200, 1050)
      const startTime = performance.now()

      spinRef.current.active = true
      spinRef.current.targetYear = clamped
      setIsSpinning(true)

      const tick = (now: number) => {
        const elapsed = now - startTime
        const progress = clamp(elapsed / duration, 0, 1)
        const eased = easeOutCubic(progress)
        const currentTop = startTop + (endTop - startTop) * eased

        scroller.scrollTop = currentTop

        const liveYear = clamp(
          safeMin + Math.round(currentTop / step),
          safeMin,
          safeMax,
        )
        updateDisplayYear(liveYear)

        if (progress < 1) {
          spinRef.current.rafId = window.requestAnimationFrame(tick)
        } else {
          scroller.scrollTop = endTop
          spinRef.current.rafId = null
          spinRef.current.active = false
          spinRef.current.targetYear = null
          setIsSpinning(false)
          updateDisplayYear(clamped)
          onCommitRef.current?.(clamped)
        }
      }

      spinRef.current.rafId = window.requestAnimationFrame(tick)
    },
    [cancelSpin, getStepPx, safeMax, safeMin, updateDisplayYear],
  )

  useEffect(() => {
    if (!isMountedRef.current) {
      isMountedRef.current = true
      const scroller = scrollerRef.current
      if (scroller) {
        scroller.scrollTop = (committedYearRef.current - safeMin) * getStepPx()
      }
    }
    return () => cancelSpin()
  }, [cancelSpin, getStepPx, safeMin])

  useEffect(() => {
    if (!isControlled) return
    const clamped = clamp(value, safeMin, safeMax)
    if (clamped === committedYearRef.current) return
    spinToYear(clamped, { durationMs: spinDurationMs })
  }, [isControlled, safeMax, safeMin, spinDurationMs, spinToYear, value])

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return

    const getClosestYear = () => {
      const step = getStepPx()
      const index = Math.round(scroller.scrollTop / step)
      return clamp(safeMin + index, safeMin, safeMax)
    }

    const extractYearFromTarget = (target: Element | null | undefined) => {
      if (!target) return null
      const raw = target.getAttribute('data-year')
      if (!raw) return null
      const parsed = Number.parseInt(raw, 10)
      return Number.isNaN(parsed) ? null : parsed
    }

    const supportsSnapEvents =
      typeof HTMLElement !== 'undefined' &&
      'onscrollsnapchanging' in HTMLElement.prototype

    if (supportsSnapEvents) {
      const handleSnapChanging = (event: Event) => {
        if (spinRef.current.active || dragStateRef.current.active) return
        const snapEvent = event as SnapEvent
        const year =
          extractYearFromTarget(snapEvent.snapTargetBlock) ?? getClosestYear()
        commitUserYear(year, false)
      }

      const handleSnapChange = (event: Event) => {
        if (spinRef.current.active || dragStateRef.current.active) return
        const snapEvent = event as SnapEvent
        const year =
          extractYearFromTarget(snapEvent.snapTargetBlock) ?? getClosestYear()
        commitUserYear(year, true)
      }

      scroller.addEventListener('scrollsnapchanging', handleSnapChanging)
      scroller.addEventListener('scrollsnapchange', handleSnapChange)

      return () => {
        scroller.removeEventListener('scrollsnapchanging', handleSnapChanging)
        scroller.removeEventListener('scrollsnapchange', handleSnapChange)
      }
    }

    let rafId: number | null = null
    let settleTimer: number | undefined

    const commitCurrent = () => {
      if (spinRef.current.active || dragStateRef.current.active) return
      commitUserYear(getClosestYear(), true)
    }

    const handleScroll = () => {
      if (spinRef.current.active || dragStateRef.current.active) return
      if (rafId === null) {
        rafId = window.requestAnimationFrame(() => {
          rafId = null
          if (spinRef.current.active || dragStateRef.current.active) return
          commitUserYear(getClosestYear(), false)
        })
      }

      window.clearTimeout(settleTimer)
      settleTimer = window.setTimeout(commitCurrent, 110)
    }

    const handleScrollEnd = () => {
      window.clearTimeout(settleTimer)
      commitCurrent()
    }

    scroller.addEventListener('scroll', handleScroll, { passive: true })
    scroller.addEventListener('scrollend', handleScrollEnd)

    return () => {
      scroller.removeEventListener('scroll', handleScroll)
      scroller.removeEventListener('scrollend', handleScrollEnd)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.clearTimeout(settleTimer)
    }
  }, [commitUserYear, getStepPx, safeMax, safeMin])

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller || typeof CSS === 'undefined') return

    const supportsScrollDriven = CSS.supports(
      '(animation-timeline: view()) and (animation-range: entry)',
    )
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (supportsScrollDriven || prefersReducedMotion) return

    const bars = Array.from(
      scroller.querySelectorAll<HTMLElement>('.year-roulette__bar'),
    )
    const animations = new Map<HTMLElement, Animation>()

    bars.forEach((bar) => {
      const animation = bar.animate(DRUM_KEYFRAMES, {
        duration: 1000,
        fill: 'both',
      })
      animation.pause()
      animations.set(bar, animation)
    })

    let rafId: number | null = null

    const updateDrum = () => {
      rafId = null
      const scrollerRect = scroller.getBoundingClientRect()

      bars.forEach((bar) => {
        const animation = animations.get(bar)
        if (!animation) return
        const rect = bar.getBoundingClientRect()
        const totalSpan = scrollerRect.height + rect.height
        const centerFromBottom =
          scrollerRect.bottom - (rect.top + rect.height / 2)
        const progress = clamp(
          (centerFromBottom + rect.height / 2) / totalSpan,
          0,
          1,
        )
        animation.currentTime = progress * 1000
      })
    }

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateDrum)
      }
    }

    updateDrum()
    scroller.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      scroller.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      animations.forEach((anim) => anim.cancel())
    }
  }, [years])

  useEffect(() => {
    if (!interactive) return

    const targetNode: EventTarget | null = globalWheel
      ? window
      : rootRef.current
    if (!targetNode) return

    const stepByOne = (stepDir: number) => {
      const base = spinRef.current.targetYear ?? committedYearRef.current
      const next = clamp(base + stepDir, safeMin, safeMax)
      if (next === base) return
      spinToYear(next, { durationMs: 210, notifyChange: true })
    }

    const handleWheel = (event: Event) => {
      const wheelEvent = event as WheelEvent
      if (
        wheelEvent.ctrlKey ||
        Math.abs(wheelEvent.deltaY) < Math.abs(wheelEvent.deltaX) ||
        wheelEvent.deltaY === 0
      ) {
        return
      }
      wheelEvent.preventDefault()

      const now = performance.now()
      const state = wheelStateRef.current
      const isDiscreteWheel =
        wheelEvent.deltaMode === 1 || Math.abs(wheelEvent.deltaY) >= 80

      if (isDiscreteWheel) {
        state.accumulator = 0
        stepByOne(Math.sign(wheelEvent.deltaY))
        return
      }

      if (now < state.cooldownUntil) return

      if (
        now - state.lastEventTime > 150 ||
        (state.accumulator !== 0 &&
          Math.sign(wheelEvent.deltaY) !== Math.sign(state.accumulator))
      ) {
        state.accumulator = 0
      }

      state.lastEventTime = now
      state.accumulator += wheelEvent.deltaY

      if (Math.abs(state.accumulator) >= 42) {
        const dir = Math.sign(state.accumulator)
        state.accumulator = 0
        state.cooldownUntil = now + 150
        stepByOne(dir)
      }
    }

    targetNode.addEventListener('wheel', handleWheel, { passive: false })
    return () => targetNode.removeEventListener('wheel', handleWheel)
  }, [globalWheel, interactive, safeMax, safeMin, spinToYear])

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!interactive || event.pointerType !== 'mouse' || event.button !== 0) {
      return
    }
    const scroller = scrollerRef.current
    if (!scroller) return

    cancelSpin()

    dragStateRef.current = {
      active: true,
      pointerId: event.pointerId,
      startY: event.clientY,
      startScrollTop: scroller.scrollTop,
      moved: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsDragging(true)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current
    const scroller = scrollerRef.current
    if (!drag.active || !scroller) return

    const deltaY = event.clientY - drag.startY
    if (Math.abs(deltaY) > 4) {
      drag.moved = true
    }

    const maxScroll = (safeMax - safeMin) * getStepPx()
    scroller.scrollTop = clamp(drag.startScrollTop - deltaY, 0, maxScroll)

    const liveYear = clamp(
      safeMin + Math.round(scroller.scrollTop / getStepPx()),
      safeMin,
      safeMax,
    )
    commitUserYear(liveYear, false)
  }

  const finishDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current
    if (!drag.active) return
    drag.active = false

    if (
      drag.pointerId !== null &&
      event.currentTarget.hasPointerCapture(drag.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(drag.pointerId)
    }

    setIsDragging(false)

    const scroller = scrollerRef.current
    if (scroller && drag.moved) {
      const snappedYear = clamp(
        safeMin + Math.round(scroller.scrollTop / getStepPx()),
        safeMin,
        safeMax,
      )
      spinToYear(snappedYear, { durationMs: 180, notifyChange: true })
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return
    const base = spinRef.current.targetYear ?? committedYearRef.current
    let target: number

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        target = base + 1
        break
      case 'ArrowUp':
      case 'ArrowLeft':
        target = base - 1
        break
      case 'PageDown':
        target = base + 10
        break
      case 'PageUp':
        target = base - 10
        break
      case 'Home':
        target = safeMin
        break
      case 'End':
        target = safeMax
        break
      default:
        return
    }

    event.preventDefault()
    spinToYear(target, { notifyChange: true })
  }

  const handleTickClick = (year: number) => {
    if (!interactive || dragStateRef.current.moved) return
    spinToYear(year, { notifyChange: true })
  }

  const digits = String(displayYear).padStart(4, '0').split('')

  return (
    <div
      ref={rootRef}
      className={`year-roulette${showGrid ? ' year-roulette--grid' : ''}${surface === 'light' ? ' year-roulette--on-light' : ''}${!interactive ? ' year-roulette--locked' : ''}${isDragging ? ' year-roulette--dragging' : ''}${isSpinning ? ' year-roulette--spinning' : ''}${className ? ` ${className}` : ''}`}
      role="spinbutton"
      tabIndex={interactive ? 0 : -1}
      aria-label={ariaLabel}
      aria-disabled={!interactive}
      aria-valuemin={safeMin}
      aria-valuemax={safeMax}
      aria-valuenow={displayYear}
      aria-valuetext={`${displayYear}`}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      style={
        {
          '--tick-step': `${TICK_STEP_PX}px`,
          '--visible-ticks': VISIBLE_TICKS,
        } as React.CSSProperties
      }
    >
      {showGrid && (
        <div className="year-roulette__grid-overlay" aria-hidden="true" />
      )}

      <div className="year-roulette__readout" aria-live="polite">
        <span className="year-roulette__sr-only">{displayYear}</span>
        <div className="year-roulette__digits">
          {digits.map((digit, index) => (
            <RollingPixelDigit
              key={index}
              digit={digit}
              direction={direction}
            />
          ))}
        </div>
      </div>

      <div className="year-roulette__drum-mask">
        <ul
          ref={scrollerRef}
          className="year-roulette__scroller"
          aria-hidden="true"
        >
          {years.map((year) => {
            const isActive = year === displayYear
            const distance = Math.abs(year - displayYear)
            return (
              <li
                key={year}
                data-year={year}
                className="year-roulette__tick-slot"
              >
                <button
                  type="button"
                  tabIndex={-1}
                  className={`year-roulette__tick-btn${isActive ? ' year-roulette__tick-btn--active' : ''}`}
                  data-distance={Math.min(distance, 4)}
                  onClick={() => handleTickClick(year)}
                  aria-label={`Aller à ${year}`}
                >
                  <span className="year-roulette__bar" />
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
