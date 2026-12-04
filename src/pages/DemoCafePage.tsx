import { useCallback, useEffect, useRef, useState } from 'react'
import { lithaLoader } from 'litha-coffee-component'
import { LithaCoffeeComponent } from 'litha-coffee-component/react'
import './DemoCafePage.css'

const THEMES = [
  { name: 'Litha', green: '#165c2e', sage: '#9bc9ad', sun: '#f2ee72' },
  { name: 'Cuivre', green: '#8c3f14', sage: '#e5b887', sun: '#ffe39c' },
  { name: 'Néon', green: '#6d1b7b', sage: '#d59bf6', sun: '#ff7b00' },
] as const

type Props = {
  onReturnToMuseum: () => void
}

export default function DemoCafePage({ onReturnToMuseum }: Props) {
  const timerRef = useRef<number | undefined>(undefined)
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [modal, setModal] = useState(false)
  const [label, setLabel] = useState('2026')
  const [themeIndex, setThemeIndex] = useState(0)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== undefined) {
      window.clearInterval(timerRef.current)
      window.clearTimeout(timerRef.current)
      timerRef.current = undefined
    }
  }, [])

  useEffect(() => {
    return () => clearTimer()
  }, [clearTimer])

  const startDeterminate = () => {
    clearTimer()
    setModal(false)
    setProgress(0)
    setIsLoading(true)

    let pct = 0
    timerRef.current = window.setInterval(() => {
      pct += 5
      if (pct >= 100) {
        clearTimer()
        setProgress(100)
        setIsLoading(false)
      } else {
        setProgress(pct)
      }
    }, 170)
  }

  const startModal = () => {
    clearTimer()
    setModal(true)
    setProgress(0)
    setIsLoading(true)

    let pct = 0
    timerRef.current = window.setInterval(() => {
      pct += 8
      if (pct >= 100) {
        clearTimer()
        setProgress(100)
        setIsLoading(false)
      } else {
        setProgress(pct)
      }
    }, 240)
  }

  const startAsyncWrap = () => {
    clearTimer()
    void lithaLoader.wrap(
      () =>
        new Promise<void>((resolve) => {
          let pct = 0
          timerRef.current = window.setInterval(() => {
            pct += 10
            lithaLoader.setProgress(pct)
            if (pct >= 100) {
              clearTimer()
              resolve()
            }
          }, 200)
        }),
      { label: label || '2026', progress: 0, modal: false, dismissible: true },
    )
  }

  const cycleTheme = () => {
    setThemeIndex((prev) => (prev + 1) % THEMES.length)
  }

  const theme = THEMES[themeIndex]
  const hostStyle = {
    '--demo-green': theme.green,
    '--demo-sage': theme.sage,
    '--demo-sun': theme.sun,
  } as React.CSSProperties

  return (
    <main className="demo-cafe" style={hostStyle}>
      <h1 className="demo-cafe__title">litha-coffee-component</h1>

      <label className="demo-cafe__label-field">
        <span>Label</span>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          maxLength={18}
        />
      </label>

      <div className="demo-cafe__actions">
        <button type="button" onClick={startDeterminate}>
          Progression 0 à 100 %
        </button>
        <button type="button" onClick={startModal}>
          Mode modale
        </button>
        <button type="button" className="demo-cafe__theme" onClick={cycleTheme}>
          Thème : {theme.name}
        </button>
      </div>

      <LithaCoffeeComponent
        isLoading={isLoading}
        progress={progress}
        label={label || '2026'}
        modal={modal}
        dismissible
        onComplete={() => {
          clearTimer()
          setIsLoading(false)
        }}
      />
    </main>
  )
}
