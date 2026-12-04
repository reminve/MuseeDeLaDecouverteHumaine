export type Invention = {
  id: string
  year: number
  name: string
  /** Chemin d'une illustration ; absent = placeholder pixel. */
  image?: string
  question: string
  options: string[]
  /** Index de la bonne réponse dans `options`. */
  answer: number
  /** Présentation courte de l'invention et de son impact. */
  text: string
}

export type Floor = {
  number: number
  from: number
  to: number
  title: string
  inventions: Invention[]
}

export const FLOOR_1: Floor = {
  number: 1,
  from: 2006,
  to: 2015,
  title: 'Le monde se connecte',
  inventions: [
    {
      id: 'smartphone',
      year: 2007,
      name: 'Le smartphone tactile',
      question: 'Avant 2007, comment utilisait-on la plupart des téléphones portables ?',
      options: ['Avec un clavier à touches', 'Avec la voix uniquement', 'Avec un grand écran tactile'],
      answer: 0,
      text:
        "En 2007, l'iPhone remplace les touches par un grand écran tactile, suivi en 2008 par Android. " +
        "Internet, GPS, photo et applications tiennent désormais dans une poche : " +
        'aujourd’hui, des milliards de personnes se connectent au monde avant tout par leur smartphone.',
    },
    {
      id: 'deep-learning',
      year: 2012,
      name: "L'apprentissage profond",
      question: "En 2012, le réseau de neurones AlexNet a stupéfait les chercheurs en reconnaissant…",
      options: ['Des voix', 'Des images', 'Des odeurs'],
      answer: 1,
      text:
        "En 2012, AlexNet écrase la compétition ImageNet en reconnaissant des objets sur des photos, " +
        "grâce à un réseau de neurones entraîné sur des cartes graphiques. " +
        "C'est le point de départ de l'IA moderne : traduction, reconnaissance vocale, puis IA générative.",
    },
    {
      id: 'crispr',
      year: 2012,
      name: 'CRISPR-Cas9',
      question: 'À quoi sert la technique CRISPR-Cas9 ?',
      options: ['Observer des galaxies lointaines', "Découper et modifier l'ADN", 'Stocker des données'],
      answer: 1,
      text:
        "Emmanuelle Charpentier et Jennifer Doudna mettent au point des « ciseaux génétiques » " +
        "capables de couper l'ADN à un endroit précis. Leur découverte, récompensée par le prix Nobel " +
        'de chimie 2020, ouvre la voie au traitement de maladies génétiques.',
    },
    {
      id: 'higgs',
      year: 2012,
      name: 'Le boson de Higgs',
      question: 'Où le boson de Higgs a-t-il été découvert ?',
      options: ['Au CERN, près de Genève', 'À la NASA, en Floride', 'Sur la Station spatiale internationale'],
      answer: 0,
      text:
        "Prédit dès 1964, le boson de Higgs est enfin observé en 2012 dans le LHC, " +
        "un accélérateur de particules de 27 km de circonférence. Il explique pourquoi les particules " +
        'ont une masse et complète le modèle standard de la physique.',
    },
    {
      id: 'reusable-rocket',
      year: 2015,
      name: 'La fusée réutilisable',
      question: "Qu'est-ce qui a rendu le vol de la Falcon 9 du 21 décembre 2015 historique ?",
      options: [
        'Elle a atteint Mars',
        'Son premier étage est revenu se poser à la verticale',
        'Elle transportait le premier touriste spatial',
      ],
      answer: 1,
      text:
        "Pour la première fois, le premier étage d'une fusée orbitale revient se poser debout après le lancement. " +
        "Au lieu d'être perdu en mer, il peut revoler : le coût d'accès à l'espace commence à s'effondrer.",
    },
  ],
}

/** Étages construits, dans l'ordre. */
export const FLOORS: Floor[] = [FLOOR_1]

/** Étage correspondant à une année, ou null s'il n'est pas encore construit. */
export function getFloor(year: number): Floor | null {
  return FLOORS.find((f) => year >= f.from && year <= f.to) ?? null
}
