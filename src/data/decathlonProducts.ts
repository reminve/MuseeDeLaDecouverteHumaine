export type DecathlonProduct = {
  id: 'socks' | 'gravel' | 'tent' | 'easybreath' | 'rcrf' | 'kipsta'
  brand: string
  name: string
  category: string
  milestone: string
  price: string
  image?: string
  imageAlt: string
  productUrl: string
  innovationUrl?: string
  rating?: string
  reviewCount?: string
  summary: string
  beginnerDescription: string
  expertDescription: string
  sizes?: string[]
  benefits: { label: string; value: string }[]
  specs: { label: string; value: string }[]
  accessory: { name: string; reason: string }
}

export const DECATHLON_PRODUCTS: DecathlonProduct[] = [
  {
    id: 'tent',
    brand: 'QUECHUA',
    name: 'Tente 2 Seconds Fresh & Black',
    category: 'Camping · 2 places',
    milestone: '2005 · la tente qui s’ouvre presque toute seule',
    price: 'Voir sur Decathlon',
    imageAlt: 'Illustration de la tente Quechua 2 Seconds',
    productUrl:
      'https://www.decathlon.fr/p/tente-de-camping-instantanee-2-places-2-seconds-fresh-and-black/346745/c227m8801560',
    innovationUrl: 'https://www.decathlon.com/blogs/inside-decathlon/innovation-at-decathlon',
    summary: 'Sortir la tente du sac, et laisser le camp prendre forme.',
    beginnerDescription:
      'La tente s’ouvre rapidement et le tissu Fresh & Black aide à garder l’intérieur plus sombre et plus frais.',
    expertDescription:
      'La version actuelle associe ouverture pop-up, double-toit imperméable et textile Fresh & Black. La gamme 2 Seconds a été lancée en 2005.',
    benefits: [
      { label: 'Montage', value: 'Le système 2 Seconds ouvre la tente dès qu’on la sort de sa housse.' },
      { label: 'Sommeil', value: 'Le textile Fresh & Black réfléchit une partie des rayons du soleil et bloque la lumière.' },
      { label: 'Ventilation', value: 'Des aérations favorisent le renouvellement de l’air.' },
    ],
    specs: [
      { label: 'Capacité', value: '2 personnes' },
      { label: 'Structure', value: 'Autoportante, avec chambre pré-assemblée' },
      { label: 'Imperméabilité', value: 'Testée sous une pluie de 200 L/m²/h pendant 3 heures' },
    ],
    accessory: {
      name: 'Un tapis de sol',
      reason: 'Une couche supplémentaire sous la tente aide à protéger le tapis de sol des frottements.',
    },
  },
  {
    id: 'easybreath',
    brand: 'SUBEA',
    name: 'Masque snorkeling Easybreath 900',
    category: 'Snorkeling · immersion',
    milestone: '2014 · respirer nez et bouche sous l’eau',
    price: '45 €',
    imageAlt: 'Illustration du masque intégral de snorkeling Easybreath',
    productUrl:
      'https://www.decathlon.fr/p/masque-snorkeling-immersion-easybreath-900/_/R-p-301599?mc=8901121',
    innovationUrl:
      'https://www.decathlon.fr/c/stories/le-masque-integral-qui-a-revolutionne-le-snorkeling_64a7814e-3de6-4122-bb4c-8b0e8d3da0b2',
    summary: 'Regarder les fonds marins sans l’embout classique du tuba.',
    beginnerDescription:
      'Le masque couvre tout le visage et permet de respirer naturellement par le nez et la bouche en observant la surface.',
    expertDescription:
      'Le flux d’air séparé limite la buée. Sur l’Easybreath 900, une zone souple au niveau du nez facilite la compensation jusqu’à 3 mètres.',
    sizes: ['S/M', 'M/L'],
    benefits: [
      { label: 'Vision', value: 'Champ panoramique à effet 180°.' },
      { label: 'Respiration', value: 'Respiration naturelle par le nez et la bouche en surface.' },
      { label: 'Évolution', value: 'Le nez souple du modèle 900 facilite la compensation des oreilles en faible immersion.' },
    ],
    specs: [
      { label: 'Tailles', value: 'S/M et M/L' },
      { label: 'Profondeur d’usage', value: 'Jusqu’à 3 mètres pour le modèle 900' },
      { label: 'Tuba', value: 'Système Dry Top qui limite l’entrée d’eau lors d’une immersion' },
    ],
    accessory: {
      name: 'Une pochette de transport',
      reason: 'Protéger la vitre du masque du sable et des rayures pendant le transport.',
    },
  },
  {
    id: 'socks',
    brand: 'ARTENGO',
    name: 'Chaussettes de sport hautes RS 100',
    category: 'Tennis · lot de 3 paires',
    milestone: 'L’essentiel du court · confort au quotidien',
    price: 'Dès 3 €',
    image:
      'https://contents.mediadecathlon.com/p1789916/k$72113458523d23bcc008f6c2f662d1d0/picture.jpg',
    imageAlt: 'Chaussettes de sport hautes Artengo RS 100',
    productUrl:
      'https://www.decathlon.fr/p/chaussettes-de-sport-hautes-rs-100-noir-lot-de-3/300219/c1m962376',
    rating: '4,76',
    reviewCount: '6 927',
    summary: 'Le petit essentiel qui évite de penser à ses pieds pendant le match.',
    beginnerDescription:
      'Une chaussette confortable pour découvrir le tennis. Le lot de trois permet d’avoir toujours une paire prête.',
    expertDescription:
      'Majorité coton, renforts bouclette sur les zones de frottement et talon-pointe renforcés pour les appuis répétés.',
    sizes: ['35/38', '39/42', '43/46'],
    benefits: [
      { label: 'Résistance', value: 'Talon et pointe renforcés.' },
      { label: 'Confort', value: 'Renforts bouclette sur les zones de frottement.' },
      { label: 'Maintien', value: 'La maille élastique épouse le pied.' },
    ],
    specs: [
      { label: 'Composition', value: '79 % coton, 18 % polyester, 2 % polyamide, 1 % élasthanne' },
      { label: 'Dans le lot', value: '3 paires' },
      { label: 'Entretien', value: 'Lavage en machine à 40 °C' },
    ],
    accessory: {
      name: 'La paire de rechange',
      reason: 'Une paire pour jouer, une pour le sac, une pour la prochaine fois.',
    },
  },
  {
    id: 'gravel',
    brand: 'VAN RYSEL',
    name: 'Vélo gravel SRAM Apex 1×12 GRVL AF',
    category: 'Gravel · cadre aluminium',
    milestone: 'Sortir du bitume · gravel accessible',
    price: '1 149,99 €',
    image:
      'https://contents.mediadecathlon.com/p2833332/k$59cd136a58efffe050be170c2b7f0cf5/picture.jpg',
    imageAlt: 'Vélo gravel Van Rysel GRVL AF beige',
    productUrl:
      'https://www.decathlon.fr/p/velo-gravel-sram-apex-1x12v-grvl-af-beige/342976/c296m8766974',
    rating: '4,46',
    reviewCount: '137',
    summary: 'Un vélo pour quitter le bitume et choisir sa propre route.',
    beginnerDescription:
      'Un gravel, c’est un vélo aussi à l’aise sur l’asphalte que sur les chemins. Sa position confortable invite à partir explorer.',
    expertDescription:
      'Transmission mécanique SRAM Apex 1×12, cassette 11–44, freins hydrauliques de 160 mm et pneus Hutchinson Touareg 700×45C.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    benefits: [
      { label: 'Transmission', value: 'SRAM Apex 12 vitesses · plateau 40 dents · cassette 11–44' },
      { label: 'Freinage', value: 'Disques hydrauliques SRAM Apex D1 · 160 mm avant et arrière' },
      { label: 'Terrain', value: 'Pneus Hutchinson Touareg 700×45C, Tubeless Ready' },
      { label: 'Poids', value: '10,88 kg en taille M · fourche carbone' },
    ],
    specs: [
      { label: 'Cadre', value: 'Aluminium' },
      { label: 'Fourche', value: 'Carbone' },
      { label: 'Charge maximale', value: '110 kg (utilisateur + chargement)' },
    ],
    accessory: {
      name: 'Kit de réparation',
      reason: 'Chambre à air compatible, démonte-pneus et mini-pompe : le trio qui aide à reprendre la route.',
    },
  },
  {
    id: 'rcrf',
    brand: 'VAN RYSEL',
    name: 'Vélo de route RCR-F Pro',
    category: 'Route · carbone haut module',
    milestone: '2025 · aérodynamique développée en soufflerie',
    price: '6 199,99 €',
    imageAlt: 'Illustration du vélo de course Van Rysel RCR-F Pro',
    productUrl:
      'https://www.decathlon.fr/p/velo-de-route-shimano-ultegra-di2-2x12v-capteur-de-puissance-rcr-f-pro-gris/381597/c180m9002372',
    summary: 'Une machine de course pensée pour fendre l’air.',
    beginnerDescription:
      'Le RCR-F est un vélo de compétition conçu pour aller vite sur des parcours roulants à vallonnés.',
    expertDescription:
      'Cadre travaillé en soufflerie avec Swiss Side : le RCR-F économise 13 watts face au RCR à 45 km/h, selon Decathlon.',
    sizes: ['XXS', 'XS', 'S', 'M', 'L', 'XL'],
    benefits: [
      { label: 'Aérodynamisme', value: 'Cadre optimisé avec l’expertise Swiss Side.' },
      { label: 'Performance', value: '13 watts économisés par rapport au RCR à 45 km/h, selon Decathlon.' },
      { label: 'Matériaux', value: 'Cadre et fourche en carbone Super Haut Module.' },
    ],
    specs: [
      { label: 'Transmission', value: 'Shimano Ultegra Di2 2×12 vitesses' },
      { label: 'Cadre', value: 'Carbone Super Haut Module' },
      { label: 'Usage', value: 'Compétition · parcours roulants à vallonnés' },
    ],
    accessory: {
      name: 'Étude posturale',
      reason: 'Un réglage adapté aide à trouver une position efficace et confortable sur un vélo de course.',
    },
  },
  {
    id: 'kipsta',
    brand: 'KIPSTA',
    name: 'Ballon officiel UEFA Europa League 26/27',
    category: 'Football · taille 5',
    milestone: '2026 · du laboratoire au terrain européen',
    price: '79,99 €',
    imageAlt: 'Illustration du ballon officiel KIPSTA UEFA Europa League',
    productUrl:
      'https://www.decathlon.fr/p/ballon-officiel-de-l-uefa-europa-league-26-27-taille-5-vendu-avec-boite/373105/c227c382c379m8968360',
    summary: 'Le ballon des grands matchs, pensé pour rester prévisible dans le jeu.',
    beginnerDescription:
      'Ce ballon est utilisé en compétition professionnelle. Sa trajectoire stable et son rebond régulier aident à mieux anticiper le jeu.',
    expertDescription:
      'Ballon thermocollé sans coutures, 12 panneaux, homologué FIFA Quality Pro pour l’UEFA Europa League.',
    sizes: ['Taille 5'],
    benefits: [
      { label: 'Trajectoire', value: 'Conception pensée pour une trajectoire stable et prévisible.' },
      { label: 'Construction', value: '12 panneaux et assemblage thermocollé.' },
      { label: 'Validation', value: 'Homologation FIFA Quality Pro.' },
    ],
    specs: [
      { label: 'Taille', value: '5 · 68 à 70 cm de circonférence' },
      { label: 'Surface', value: 'Herbe et gazon synthétique' },
      { label: 'Compétition', value: 'UEFA Europa League 2026/27' },
    ],
    accessory: {
      name: 'Une pompe à ballon',
      reason: 'Contrôler la pression avant le match permet de retrouver le rebond prévu.',
    },
  },
]
