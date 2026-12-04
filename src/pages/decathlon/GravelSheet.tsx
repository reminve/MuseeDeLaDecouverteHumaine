import { useId, useState } from 'react'
import { GRAVEL, SNAPSHOT_DATE, recommendBikeSize, type BikeSize } from '../../data/decathlonSmart'
import { Accessories } from './SocksSheet'

/*
 * Fiche « gravel » : un achat réfléchi à plus de 1 000 €. L'interface rassure
 * et reste technique : taille calculée à partir de la taille du cycliste avec
 * la géométrie de chaque taille, charge maximale vérifiée, pression conseillée
 * selon la sortie prévue, composants regroupés par organe et passage en atelier.
 */

type Ride = 'road' | 'rough' | 'bikepacking'

const RIDES: { id: Ride; label: string; luggageKg: number }[] = [
  { id: 'road', label: 'Route et chemins blancs', luggageKg: 2 },
  { id: 'rough', label: 'Chemins cassants', luggageKg: 2 },
  { id: 'bikepacking', label: 'Bikepacking (plusieurs jours)', luggageKg: 12 },
]

/**
 * Repère de pression dans la plage donnée par Decathlon (2,5 à 3,5 bar en
 * chambre à air) : plus de charge → plus de pression, terrain cassant → moins.
 */
function pressureFor(totalKg: number, ride: Ride): number {
  const { minBar, maxBar } = GRAVEL.pressure
  const byLoad = minBar + ((Math.min(110, Math.max(60, totalKg)) - 60) / 50) * (maxBar - minBar)
  const byRide = ride === 'rough' ? -0.3 : ride === 'road' ? 0.2 : 0
  return Math.round(Math.min(maxBar, Math.max(minBar, byLoad + byRide)) * 10) / 10
}

function accessoriesFor(ride: Ride): { name: string; reason: string }[] {
  const list = {
    road: [
      { name: 'Pédales automatiques', reason: 'Conseillées par Decathlon pour exploiter pleinement le vélo (des pédales plates sont livrées).' },
      { name: 'Garde-boue', reason: 'Le cadre et la fourche ont les fixations prévues : utile pour rouler toute l’année.' },
    ],
    rough: [
      { name: `Valves tubeless (réf. ${GRAVEL.refs.tubelessValves}) et liquide préventif (réf. ${GRAVEL.refs.sealant})`, reason: 'Les roues sont tubeless ready : sans chambre, on roule moins gonflé et on crève moins sur les silex.' },
      { name: 'Kit de réparation', reason: 'Chambre de secours, démonte-pneus et mini-pompe : loin du bitume, c’est l’assurance de rentrer.' },
    ],
    bikepacking: [
      { name: 'Sacoches de fourche et de cadre', reason: 'La fourche carbone a trois inserts latéraux pour fixer sacoches ou porte-bidons.' },
      { name: `Stickers de protection (réf. ${GRAVEL.refs.frameStickers})`, reason: 'Ils évitent que les sangles de sacoches marquent le cadre.' },
    ],
  }
  return list[ride]
}

/** Créneaux d'atelier de démonstration : les 3 prochains jours ouvrés, 2 horaires. */
function demoSlots(): { id: string; label: string }[] {
  const slots: { id: string; label: string }[] = []
  const day = new Date()
  while (slots.length < 6) {
    day.setDate(day.getDate() + 1)
    if (day.getDay() === 0) continue
    const date = day.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
    for (const hour of ['10 h', '16 h']) slots.push({ id: `${day.toDateString()}-${hour}`, label: `${date}, ${hour}` })
  }
  return slots
}

export default function GravelSheet() {
  const uid = useId()
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [ride, setRide] = useState<Ride>('road')
  const [chosen, setChosen] = useState<BikeSize | null>(null)
  const [slots] = useState(demoSlots)
  const [slot, setSlot] = useState('')
  const [booked, setBooked] = useState(false)

  const heightCm = Number(height)
  const rec = height ? recommendBikeSize(heightCm) : null
  const size = chosen ?? rec?.row?.size ?? null
  const row = GRAVEL.sizes.find((r) => r.size === size) ?? null

  const riderKg = Number(weight)
  const luggageKg = RIDES.find((r) => r.id === ride)!.luggageKg
  const totalKg = weight ? riderKg + luggageKg : null
  const overLoad = totalKg !== null && totalKg > GRAVEL.maxLoadKg

  return (
    <div className="smart smart--gravel">
      {/* 1. Taille calculée */}
      <section className="smart__block" aria-labelledby={`${uid}-size`}>
        <h3 className="smart__title" id={`${uid}-size`}>1. Trouver ma taille</h3>
        <div className="smart__fields">
          <label>
            Ma taille (cm)
            <input
              type="number"
              inputMode="numeric"
              min={140}
              max={210}
              value={height}
              onChange={(event) => {
                setHeight(event.target.value)
                setChosen(null)
              }}
            />
          </label>
        </div>
        <p className="smart__result" role="status">
          {!rec
            ? 'Indiquez votre taille pour obtenir la taille de cadre.'
            : rec.row
              ? `Taille conseillée : ${rec.row.size} (${rec.row.minHeight}–${rec.row.maxHeight} cm).` +
                (rec.between
                  ? ` Vous êtes à la limite du ${rec.between.size} : Decathlon conseille alors la plus petite, plus confortable et plus maniable sur les chemins.`
                  : '')
              : 'Hors de la plage du guide (154 à 200 cm) : un essai en atelier s’impose.'}
        </p>

        <div className="smart__table-wrap">
          <table className="smart__table">
            <caption>Géométrie et équipement par taille</caption>
            <thead>
              <tr>
                <th scope="col">Taille</th>
                <th scope="col">Cycliste</th>
                <th scope="col">Cintre</th>
                <th scope="col">Potence</th>
                <th scope="col">Manivelles</th>
                <th scope="col">Poids</th>
              </tr>
            </thead>
            <tbody>
              {GRAVEL.sizes.map((r) => (
                <tr key={r.size} className={r.size === size ? 'smart__row--active' : undefined}>
                  <th scope="row">
                    <button
                      type="button"
                      className="smart__row-pick"
                      aria-pressed={r.size === size}
                      onClick={() => setChosen(r.size)}
                    >
                      {r.size}
                    </button>
                  </th>
                  <td>{r.minHeight}–{r.maxHeight} cm</td>
                  <td>{r.handlebarMm} mm</td>
                  <td>{r.stemMm} mm</td>
                  <td>{r.crankMm.toLocaleString('fr-FR')} mm</td>
                  <td>{r.weightKg.toLocaleString('fr-FR')} kg</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Mise en situation : sortie prévue et charge */}
      <section className="smart__block" aria-labelledby={`${uid}-ride`}>
        <h3 className="smart__title" id={`${uid}-ride`}>2. Ma sortie type</h3>
        <div className="smart__chips" role="group" aria-label="Type de sortie">
          {RIDES.map((r) => (
            <button key={r.id} type="button" className="smart__chip" aria-pressed={ride === r.id} onClick={() => setRide(r.id)}>
              {r.label}
            </button>
          ))}
        </div>
        <div className="smart__fields">
          <label>
            Mon poids (kg)
            <input
              type="number"
              inputMode="numeric"
              min={30}
              max={150}
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
            />
          </label>
        </div>
        {totalKg !== null && (
          <>
            <div
              className={`smart__load${overLoad ? ' smart__load--over' : ''}`}
              role="img"
              aria-label={`Charge totale ${totalKg} kg sur ${GRAVEL.maxLoadKg} kg autorisés`}
            >
              <span style={{ width: `${Math.min(100, (totalKg / GRAVEL.maxLoadKg) * 100)}%` }} />
            </div>
            <p className="smart__result" role="status">
              {overLoad
                ? `${totalKg} kg avec ${luggageKg} kg de bagages : c’est au-delà des ${GRAVEL.maxLoadKg} kg autorisés (cycliste + chargement). Allégez le chargement.`
                : `${totalKg} kg avec environ ${luggageKg} kg d’équipement : dans la limite de ${GRAVEL.maxLoadKg} kg. Pression repère : ${pressureFor(totalKg, ride).toLocaleString('fr-FR')} bar (plage ${GRAVEL.pressure.minBar.toLocaleString('fr-FR')}–${GRAVEL.pressure.maxBar.toLocaleString('fr-FR')} bar).`}
            </p>
          </>
        )}
      </section>

      {/* 3. Composants regroupés */}
      <section className="smart__block" aria-labelledby={`${uid}-parts`}>
        <h3 className="smart__title" id={`${uid}-parts`}>3. Composants</h3>
        {GRAVEL.components.map((c) => (
          <details key={c.group} className="smart__details">
            <summary>{c.group}</summary>
            <ul>
              {c.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </details>
        ))}
        <details className="smart__details">
          <summary>Dans la boîte</summary>
          <ul>
            {GRAVEL.inTheBox.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      </section>

      {/* 4. Atelier : stock réel par taille, créneaux de démonstration */}
      <section className="smart__block" aria-labelledby={`${uid}-shop`}>
        <h3 className="smart__title" id={`${uid}-shop`}>4. Essai et réglage en atelier</h3>
        <p className="smart__note">
          {row
            ? `Taille ${row.size} en stock dans ${row.stores} magasin${row.stores > 1 ? 's' : ''} (données Decathlon du ${SNAPSHOT_DATE}), livraison sous 48 h sinon.`
            : 'Choisissez une taille pour voir sa disponibilité en magasin.'}
        </p>
        <label className="smart__fields">
          Créneau d’essai
          <select
            value={slot}
            onChange={(event) => {
              setSlot(event.target.value)
              setBooked(false)
            }}
          >
            <option value="">Choisir un créneau</option>
            {slots.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="smart__suggest" disabled={!slot} onClick={() => setBooked(true)}>
          Réserver l’essai{row ? ` en taille ${row.size}` : ''}
        </button>
        <p className="smart__note" role="status">
          {booked
            ? 'Démonstration : le créneau est noté ici mais rien n’est envoyé à Decathlon. Pour une vraie réservation, passez par le service atelier.'
            : 'Créneaux fictifs pour la démonstration (pas d’API de réservation publique).'}
        </p>
        <a className="decathlon__workshop-link" href="https://www.decathlon.fr/services/atelier" target="_blank" rel="noreferrer">
          Service atelier Decathlon ↗
        </a>
      </section>

      <Accessories items={accessoriesFor(ride)} />

      <section className="smart__block smart__second-life" aria-label="Seconde vie">
        <p className="smart__title">Seconde vie et réparabilité</p>
        <ul>
          <li>
            <strong>Garantie :</strong> {GRAVEL.guarantee}
          </li>
          <li>
            <strong>Réparable :</strong> les pièces détachées du modèle sont référencées.{' '}
            <a href={GRAVEL.sparePartsUrl} target="_blank" rel="noreferrer">
              Voir les pièces ↗
            </a>
          </li>
          <li>
            <strong>Entretien :</strong> {GRAVEL.care}{' '}
            <a href={GRAVEL.manualUrl} target="_blank" rel="noreferrer">
              Notice (PDF) ↗
            </a>
          </li>
          <li>
            <strong>Rangement :</strong> {GRAVEL.storage}
          </li>
          <li>
            <strong>Et après ?</strong> Un vélo entretenu se revend : Decathlon reprend et revend des vélos d’occasion
            révisés en atelier.
          </li>
        </ul>
      </section>
    </div>
  )
}
