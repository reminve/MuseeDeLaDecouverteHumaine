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
  /** Étage d'anticipation : les dates et les faits sont imaginés. */
  anticipation?: boolean
  inventions: Invention[]
}

/** Année affichée : « vers 2030 » pour un étage d'anticipation. */
export function formatYear(year: number, anticipation?: boolean): string {
  return anticipation ? `vers ${year}` : String(year)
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

export const FLOOR_3: Floor = {
  number: 3,
  from: 2027,
  to: 2035,
  title: 'La transition',
  anticipation: true,
  inventions: [
    {
      id: 'ai-researchers',
      year: 2027,
      name: 'Les IA chercheuses',
      question: "Quel est le principal atout d'une IA chercheuse ?",
      options: [
        'Tester des millions d’hypothèses bien plus vite qu’un humain',
        'Remplacer complètement les laboratoires',
        'Prédire l’avenir avec certitude',
      ],
      answer: 0,
      text:
        "Les IA proposent de nouvelles molécules et de nouveaux matériaux, que des laboratoires robotisés testent jour et nuit. " +
        "Des découvertes qui demandaient des décennies prennent quelques mois, et les chercheurs se concentrent sur les bonnes questions.",
    },
    {
      id: 'moon-base',
      year: 2029,
      name: 'La base lunaire permanente',
      question: 'Comment s’appelle le programme de la NASA qui ramène des humains sur la Lune ?',
      options: ['Apollo', 'Artemis', 'Gemini'],
      answer: 1,
      text:
        'Après les premiers pas du programme Artemis, une base habitée en permanence s’installe près du pôle Sud lunaire. ' +
        "La glace d'eau cachée dans ses cratères fournit de l'eau, de l'oxygène et du carburant : la Lune devient une escale.",
    },
    {
      id: 'quantum-computer',
      year: 2030,
      name: "L'ordinateur quantique fiable",
      question: "Comment s'appelle l'unité d'information d'un ordinateur quantique ?",
      options: ['Le pixel', "L'octet", 'Le qubit'],
      answer: 2,
      text:
        'En apprenant à corriger leurs propres erreurs, les ordinateurs quantiques deviennent enfin fiables. ' +
        "Ils simulent des molécules entières, ce qui accélère l'invention de médicaments, de batteries et d'engrais plus propres.",
    },
    {
      id: 'cancer-vaccine',
      year: 2031,
      name: 'Les vaccins personnalisés contre le cancer',
      question: 'Pourquoi parle-t-on de vaccin « personnalisé » contre le cancer ?',
      options: [
        'Il est conçu à partir des mutations de la tumeur de chaque patient',
        'Il est choisi selon le groupe sanguin',
        'Il se prend en sirop, à la maison',
      ],
      answer: 0,
      text:
        "Héritiers des vaccins à ARN messager de l'étage précédent, ces vaccins sont fabriqués sur mesure en quelques semaines. " +
        'Ils apprennent au système immunitaire à reconnaître la tumeur du patient, et à elle seule.',
    },
    {
      id: 'fusion-grid',
      year: 2034,
      name: 'La fusion sur le réseau',
      question: 'Quel combustible utilisent la plupart des réacteurs à fusion en projet ?',
      options: ['De l’uranium', 'Du charbon', 'Deux formes d’hydrogène : le deutérium et le tritium'],
      answer: 2,
      text:
        "Douze ans après le premier gain net de 2022, un réacteur pilote envoie ses premiers kilowattheures sur le réseau électrique. " +
        'Une électricité sans CO₂ et sans déchets à vie longue : la grande transition énergétique est lancée.',
    },
  ],
}

export const FLOOR_4: Floor = {
  number: 4,
  from: 2036,
  to: 2046,
  title: "L'abondance",
  anticipation: true,
  inventions: [
    {
      id: 'mars',
      year: 2037,
      name: 'Les premiers humains sur Mars',
      question: 'Combien de temps dure environ le voyage de la Terre à Mars ?',
      options: ['Trois jours', 'Six à neuf mois', 'Cinq ans'],
      answer: 1,
      text:
        "Après des mois de voyage, un équipage international pose le pied sur la planète rouge. " +
        "Un message envoyé à la Terre met jusqu'à vingt minutes pour arriver : l'humanité devient multiplanétaire.",
    },
    {
      id: 'helium-3',
      year: 2039,
      name: "L'extraction d'hélium-3 sur la Lune",
      question: "Pourquoi va-t-on chercher l'hélium-3 sur la Lune plutôt que sur Terre ?",
      options: [
        'Il est presque absent sur Terre, alors que le vent solaire en a déposé dans le sol lunaire',
        'Il est plus léger sur la Lune',
        'Il est interdit sur Terre',
      ],
      answer: 0,
      text:
        "Depuis la base lunaire de l'étage précédent, des robots chauffent le sol de la Lune pour en libérer l'hélium-3, " +
        "accumulé par le vent solaire pendant des milliards d'années. Quelques tonnes suffisent à alimenter des réacteurs pendant des années.",
    },
    {
      id: 'commercial-fusion',
      year: 2040,
      name: 'La fusion commerciale',
      question: "Quel est l'un des grands avantages de la fusion par rapport aux centrales à charbon ?",
      options: ['Elle ne rejette pas de CO₂', "Elle fonctionne sans aucun combustible", "Elle ne produit pas d'électricité"],
      answer: 0,
      text:
        "Les centrales à fusion se multiplient et fournissent une électricité propre, abondante et disponible jour et nuit. " +
        "Le charbon et le gaz ferment les uns après les autres : l'énergie cesse d'être une ressource rare.",
    },
    {
      id: 'lab-grown-organs',
      year: 2043,
      name: 'Les organes cultivés en laboratoire',
      question: 'À partir de quoi peut-on cultiver un organe sur mesure ?',
      options: ['Des cellules du patient lui-même', 'Du plastique recyclé', 'Des cellules de plantes'],
      answer: 0,
      text:
        'Cultivés à partir des propres cellules du patient, reins, foies et cœurs ne sont plus rejetés par le corps. ' +
        "Les listes d'attente pour les greffes disparaissent.",
    },
    {
      id: 'helium-3-fusion',
      year: 2046,
      name: 'La fusion à l’hélium-3',
      question: "Quel est l'avantage de la fusion deutérium/hélium-3 ?",
      options: [
        'Elle ne produit presque pas de neutrons, donc presque pas de déchets radioactifs',
        'Elle fonctionne à température ambiante',
        "Elle n'a besoin d'aucun réacteur",
      ],
      answer: 0,
      text:
        "Alimenté par l'hélium-3 venu de la Lune, le premier réacteur deutérium/hélium-3 s'allume. " +
        'Une énergie presque sans déchets, née de quarante ans de découvertes : de l’écran tactile de 2007 jusqu’aux étoiles.',
    },
  ],
}

/** Étages construits, dans l'ordre. */
export const FLOORS: Floor[] = [FLOOR_1, FLOOR_2, FLOOR_3, FLOOR_4]

/** Étage correspondant à une année, ou null s'il n'est pas encore construit. */
export function getFloor(year: number): Floor | null {
  return FLOORS.find((f) => year >= f.from && year <= f.to) ?? null
}
