import { memo, useState } from 'react'
const DIGIT_BITMAPS: Record<string, readonly string[]> = {
  '0': [
    '.#####.',
    '#######',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '#######',
    '.#####.',
  ],
  '1': [
    '...##..',
    '..###..',
    '.####..',
    '##.##..',
    '...##..',
    '...##..',
    '...##..',
    '...##..',
    '...##..',
    '#######',
    '#######',
  ],
  '2': [
    '.#####.',
    '#######',
    '##...##',
    '.....##',
    '....##.',
    '...##..',
    '..##...',
    '.##....',
    '##.....',
    '#######',
    '#######',
  ],
  '3': [
    '.#####.',
    '#######',
    '##...##',
    '.....##',
    '..####.',
    '..####.',
    '.....##',
    '.....##',
    '##...##',
    '#######',
    '.#####.',
  ],
  '4': [
    '....##.',
    '...###.',
    '..####.',
    '.##.##.',
    '##..##.',
    '##..##.',
    '#######',
    '#######',
    '....##.',
    '....##.',
    '....##.',
  ],
  '5': [
    '#######',
    '#######',
    '##.....',
    '##.....',
    '######.',
    '#######',
    '.....##',
    '.....##',
    '##...##',
    '#######',
    '.#####.',
  ],
  '6': [
    '.#####.',
    '#######',
    '##.....',
    '##.....',
    '######.',
    '#######',
    '##...##',
    '##...##',
    '##...##',
    '#######',
    '.#####.',
  ],
  '7': [
    '#######',
    '#######',
    '##...##',
    '.....##',
    '....##.',
    '...##..',
    '...##..',
    '..##...',
    '..##...',
    '..##...',
    '..##...',
  ],
  '8': [
    '.#####.',
    '#######',
    '##...##',
    '##...##',
    '.#####.',
    '.#####.',
    '##...##',
    '##...##',
    '##...##',
    '#######',
    '.#####.',
  ],
  '9': [
    '.#####.',
    '#######',
    '##...##',
    '##...##',
    '##...##',
    '#######',
    '.######',
    '.....##',
    '.....##',
    '#######',
    '.#####.',
  ],
}


const DIGIT_PATHS: Record<string, string> = Object.fromEntries(
  Object.entries(DIGIT_BITMAPS).map(([digit, rows]) => {
    const segments: string[] = []
    rows.forEach((row, y) => {
      let x = 0
      while (x < row.length) {
        if (row[x] === '#') {
          const start = x
          while (x < row.length && row[x] === '#') x++
          const width = x - start
          segments.push(`M${start},${y}h${width}v1h-${width}z`)
        } else {
          x++
        }
      }
    })
    return [digit, segments.join('')]
  }),
)

interface PixelGlyphProps {
  digit: string
}

const PixelGlyph = memo(function PixelGlyph({ digit }: PixelGlyphProps) {
  const path = DIGIT_PATHS[digit] ?? DIGIT_PATHS['0']
  return (
    <svg
      className="year-roulette__digit-svg"
      viewBox="0 0 7 11"
      aria-hidden="true"
      focusable="false"
      shapeRendering="crispEdges"
    >
      <path d={path} fill="currentColor" />
    </svg>
  )
})

interface RollingPixelDigitProps {
  digit: string
  direction: 1 | -1
}

interface RollState {
  current: string
  previous: string | null
  direction: 1 | -1
  seq: number
}

/**
 * Single pixel-art digit with a directional mechanical drum roll whenever its value changes.
 */
export function RollingPixelDigit({
  digit,
  direction,
}: RollingPixelDigitProps) {
  const [roll, setRoll] = useState<RollState>({
    current: digit,
    previous: null,
    direction,
    seq: 0,
  })

  if (roll.current !== digit) {
    setRoll({
      current: digit,
      previous: roll.current,
      direction,
      seq: roll.seq + 1,
    })
  }

  const dirClass =
    roll.direction > 0
      ? 'year-roulette__digit-slot--up'
      : 'year-roulette__digit-slot--down'

  return (
    <span className={`year-roulette__digit-slot ${dirClass}`} aria-hidden="true">
      {roll.previous !== null && (
        <span
          key={`out-${roll.seq}`}
          className="year-roulette__digit-layer year-roulette__digit-layer--out"
        >
          <PixelGlyph digit={roll.previous} />
        </span>
      )}
      <span
        key={`in-${roll.seq}`}
        className={
          roll.previous !== null
            ? 'year-roulette__digit-layer year-roulette__digit-layer--in'
            : 'year-roulette__digit-layer'
        }
      >
        <PixelGlyph digit={roll.current} />
      </span>
    </span>
  )
}
