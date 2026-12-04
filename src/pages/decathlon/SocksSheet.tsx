import { useId, useState } from 'react'
import { SOCKS, euros, type SockSize } from '../../data/decathlonSmart'

/*
 * Fiche « chaussettes » : un achat rapide et quotidien. L'interface va droit au
 * but (pointure → lot, couleur, nombre de lots) et reste ludique : on choisit
 * son sport et son rythme de jeu, la fiche en déduit le nombre de lots utile et
 * place ce rythme sur la jauge de résistance du produit.
 */

type Sport = (typeof SOCKS.sports)[number]
type Rhythm = 'low' | 'mid' | 'high'

const RHYTHMS: { id: Rhythm; label: string; sessions: number }[] = [
  { id: 'low', label: '1 fois par semaine', sessions: 1 },
  { id: 'mid', label: '2 à 3 fois', sessions: 3 },
  { id: 'high', label: '4 fois et plus', sessions: 5 },
]

const SHOE_SIZES = Array.from({ length: 12 }, (_, i) => 35 + i)

function lotFor(shoe: number): SockSize {
  return shoe <= 38 ? '35/38' : shoe <= 42 ? '39/42' : '43/46'
}

/** Une paire par séance, une lessive par semaine : de quoi tenir jusqu'au lavage. */
function suggestedLots(rhythm: Rhythm): number {
  const sessions = RHYTHMS.find((r) => r.id === rhythm)!.sessions
  return Math.max(1, Math.ceil(sessions / SOCKS.pairsPerLot))
}

/** Accessoires proposés selon le sport et le rythme choisis. */
function accessoriesFor(sport: Sport, rhythm: Rhythm): { name: string; reason: string }[] {
  const bySport: Record<Sport, { name: string; reason: string }> = {
    Tennis: { name: 'Poignets éponge', reason: 'Sur le court, la transpiration descend vers la raquette : le poignet l’arrête avant le grip.' },
    Padel: { name: 'Chaussures à semelle chevrons', reason: 'Le padel se joue sur gazon synthétique sablé : la semelle accroche, la chaussette renforcée protège le talon.' },
    Badminton: { name: 'Chaussures indoor à semelle gomme', reason: 'Les fentes répétées sollicitent la pointe : une bonne semelle limite le glissement du pied dans la chaussure.' },
    Squash: { name: 'Lunettes de protection', reason: 'En squash, la balle rebondit vite et près du visage : c’est l’accessoire conseillé en priorité.' },
  }
  const list = [bySport[sport]]
  if (rhythm !== 'low') {
    list.push({
      name: 'Filet de lavage',
      reason: 'À plusieurs séances par semaine, les lavages s’enchaînent : le filet garde les paires ensemble et ménage la bouclette.',
    })
  }
  return list
}

export default function SocksSheet() {
  const uid = useId()
  const [shoe, setShoe] = useState<number | null>(null)
  const [colorId, setColorId] = useState(SOCKS.colors[0].id)
  const [sport, setSport] = useState<Sport>('Tennis')
  const [rhythm, setRhythm] = useState<Rhythm>('mid')
  const [lots, setLots] = useState(1)

  const color = SOCKS.colors.find((c) => c.id === colorId)!
  const size = shoe ? lotFor(shoe) : null
  const stores = size ? color.stores[size] : null
  const total = color.price * lots
  const pairs = lots * SOCKS.pairsPerLot
  const suggestion = suggestedLots(rhythm)
  const rhythmIndex = RHYTHMS.findIndex((r) => r.id === rhythm)

  return (
    <div className="smart smart--socks">
      {/* 1. Pointure → taille du lot */}
      <fieldset className="smart__block">
        <legend className="smart__title">1. Ma pointure</legend>
        <div className="smart__chips smart__chips--sizes">
          {SHOE_SIZES.map((s) => (
            <button
              key={s}
              type="button"
              className="smart__chip"
              aria-pressed={shoe === s}
              onClick={() => setShoe(s)}
            >
              {s}
            </button>
          ))}
        </div>
        <p className="smart__result" role="status">
          {size
            ? `Pointure ${shoe} : prenez le lot ${size}.`
            : 'Touchez votre pointure, on choisit la taille du lot pour vous.'}
        </p>
      </fieldset>

      {/* 2. Couleur */}
      <fieldset className="smart__block">
        <legend className="smart__title">2. Couleur</legend>
        <div className="smart__chips">
          {SOCKS.colors.map((c) => (
            <button
              key={c.id}
              type="button"
              className="smart__chip smart__chip--color"
              aria-pressed={colorId === c.id}
              onClick={() => setColorId(c.id)}
            >
              <span className="smart__swatch" style={{ background: c.hex }} aria-hidden="true" />
              {c.label} · {euros(c.price)}
            </button>
          ))}
        </div>
        {size && stores !== null && (
          <p className="smart__note">
            {stores > 0
              ? `${size} en ${color.label.toLowerCase()} : en stock dans ${stores} magasin${stores > 1 ? 's' : ''} et en ligne.`
              : `${size} en ${color.label.toLowerCase()} : disponible en ligne uniquement.`}
          </p>
        )}
      </fieldset>

      {/* 3. Mise en situation : sport et rythme */}
      <fieldset className="smart__block">
        <legend className="smart__title">3. Mon jeu</legend>
        <div className="smart__chips" role="group" aria-label="Mon sport">
          {SOCKS.sports.map((s) => (
            <button key={s} type="button" className="smart__chip" aria-pressed={sport === s} onClick={() => setSport(s)}>
              {s}
            </button>
          ))}
        </div>
        <div className="smart__chips" role="group" aria-label="Je joue">
          {RHYTHMS.map((r) => (
            <button key={r.id} type="button" className="smart__chip" aria-pressed={rhythm === r.id} onClick={() => setRhythm(r.id)}>
              {r.label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* 4. Nombre de lots */}
      <div className="smart__block">
        <p className="smart__title" id={`${uid}-lots`}>4. Nombre de lots</p>
        <div className="smart__stepper" role="group" aria-labelledby={`${uid}-lots`}>
          <button type="button" onClick={() => setLots((n) => Math.max(1, n - 1))} disabled={lots <= 1} aria-label="Un lot de moins">
            −
          </button>
          <output aria-live="polite">
            {lots} lot{lots > 1 ? 's' : ''} · {pairs} paires
          </output>
          <button type="button" onClick={() => setLots((n) => Math.min(10, n + 1))} disabled={lots >= 10} aria-label="Un lot de plus">
            +
          </button>
        </div>
        <p className="smart__note">
          Total {euros(total)} · soit {euros(total / pairs)} la paire
          {color.initialPrice > color.price && <> (au lieu de {euros(color.initialPrice * lots)})</>}
        </p>
        {suggestion !== lots && (
          <button type="button" className="smart__suggest" onClick={() => setLots(suggestion)}>
            Conseil : {suggestion} lot{suggestion > 1 ? 's' : ''} pour {RHYTHMS[rhythmIndex].label.toLowerCase()} → appliquer
          </button>
        )}
      </div>

      {/* Jauge de résistance : intensité prévue par Decathlon vs rythme choisi */}
      <div className="smart__block">
        <p className="smart__title">Jauge de résistance</p>
        <div
          className="smart__gauge"
          role="img"
          aria-label={`Conçue pour une intensité faible. Votre rythme : ${RHYTHMS[rhythmIndex].label}.`}
        >
          {['Faible', 'Moyenne', 'Élevée'].map((level, i) => (
            <span key={level} className={`smart__gauge-cell${i === 0 ? ' smart__gauge-cell--rated' : ''}`}>
              {level}
              {i === rhythmIndex && <span className="smart__gauge-you">vous</span>}
            </span>
          ))}
        </div>
        <ul className="smart__checks">
          {SOCKS.reinforcements.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="smart__note">
          {rhythm === 'low'
            ? 'Votre rythme correspond à l’usage prévu : ces chaussettes vous suivront longtemps.'
            : 'Au-delà d’une séance par semaine, faites tourner plusieurs paires : chacune s’use moins vite et les renforts tiennent plus longtemps.'}
        </p>
      </div>

      {/* Entretien (careSymbols) */}
      <details className="smart__block smart__details">
        <summary className="smart__title">Entretien et composition</summary>
        <ul className="smart__care">
          {SOCKS.care.map((c) => (
            <li key={c.id}>
              <span className={`smart__care-icon smart__care-icon--${c.id}`} aria-hidden="true" />
              {c.label}
            </li>
          ))}
        </ul>
        <p className="smart__note">{SOCKS.firstWash} {SOCKS.composition}.</p>
      </details>

      <Accessories items={accessoriesFor(sport, rhythm)} />

      <section className="smart__block smart__second-life" aria-label="Seconde vie">
        <p className="smart__title">Seconde vie</p>
        <ul>
          <li>
            <strong>Durer d’abord.</strong> {SOCKS.labTests}
          </li>
          <li>
            <strong>En fin de vie,</strong> une chaussette trouée ne se répare pas facilement : déposez-la dans un point de
            collecte textile, elle sera triée pour être réemployée ou recyclée en fibres.
          </li>
          <li>
            <strong>Impact :</strong> environ {(SOCKS.climateKgCO2e * lots).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} kg
            équivalent CO₂ pour {lots > 1 ? `vos ${lots} lots` : 'ce lot'} (chiffre Decathlon).
          </li>
        </ul>
      </section>
    </div>
  )
}

export function Accessories({ items }: { items: { name: string; reason: string }[] }) {
  return (
    <section className="smart__block decathlon__advice" aria-label="Accessoires conseillés">
      <p className="smart__title">À associer, d’après vos choix</p>
      <ul>
        {items.map((item) => (
          <li key={item.name}>
            <strong>{item.name}</strong> · {item.reason}
          </li>
        ))}
      </ul>
    </section>
  )
}
