/*
 * Données détaillées des deux produits du défi « Description Produit Caméléon ».
 *
 * Source : fichiers `chaussettes.json` et `velo.json` fournis par Decathlon
 * (github.com/Weamix/nuit_info_2026_decathlon_smart_description), instantané du
 * 16/11/2026. On n'en garde que les champs utiles à l'interface (les JSON
 * complets pèsent ~370 Ko, surtout des identifiants de catégories).
 */

/** Date de l'instantané (champ `freshness.loaderUpdateDate`). */
export const SNAPSHOT_DATE = '16/11/2026'

export type CareSymbol = { id: string; label: string }

/* ---------------------------------------------------------------------
   Chaussettes Artengo RS 100 — `chaussettes.json`
   --------------------------------------------------------------------- */

export type SockColor = {
  id: string
  label: string
  hex: string
  /** Prix du lot de 3 paires (champ `skus[].price`). */
  price: number
  /** Prix initial barré (`informativePrices` INITIAL). */
  initialPrice: number
  /** Nombre de magasins ayant la taille en stock, par taille. */
  stores: Record<SockSize, number>
  online: boolean
}

export type SockSize = '35/38' | '39/42' | '43/46'

export const SOCKS = {
  pairsPerLot: 3,
  sizes: ['35/38', '39/42', '43/46'] as SockSize[],
  /** Modèles vendus en ligne (le modèle 962376 « noir » est en fin de série, sans stock). */
  colors: [
    {
      id: '8795952',
      label: 'Blanc',
      hex: '#ffffff',
      price: 3.99,
      initialPrice: 5,
      stores: { '35/38': 264, '39/42': 264, '43/46': 266 },
      online: true,
    },
    {
      id: '8795951',
      label: 'Noir fumé',
      hex: '#2b2b2b',
      price: 3.99,
      initialPrice: 4,
      stores: { '35/38': 8, '39/42': 6, '43/46': 10 },
      online: true,
    },
    {
      id: '8488911',
      label: 'Blanc (ancien modèle)',
      hex: '#f3f1ea',
      price: 3.79,
      initialPrice: 5,
      stores: { '35/38': 3, '39/42': 5, '43/46': 1 },
      online: true,
    },
  ] as SockColor[],
  composition: '79 % coton, 18 % polyester, 2 % polyamide, 1 % élasthanne',
  weightKg: 0.112,
  /** `structurationValues` */
  level: 'Débutant · tous niveaux',
  intensity: 'faible' as const,
  thickness: 'fine',
  height: 'mi-mollet (tige haute)',
  reinforcements: ['Talon renforcé', 'Pointe renforcée', 'Bouclette sous le talon, les orteils et la plante'],
  /** `productBenefits` */
  benefits: [
    { label: 'Résistance au frottement', value: 'Talon et pointe renforcés pour plus de résistance.' },
    { label: 'Limitation des irritations', value: 'Renforts bouclette sur les zones de frottement. Confort du coton.' },
    { label: 'Maintien', value: 'Chaussette formée pour épouser le pied, élasthanne pour l’élasticité.' },
  ],
  /** `sports` (extrait) */
  sports: ['Tennis', 'Padel', 'Badminton', 'Squash'] as const,
  /** `careSymbols` + `careInstructions` */
  care: [
    { id: 'wash40', label: 'Lavage 40 °C maximum, programme délicat' },
    { id: 'dryer', label: 'Sèche-linge possible à basse température (60 °C max)' },
    { id: 'no-iron', label: 'Ne pas repasser' },
    { id: 'no-bleach', label: 'Pas d’eau de Javel' },
    { id: 'no-dry-clean', label: 'Pas de nettoyage à sec' },
  ] as CareSymbol[],
  firstWash: 'Laver avant la première utilisation.',
  /** `labTests` (résumé) */
  labTests:
    'Tests en laboratoire (abrasion, vieillissement accéléré, lavages répétés, UV, toxicologie) puis tests terrain en conditions de jeu.',
  /** `climateImpactKgCO2e.total`, pour le lot. */
  climateKgCO2e: 1.45,
  url: 'https://www.decathlon.fr/p/chaussettes-de-sport-hautes-rs-100-noir-lot-de-3/300219/c1m962376',
}

/* ---------------------------------------------------------------------
   Vélo gravel Van Rysel GRVL AF — `velo.json`
   --------------------------------------------------------------------- */

export type BikeSize = 'XS' | 'S' | 'M' | 'L' | 'XL'

export type BikeSizeRow = {
  size: BikeSize
  /** Taille du cycliste, en cm (« CHOISIR LA TAILLE DE MON VELO »). */
  minHeight: number
  maxHeight: number
  handlebarMm: number
  stemMm: number
  crankMm: number
  seatpostMm: number
  weightKg: number
  /** Magasins ayant la taille en stock (`skus[].availableInStores`). */
  stores: number
}

export const GRAVEL = {
  price: 1149.99,
  initialPrice: 1500,
  level: 'Confirmé',
  maxLoadKg: 110,
  sizes: [
    { size: 'XS', minHeight: 154, maxHeight: 165, handlebarMm: 400, stemMm: 60, crankMm: 165, seatpostMm: 300, weightKg: 10.5, stores: 2 },
    { size: 'S', minHeight: 165, maxHeight: 173, handlebarMm: 420, stemMm: 70, crankMm: 165, seatpostMm: 300, weightKg: 10.7, stores: 1 },
    { size: 'M', minHeight: 173, maxHeight: 180, handlebarMm: 440, stemMm: 80, crankMm: 172.5, seatpostMm: 350, weightKg: 10.88, stores: 6 },
    { size: 'L', minHeight: 180, maxHeight: 188, handlebarMm: 440, stemMm: 90, crankMm: 172.5, seatpostMm: 350, weightKg: 10.95, stores: 18 },
    { size: 'XL', minHeight: 188, maxHeight: 200, handlebarMm: 460, stemMm: 100, crankMm: 175, seatpostMm: 350, weightKg: 10.98, stores: 6 },
  ] as BikeSizeRow[],
  /** `functionalities`, regroupées par organe. */
  components: [
    {
      group: 'Transmission',
      items: [
        'SRAM Apex 1×12 mécanique',
        'Plateau unique 40 dents',
        'Cassette SRAM Apex XPLR 11–44',
        'Dérailleur SRAM Apex 12 XPLR D1',
        'Boîtier BSA 68 mm SRAM DUB',
      ],
    },
    {
      group: 'Freinage',
      items: [
        'Freins à disque hydrauliques SRAM Apex D1 (flat mount)',
        'Disques SRAM Paceline 160 mm avant et arrière',
        'Plaquettes organiques',
      ],
    },
    {
      group: 'Roues et pneus',
      items: [
        'Jantes aluminium 6069, largeur interne 27 mm, 28 rayons',
        'Axes traversants 12×100 / 12×142 mm',
        'Pneus Hutchinson Touareg 700×45, 590 g',
        'Tubeless ready (kit non fourni), pneus de 35 à 50 mm',
      ],
    },
    {
      group: 'Cadre et fourche',
      items: [
        'Cadre aluminium 6061 double épaisseur, 1 870 g en M',
        'Fourche carbone, pivot aluminium, 3 inserts latéraux',
        'Compatible garde-boue et porte-bagage',
      ],
    },
    {
      group: 'Poste de pilotage',
      items: [
        'Cintre aluminium 31,8 mm, flare 16°, reach 70 mm, drop 130 mm',
        'Potence aluminium ±7°',
        'Selle Decathlon Confort 30°, tige de selle 27,2 mm qui filtre les vibrations',
      ],
    },
  ],
  /** Pression des pneus montés avec chambre à air. */
  pressure: { minBar: 2.5, maxBar: 3.5 },
  inTheBox: [
    'Pédales plates',
    'Éclairage avant et arrière',
    'Sonnette',
    'Clé dynamométrique',
    'Graisse pour tige de selle',
  ],
  guarantee: 'À vie sur le cadre, 5 ans sur la fourche carbone, 2 ans sur la peinture et les composants.',
  care:
    'Pas de jet haute pression. Nettoyer après chaque sortie boueuse, sécher au chiffon, lubrifier la transmission. Vérifier pression et freins avant de partir.',
  storage: 'Endroit sec et tempéré ; rincer systématiquement après un usage en milieu salin.',
  labTests: 'Norme ISO 4210 (rigidité latérale, absorption de la fourche, géométrie) et longues sorties terrain.',
  manualUrl:
    'https://cdn.decathlon-share.com/product-user-guide/620278fb514df/world-usg-multilingual-bike-manual.pdf',
  sparePartsUrl: 'https://www.decathlon.fr/p-a/velo-gravel-sram-apex-1x12v-grvl-af-beige/_/N-0?mc=8766974',
  /** Références d'accessoires citées dans la fiche (`functionalities`). */
  refs: {
    tubelessValves: '8551979',
    sealant: '8363393',
    frameStickers: '8486947',
  },
  url: 'https://www.decathlon.fr/p/velo-gravel-sram-apex-1x12v-grvl-af-beige/342976/c296m8766974',
}

/** Taille conseillée pour une taille de cycliste donnée (cm). */
export function recommendBikeSize(heightCm: number): {
  row: BikeSizeRow | null
  /** Taille voisine quand on est à la limite entre deux tailles (± 2 cm). */
  between?: BikeSizeRow
} {
  const rows = GRAVEL.sizes
  const row = rows.find((r) => heightCm >= r.minHeight && heightCm < r.maxHeight)
    ?? (heightCm === rows[rows.length - 1].maxHeight ? rows[rows.length - 1] : null)
  if (!row) return { row: null }
  const i = rows.indexOf(row)
  // Juste au-dessus d'une limite : la consigne Decathlon est de prendre la plus petite.
  if (i > 0 && heightCm - row.minHeight < 2) return { row: rows[i - 1], between: row }
  return { row }
}

/** Formate un prix en euros à la française. */
export function euros(value: number): string {
  return value.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
}
