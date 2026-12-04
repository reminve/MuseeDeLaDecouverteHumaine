import FloorGallery from '../components/museum/FloorGallery'
import { FLOORS, getFloor, type Invention } from '../data/floors'
import type { ZeroEvent } from '../game/score'
import DecathlonPage from './DecathlonPage'

type Props = {
  year: number
  onChangeYear: (year: number) => void
  onAnswer?: (invention: Invention, correct: boolean) => void
  onActiveInventionChange?: (invention: Invention | null) => void
  onProductDetailsChange?: (open: boolean) => void
  onChallengeResult?: (correct: boolean, net: number, event?: ZeroEvent) => void
  onChallengeFinish?: (total: number, points: number) => void
  femriActive?: boolean
}

export default function MuseePage({
  year,
  onChangeYear,
  onAnswer,
  onActiveInventionChange,
  onProductDetailsChange,
  onChallengeResult,
  onChallengeFinish,
  femriActive = true,
}: Props) {
  if (year === 2026) {
    return (
      <DecathlonPage
        onChangeYear={onChangeYear}
        onProductDetailsChange={onProductDetailsChange}
      />
    )
  }

  const floor = getFloor(year)
  if (floor) {
    return (
      <FloorGallery
        key={floor.number}
        floor={floor}
        onChangeYear={onChangeYear}
        onAnswer={onAnswer}
        onActiveInventionChange={onActiveInventionChange}
        onChallengeResult={onChallengeResult}
        onChallengeFinish={onChallengeFinish}
        femriActive={femriActive}
        isLast={floor === FLOORS[FLOORS.length - 1]}
      />
    )
  }

  return (
    <main
      style={{
        height: '100%',
        display: 'grid',
        placeItems: 'center',
        background: '#efe6d2',
        color: '#1e3c4b',
        fontFamily: "'Jersey 25', monospace",
        fontSize: 32,
      }}
    >
      Étage en construction
    </main>
  )
}
