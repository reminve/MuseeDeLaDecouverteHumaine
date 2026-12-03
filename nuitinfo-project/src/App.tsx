import { useCallback, useEffect, useRef, useState } from 'react'
import { YearRoulette } from './components/YearRoulette'
import './App.css'

type SequencePhase = 'intro' | 'to-2026' | 'waiting-2006' | 'to-2006' | 'interactive'

function App() {
  const [year, setYear] = useState(2046)
  const [phase, setPhase] = useState<SequencePhase>('intro')
  const timerRef = useRef<number | undefined>(undefined)

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current)
      timerRef.current = undefined
    }
  }, [])

  useEffect(() => {
    return () => clearPendingTimer()
  }, [clearPendingTimer])

  const scheduleDropTo2006 = useCallback(() => {
    setPhase('waiting-2006')
    clearPendingTimer()
    timerRef.current = window.setTimeout(() => {
      timerRef.current = undefined
      setPhase('to-2006')
      setYear(2006)
    }, 3000)
  }, [clearPendingTimer])

  const handleLaunchSequence = () => {
    clearPendingTimer()
    if (year === 2026) {
      scheduleDropTo2006()
    } else {
      setPhase('to-2026')
      setYear(2026)
    }
  }

  const handleYearCommit = useCallback(
    (settledYear: number) => {
      if (phase === 'to-2026' && settledYear === 2026) {
        scheduleDropTo2006()
      } else if (phase === 'to-2006' && settledYear === 2006) {
        setPhase('interactive')
      }
    },
    [phase, scheduleDropTo2006],
  )

  const handleReset = () => {
    clearPendingTimer()
    setPhase('intro')
    setYear(2046)
  }

  const isInteractive = phase === 'interactive'
  const isRunning =
    phase === 'to-2026' || phase === 'waiting-2006' || phase === 'to-2006'

  // On initial 2046 (and during the intro drop), extend visual ticks to 2050 so
  // 2046 shows full bars above and below. Once interactive in 2006, cap strictly at 2047.
  const maxYear = isInteractive ? 2047 : 2050

  return (
    <main className="stage">
      <section className="stage__frame" aria-label="Horodatage chronologique">
        <YearRoulette
          minYear={2006}
          maxYear={maxYear}
          value={year}
          onChange={setYear}
          onYearCommit={handleYearCommit}
          interactive={isInteractive}
          showGrid={false}
          globalWheel
          ariaLabel="Sélecteur d'année"
        />
      </section>

      <footer className="stage__controls">
        <div className="stage__actions">
          {!isInteractive && (
            <button
              type="button"
              className="stage__btn stage__btn--primary"
              onClick={handleLaunchSequence}
              disabled={isRunning}
            >
              {phase === 'waiting-2006'
                ? '2026 → 2006 dans 3s…'
                : phase === 'to-2026'
                  ? 'Retour vers 2026…'
                  : phase === 'to-2006'
                    ? 'Retour vers 2006…'
                    : 'Lancer la séquence'}
            </button>
          )}

          {isInteractive && (
            <button
              type="button"
              className="stage__btn"
              onClick={handleReset}
            >
              Réinitialiser (2046)
            </button>
          )}
        </div>

        <p className="stage__hint">
          {isInteractive
            ? 'Scroll : +1 an (2006 → 2047) · Cliquer-glisser · Flèches ↑ ↓'
            : 'Cliquez sur le bouton pour démarrer la séquence'}
        </p>
      </footer>
    </main>
  )
}

export default App
