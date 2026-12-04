/*
 * Le jeu de découvertes du musée est entièrement décrit dans `discoveries.json`.
 * Ce module le charge, choisit la langue et résout les illustrations : pour
 * changer de set, il suffit de modifier le JSON (et le dossier d'images).
 */
import data from './discoveries.json'

/** Texte traduit : une entrée par code de langue (« fr », « en »…). */
type Localized<T> = Record<string, T>

/** Crédit de l'illustration (obligatoire pour les licences CC BY / CC BY-SA). */
export type Credit = {
  author: string
  license: string
  /** Page de la source (ex. Wikimedia Commons). */
  url: string
}

type RawInvention = {
  id: string
  year: number
  /** Nom de fichier dans `src/assets/discoveries/`, ou null pour le placeholder. */
  image: string | null
  infoOnly?: boolean
  special?: string
  credit?: Credit
  name: Localized<string>
  question: Localized<string>
  options: Localized<string[]>
  /** Index de la bonne réponse dans `options`. */
  answer: number
  text: Localized<string>
  /** Anecdotes de Femri, pour compléter la fiche après une réponse. */
  femri?: Localized<string[]>
}

/** Question du défi de Femri, posée en fin d'étage (plus difficile que les quiz). */
export type ChallengeQuestion = {
  question: string
  options: string[]
  /** Index de la bonne réponse dans `options`. */
  answer: number
  /** Courte explication affichée après la réponse. */
  explanation: string
}

type RawFloor = {
  number: number
  from: number
  to: number
  anticipation?: boolean
  title: Localized<string>
  inventions: RawInvention[]
  /** Trois questions sur les découvertes de l'étage, pour le défi de fin d'étage. */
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
  /** URL de l'illustration ; absente = placeholder. */
  image?: string
  infoOnly?: boolean
  special?: string
  credit?: Credit
  question: string
  options: string[]
  answer: number
  /** Présentation courte de l'invention et de son impact. */
  text: string
  /** Anecdotes amusantes de Femri (précisions qui ne répètent pas `text`). */
  femri: string[]
}

export type Floor = {
  number: number
  from: number
  to: number
  title: string
  /** Étage d'anticipation : les dates et les faits sont imaginés. */
  anticipation?: boolean
  inventions: Invention[]
  challenge: ChallengeQuestion[]
}

const raw = data as RawData

/** Langue affichée. Pour l'instant fixe ; à brancher sur un sélecteur plus tard. */
export const LANGUAGE = raw.defaultLanguage

// Toutes les images du dossier, indexées par nom de fichier (incluses au build).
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

/** Étages construits, dans l'ordre. */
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

/** Année affichée : « vers 2030 » pour un étage d'anticipation. */
export function formatYear(year: number, anticipation?: boolean): string {
  return anticipation ? `vers ${year}` : String(year)
}

/** Étage correspondant à une année, ou null s'il n'est pas encore construit. */
export function getFloor(year: number): Floor | null {
  return FLOORS.find((f) => year >= f.from && year <= f.to) ?? null
}
