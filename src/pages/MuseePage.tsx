import FloorGallery from '../components/museum/FloorGallery'
import { FLOORS, getFloor, type Invention } from '../data/floors'

type Props = {
  /** Année affichée par la roulette : détermine l'étage. */
  year: number
  /** Demande un changement d'année (et donc d'étage) via l'ascenseur. */
  onChangeYear: (year: number) => void
  onWrongAnswer?: (invention: Invention) => void
  onActiveInventionChange?: (invention: Invention | null) => void
}

export default function MuseePage({
  year,
  onChangeYear,
  onWrongAnswer,
  onActiveInventionChange,
}: Props) {
  const floor = getFloor(year)
  if (floor) {
    return (
      <FloorGallery
        key={floor.number}
        floor={floor}
        onChangeYear={onChangeYear}
        onWrongAnswer={onWrongAnswer}
        onActiveInventionChange={onActiveInventionChange}
        isLast={floor === FLOORS[FLOORS.length - 1]}
      />
    )
  }

  // Prototype : seuls les étages suivants restent à construire.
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
