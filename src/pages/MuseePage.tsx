import FloorGallery from '../components/museum/FloorGallery'
import { FLOOR_1 } from '../data/floors'

type Props = {
  /** Année affichée par la roulette : détermine l'étage. */
  year: number
}

export default function MuseePage({ year }: Props) {
  if (year >= FLOOR_1.from && year <= FLOOR_1.to) {
    return <FloorGallery floor={FLOOR_1} />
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
