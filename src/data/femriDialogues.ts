import femri1 from '../assets/femri/femri1.png'
import femri2 from '../assets/femri/femri2.png'
import femri3 from '../assets/femri/femri3.png'
import femri4 from '../assets/femri/femri4.png'
import femri5 from '../assets/femri/femri5.png'
import { STARTING_POINTS } from '../game/score'
import { getFloor } from './floors'

export const FEMRI_AVATARS = {
  happy: femri1,
  curious: femri2,
  playful: femri3,
  guide: femri4,
  surprised: femri5,
} as const

export const FEMRI_INTRO_MESSAGE =
  `Salut, moi c'est Femri ! Bienvenue au Musée de la Découverte Humaine, bâti en un peu moins de 15h22 par les ingénieux Rémi, Yanis et Matthieu. Tiens, je t'offre ${STARTING_POINTS} points pour bien démarrer ! Utilisez la molette de votre souris pour voyager d'époque en époque !`

export const FEMRI_PANIC_2047_MESSAGE =
  "Heu… il y a un problème ! On n'a pas encore découvert cette époque… 2047 n'existe pas sur nos plans ! Attendez, l'ascenseur s'emballe !!"

export const FEMRI_INTRO_AVATARS = [femri1, femri2, femri3, femri4]
export const FEMRI_PANIC_AVATARS = [femri2, femri5, femri2, femri5]
export const FEMRI_FLOOR_AVATARS = [femri4, femri2, femri3, femri5, femri1]

export const FEMRI_IDLE_LINES: ReadonlyArray<{
  text: (year: number) => string
  avatars: string[]
}> = [
    { text: () => "Eh oh… t'es toujours là ?", avatars: [femri2] },
    { text: () => "Hey, c'est bizarre… plus rien ne bouge depuis un moment.", avatars: [femri2] },
    { text: () => "Allô ? Y'a quelqu'un derrière l'écran ?", avatars: [femri5] },
    { text: (y) => `Tu fais une sieste ou tu es resté bloqué en ${y} ?`, avatars: [femri5] },
    { text: () => "Je ne voudrais pas te presser, mais j'ai un os à ronger moi…", avatars: [femri3] },
    { text: () => 'Bon… je m’appuie sur le panneau en t’attendant alors.', avatars: [femri5] },
    { text: () => 'Psst… bouge la souris que je sache que tu es encore là !', avatars: [femri2] },
  ]

export const FEMRI_RETURN_LINES: ReadonlyArray<{
  text: string
  avatars: string[]
}> = [
    { text: "Ah ! Je croyais t'avoir perdu dans une faille temporelle !", avatars: [femri1] },
    { text: "Ouf, te revoilà ! J'allais lancer une alerte au musée…", avatars: [femri1] },
    { text: "Aaah, te voilà ! J'ai failli me sentir tout seul sur mon socle.", avatars: [femri3] },
    { text: "Haha, tu m'as fait peur ! Allez, on reprend la visite ?", avatars: [femri4] },
    { text: "De retour ! Tu vois, j'ai gardé l'époque bien au chaud.", avatars: [femri1] },
  ]

export const FEMRI_WRONG_EXCLAMATIONS = [
  'Aïe, raté !',
  'Oups, pas tout à fait !',
  'Oh là là, presque !',
  'Aïe aïe aïe, loupé !',
  'Mince, pas celle-là !',
]

export const FEMRI_RIGHT_EXCLAMATIONS = [
  'Bien joué !',
  'Bravo, en plein dans le mille !',
  'Exactement !',
  "Tu m'impressionnes !",
  'Parfait, rien à redire !',
  "Je n'aurais pas mieux dit !",
]

export const FEMRI_RIGHT_CHANCE = { high: 0.6, medium: 0.25 } as const
export const FEMRI_RIGHT_BONUS_CHANCE = 0.5

export function pickRandomIndex(length: number, exclude: number): number {
  if (length <= 1) return 0
  let idx = Math.floor(Math.random() * length)
  if (idx === exclude) {
    idx = (idx + 1 + Math.floor(Math.random() * (length - 1))) % length
  }
  return idx
}

export function getMuseumGuideLine(year: number): { message: string; avatars: string[] } {
  if (year === 2026) {
    return {
      message:
        'Étage spécial Decathlon (2026) ! Faites défiler pour découvrir les produits et leurs innovations sportives.',
      avatars: [femri4],
    }
  }
  const floor = getFloor(year)
  if (floor) {
    return {
      message: `Étage ${floor.number} (${year}) - ${floor.title} ! Cliquez sur les cadres pour explorer, ou changez d'époque.`,
      avatars: [femri4],
    }
  }
  return {
    message: `L'étage ${year} est encore en chantier… Scrollez pour découvrir les autres époques !`,
    avatars: [femri5],
  }
}
