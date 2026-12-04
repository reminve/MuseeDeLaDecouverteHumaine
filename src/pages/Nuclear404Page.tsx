import { useEffect, useRef, useState } from 'react'
import { startBreakoutGame } from '../game/breakout'
import { getScore, rankFor } from '../game/score'
import './Nuclear404Page.css'

export default function Nuclear404Page() {
  const pageRef = useRef<HTMLElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const endCardRef = useRef<HTMLDivElement | null>(null)
  const brokenRef = useRef<Set<string>>(new Set())
  const [broken, setBroken] = useState<Set<string>>(() => new Set())
  const [won, setWon] = useState(false)
  const [points] = useState(() => getScore().points)
  const { rank, next } = rankFor(points)

  useEffect(() => {
    if (won) {
      endCardRef.current?.focus({ preventScroll: true })
    }
  }, [won])

  useEffect(() => {
    const page = pageRef.current
    const canvas = canvasRef.current
    if (!page || !canvas) return

    return startBreakoutGame(page, canvas, brokenRef.current, {
      onBreak: () => setBroken(new Set(brokenRef.current)),
      onWin: () => setWon(true),
    })
  }, [])

  const isBroken = (id: string) => broken.has(id)

  return (
    <main ref={pageRef} className="nuke-page" aria-label="404">
      <div className="nuke-flash" aria-hidden="true" />
      <canvas ref={canvasRef} className="nuke-canvas" />

      <div className="nuke-timeline" aria-hidden="true">
        {['t0', 't1', 't2', 't3', 't4', 't5'].map((id) => (
          <span
            key={id}
            data-breakable={id}
            data-color="#ffffff"
            className={`nuke-timeline__seg${isBroken(id) ? ' is-broken' : ''}`}
          >
            <span className="nuke-timeline__bar" />
          </span>
        ))}
      </div>

      <div className="nuke-gallery">
        <section className="nuke-bay" aria-hidden="true">
          <div className="nuke-window">
            {['lw1', 'lw2', 'lw3', 'lw4'].map((id) => (
              <span
                key={id}
                data-breakable={id}
                data-color="#2b124c"
                className={`nuke-window__pane${isBroken(id) ? ' is-broken' : ''}`}
              />
            ))}
          </div>
          <div
            data-breakable="lws"
            data-color="#ffffff"
            className={`nuke-window__sill${isBroken('lws') ? ' is-broken' : ''}`}
          />
        </section>

        <section className="nuke-exhibit nuke-exhibit--side" aria-hidden="true">
          <div
            data-breakable="lef"
            data-color="#3b1548"
            className={`nuke-exhibit__frame${isBroken('lef') ? ' is-broken' : ''}`}
          >
            <div className="nuke-exhibit__mat">
              <div className="nuke-exhibit__picture" />
            </div>
          </div>
          <div
            data-breakable="lel"
            data-color="#ffffff"
            className={`nuke-exhibit__label${isBroken('lel') ? ' is-broken' : ''}`}
          />
          <div
            data-breakable="leb"
            data-color="#6e2845"
            className={`nuke-bench${isBroken('leb') ? ' is-broken' : ''}`}
          >
            <span className="nuke-bench__seat" />
            <span className="nuke-bench__leg" />
            <span className="nuke-bench__leg" />
          </div>
        </section>

        <h1 className="nuke-code">
          <span
            data-breakable="c1"
            data-color="#ffffff"
            className={isBroken('c1') ? 'is-broken' : undefined}
          >
            4
          </span>
          <span
            data-breakable="c2"
            data-color="#ffffff"
            className={isBroken('c2') ? 'is-broken' : undefined}
          >
            0
          </span>
          <span
            data-breakable="c3"
            data-color="#ffffff"
            className={isBroken('c3') ? 'is-broken' : undefined}
          >
            4
          </span>
          <span
            data-breakable="c4"
            data-color="#ff1e56"
            className={`nuke-cursor${isBroken('c4') ? ' is-broken' : ''}`}
            aria-hidden="true"
          >
            _
          </span>
        </h1>

        <section className="nuke-exhibit nuke-exhibit--side" aria-hidden="true">
          <div
            data-breakable="ref"
            data-color="#3b1548"
            className={`nuke-exhibit__frame${isBroken('ref') ? ' is-broken' : ''}`}
          >
            <div className="nuke-exhibit__mat">
              <div className="nuke-exhibit__picture" />
            </div>
          </div>
          <div
            data-breakable="rel"
            data-color="#ffffff"
            className={`nuke-exhibit__label${isBroken('rel') ? ' is-broken' : ''}`}
          />
          <div
            data-breakable="reb"
            data-color="#6e2845"
            className={`nuke-bench${isBroken('reb') ? ' is-broken' : ''}`}
          >
            <span className="nuke-bench__seat" />
            <span className="nuke-bench__leg" />
            <span className="nuke-bench__leg" />
          </div>
        </section>

        <section className="nuke-bay" aria-hidden="true">
          <div className="nuke-window">
            {['rw1', 'rw2', 'rw3', 'rw4'].map((id) => (
              <span
                key={id}
                data-breakable={id}
                data-color="#2b124c"
                className={`nuke-window__pane${isBroken(id) ? ' is-broken' : ''}`}
              />
            ))}
          </div>
          <div
            data-breakable="rws"
            data-color="#ffffff"
            className={`nuke-window__sill${isBroken('rws') ? ' is-broken' : ''}`}
          />
        </section>
      </div>

      {!won && (
        <div className="nuke-controls" role="region" aria-label="Commandes du mini-jeu">
          <span className="nuke-controls__hint">
            ← → / A-Q-D ou souris : déplacer la raquette
          </span>
          <button
            type="button"
            className="nuke-controls__skip"
            onClick={() => setWon(true)}
          >
            Afficher le message de fin
          </button>
        </div>
      )}

      {won && (
        <div className="nuke-end" role="dialog" aria-modal="true" aria-label="Fin de la visite">
          <div className="nuke-end__card" ref={endCardRef} tabIndex={-1}>
            <p className="nuke-end__message">
              Merci à toi d&apos;avoir joué ! Tu es arrivé au bout de la visite. On espère que tu
              auras passé un aussi bon moment en y jouant que nous en la concevant ^^ <br />
              Il est maintenant temps pour nous d&apos;aller dormir, bonne nuit !
            </p>
            <div className={`nuke-rank nuke-rank--${rank.id}`}>
              <span className="nuke-rank__medal" aria-hidden="true" />
              <p className="nuke-rank__text">
                Score final : {points} points · rang <strong>{rank.label}</strong>
                <span className="nuke-rank__next">
                  {next
                    ? `Encore ${next.min - points} points pour le rang ${next.label}.`
                    : 'Le rang le plus haut du musée !'}
                </span>
              </p>
            </div>
            <p className="nuke-end__author">L&apos;équipe RFC9110 - Yanis, Matthieu et Rémi</p>
            <button
              type="button"
              className="nuke-end__btn"
              onClick={() => setWon(false)}
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      <div className="nuke-scrollbar" aria-hidden="true">
        <span className="nuke-scrollbar__thumb" />
      </div>
    </main>
  )
}
