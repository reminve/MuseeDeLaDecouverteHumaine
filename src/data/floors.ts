import data from './discoveries.json'

type Localized<T> = Record<string, T>

export type Credit = {
  author: string
  license: string
  url: string
}

type RawInvention = {
  id: string
  year: number
  image: string | null
  infoOnly?: boolean
  special?: string
  credit?: Credit
  name: Localized<string>
  question: Localized<string>
  options: Localized<string[]>
  answer: number
  text: Localized<string>
  femri?: Localized<string[]>
}

export type ChallengeQuestion = {
  question: string
  options: string[]
  answer: number
  explanation: string
}

type RawFloor = {
  number: number
  from: number
  to: number
  anticipation?: boolean
  title: Localized<string>
  inventions: RawInvention[]
  challenge?: Localized<ChallengeQuestion[]>
}

type RawData = {
  defaultLanguage: string
  floors: RawFloor[]
}

export type Invention = {
  id: string
  year: number
  name: string
  image?: string
  infoOnly?: boolean
  special?: string
  credit?: Credit
  question: string
  options: string[]
  answer: number
  text: string
  femri: string[]
}

export type Floor = {
  number: number
  from: number
  to: number
  title: string
  anticipation?: boolean
  inventions: Invention[]
  challenge: ChallengeQuestion[]
}

const raw = data as RawData

export const LANGUAGE = raw.defaultLanguage

const images = import.meta.glob<string>('../assets/discoveries/*.{png,jpg,jpeg,webp,gif,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
})

const imageByName = new Map(
  Object.entries(images).map(([path, url]) => [path.split('/').pop()!, url]),
)

function pick<T>(value: Localized<T>, where: string): T {
  const found = value[LANGUAGE] ?? value[raw.defaultLanguage]
  if (found === undefined) throw new Error(`discoveries.json : traduction manquante (${where})`)
  return found
}

function resolveImage(name: string | null, id: string): string | undefined {
  if (!name) return undefined
  const url = imageByName.get(name)
  if (!url) console.warn(`discoveries.json : image « ${name} » introuvable pour « ${id} »`)
  return url
}

export const FLOORS: Floor[] = raw.floors.map((f) => ({
  number: f.number,
  from: f.from,
  to: f.to,
  anticipation: f.anticipation,
  title: pick(f.title, `étage ${f.number}`),
  inventions: f.inventions.map((i) => ({
    id: i.id,
    year: i.year,
    image: resolveImage(i.image, i.id),
    infoOnly: i.infoOnly,
    special: i.special,
    credit: i.credit,
    name: pick(i.name, i.id),
    question: pick(i.question, i.id),
    options: pick(i.options, i.id),
    answer: i.answer,
    text: pick(i.text, i.id),
    femri: i.femri ? pick(i.femri, i.id) : [],
  })),
  challenge: f.challenge ? pick(f.challenge, `défi de l'étage ${f.number}`) : [],
}))

export function formatYear(year: number, anticipation?: boolean): string {
  return anticipation ? `vers ${year}` : String(year)
}

export function getFloor(year: number): Floor | null {
  return FLOORS.find((f) => year >= f.from && year <= f.to) ?? null
}
