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

export const FLOOR_2: Floor = {
  number: 2,
  from: 2016,
  to: 2025,
  title: "Voir l'invisible",
  inventions: [
    {
      id: 'black-hole',
      year: 2019,
      name: "L'image d'un trou noir",
      question: 'Comment les astronomes ont-ils réussi à photographier un trou noir ?',
      options: [
        'Avec un satellite envoyé jusqu’au trou noir',
        'En reliant des radiotélescopes du monde entier',
        'Avec un seul télescope géant en orbite',
      ],
      answer: 1,
      text:
        "En avril 2019, l'Event Horizon Telescope dévoile la première image d'un trou noir, " +
        'au cœur de la galaxie M87, à 55 millions d’années-lumière. ' +
        "Des radiotélescopes répartis sur plusieurs continents ont observé ensemble, comme un œil virtuel de la taille de la Terre.",
    },
    {
      id: 'mrna',
      year: 2020,
      name: 'Les vaccins à ARN messager',
      question: 'Que contient un vaccin à ARN messager ?',
      options: [
        'Le virus, affaibli',
        'Des instructions pour que nos cellules fabriquent une protéine du virus',
        'Des anticorps déjà prêts',
      ],
      answer: 1,
      text:
        "Face à la Covid-19, des vaccins à ARN messager sont mis au point en moins d'un an. " +
        "Ils apprennent à nos cellules à reconnaître le virus sans jamais l'y exposer. " +
        'Katalin Karikó et Drew Weissman, pionniers de cette technique, reçoivent le prix Nobel de médecine 2023.',
    },
    {
      id: 'jwst',
      year: 2021,
      name: 'Le télescope James Webb',
      question: 'Où se trouve le télescope spatial James Webb ?',
      options: [
        'En orbite autour de la Terre, comme Hubble',
        'À 1,5 million de kilomètres de la Terre',
        'Posé sur la Lune',
      ],
      answer: 1,
      text:
        'Lancé le 25 décembre 2021, James Webb observe l’Univers en infrarouge grâce à un miroir de 6,5 mètres. ' +
        'Loin de la Terre, à l’abri de la chaleur du Soleil, il photographie des galaxies nées peu après le Big Bang.',
    },
    {
      id: 'generative-ai',
      year: 2022,
      name: "L'IA générative grand public",
      question: 'Combien de temps a-t-il fallu à ChatGPT pour atteindre 100 millions d’utilisateurs ?',
      options: ['Environ 2 mois', 'Environ 2 ans', 'Environ 10 ans'],
      answer: 0,
      text:
        'Lancé fin novembre 2022, ChatGPT permet à chacun de dialoguer avec une IA en langage courant. ' +
        "Il devient l'application grand public à la croissance la plus rapide de son époque : " +
        "l'IA générative entre dans les écoles, les bureaux et les foyers.",
    },
    {
      id: 'fusion',
      year: 2022,
      name: 'Le gain net en fusion nucléaire',
      question: 'Quelle source d’énergie la fusion nucléaire cherche-t-elle à reproduire ?',
      options: ['Celle des volcans', 'Celle du Soleil et des étoiles', 'Celle des centrales nucléaires actuelles'],
      answer: 1,
      text:
        'Le 5 décembre 2022, aux États-Unis, 192 lasers compriment une minuscule capsule de combustible : ' +
        "la réaction de fusion libère plus d'énergie que les lasers n'en ont apporté. " +
        'Une première historique vers une énergie propre et quasi illimitée.',
    },
  ],
}

/** Étages construits, dans l'ordre. */
export const FLOORS: Floor[] = [FLOOR_1, FLOOR_2]

/** Étage correspondant à une année, ou null s'il n'est pas encore construit. */
export function getFloor(year: number): Floor | null {
  return FLOORS.find((f) => year >= f.from && year <= f.to) ?? null
}
