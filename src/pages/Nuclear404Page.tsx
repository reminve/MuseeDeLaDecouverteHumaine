import { useEffect, useRef, useState } from 'react'
import { getScore, rankFor } from '../game/score'
import './Nuclear404Page.css'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  life: number
  maxLife: number
  kind: 'debris' | 'spark'
  rot: number
  vRot: number
  color: string
  settled?: boolean
}

interface Shockwave {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  lineWidth: number
  color: string
}

const TARGET_SELECTOR = '[data-breakable]'

type Props = {
  onReturnToMuseum?: () => void
}

export default function Nuclear404Page({ onReturnToMuseum }: Props) {
  const pageRef = useRef<HTMLElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const endCardRef = useRef<HTMLDivElement | null>(null)
  const [broken, setBroken] = useState<Set<string>>(() => new Set())
  const brokenRef = useRef<Set<string>>(new Set())
  const [won, setWon] = useState(false)
  // Score de la visite, lu à l'arrivée sur l'étage mystère.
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
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    let width = window.innerWidth
    let height = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const particles: Particle[] = []
    const shockwaves: Shockwave[] = []
    let shake = 0

    const spawnExplosion = (
      ox: number,
      oy: number,
      power = 1,
      upward = false,
      baseColor = '#ff1e56',
    ) => {
      shake = Math.min(22, shake + 14 * power)
      shockwaves.push(
        {
          x: ox,
          y: oy,
          radius: 10,
          maxRadius: Math.max(width, height) * 1.15 * power,
          alpha: 0.95,
          lineWidth: 28 * power,
          color: '255, 30, 86',
        },
        {
          x: ox,
          y: oy,
          radius: 4,
          maxRadius: Math.max(width, height) * 0.9 * power,
          alpha: 0.85,
          lineWidth: 14 * power,
          color: '181, 23, 158',
        },
      )

      const colors = [baseColor, '#ff1e56', '#b5179e', '#ffffff']
      const debrisCount = Math.round(20 * power)
      for (let i = 0; i < debrisCount; i++) {
        const angle = upward
          ? -Math.PI * 0.1 - Math.random() * Math.PI * 0.8
          : Math.random() * Math.PI * 2
        const speed =
          (upward ? 10 + Math.random() * 16 : 4 + Math.random() * 10) * power
        particles.push({
          x: ox + (Math.random() - 0.5) * 60 * power,
          y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w: 10 + Math.random() * 16,
          h: 6 + Math.random() * 12,
          life: 0,
          maxLife: 85 + Math.random() * 45,
          kind: 'debris',
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.3,
          color: colors[i % colors.length],
        })
      }

      const sparkCount = Math.round(24 * power)
      for (let i = 0; i < sparkCount; i++) {
        const angle = upward
          ? -Math.PI * 0.05 - Math.random() * Math.PI * 0.9
          : Math.random() * Math.PI * 2
        const speed = (5 + Math.random() * 16) * power
        particles.push({
          x: ox,
          y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w: 3 + Math.random() * 3,
          h: 3 + Math.random() * 3,
          life: 0,
          maxLife: 24 + Math.random() * 22,
          kind: 'spark',
          rot: 0,
          vRot: 0,
          color: Math.random() > 0.45 ? '#ff7b00' : '#e0aaff',
        })
      }
    }

    const originX = width * 0.5
    const originY = height * 0.94
    if (!prefersReduced) {
      spawnExplosion(originX, originY, 1, true)
    }

    const paddle = {
      w: Math.max(120, Math.min(190, width * 0.16)),
      h: 16,
      x: width * 0.5,
      y: height - Math.max(40, height * 0.06),
    }

    const ballSpeed = Math.max(5.2, Math.min(7.2, width * 0.0048))
    const ball = {
      x: width * 0.5,
      y: paddle.y - 20,
      vx: ballSpeed * 0.55,
      vy: -ballSpeed * 0.85,
      r: 11,
      respawnTimer: 0,
      trail: [] as { x: number; y: number }[],
    }

    const keys = { left: false, right: false }

    const onPointerMove = (e: PointerEvent) => {
      paddle.x = Math.max(
        paddle.w * 0.5,
        Math.min(width - paddle.w * 0.5, e.clientX),
      )
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (e.key === 'ArrowLeft' || k === 'a' || k === 'q') keys.left = true
      if (e.key === 'ArrowRight' || k === 'd') keys.right = true
    }
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (e.key === 'ArrowLeft' || k === 'a' || k === 'q') keys.left = false
      if (e.key === 'ArrowRight' || k === 'd') keys.right = false
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    let elapsedFrames = 0
    let lastTime = performance.now()
    let rafId = 0
    let resetTimer = 0
    let finished = false

    const spawnElementExplosion = (rect: DOMRect, color: string) => {
      if (prefersReduced) return
      const bx = rect.left + rect.width * 0.5
      const by = rect.top + rect.height * 0.5
      shake = Math.min(9, shake + 3.5)

      shockwaves.push({
        x: bx,
        y: by,
        radius: 6,
        maxRadius: Math.max(55, Math.min(95, Math.max(rect.width, rect.height))),
        alpha: 0.55,
        lineWidth: 3,
        color: '255, 123, 0',
      })

      for (let i = 0; i < 4; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 2.5 + Math.random() * 6
        particles.push({
          x: bx + (Math.random() - 0.5) * rect.width * 0.4,
          y: by + (Math.random() - 0.5) * rect.height * 0.4,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          w: Math.max(8, Math.min(20, rect.width * 0.22)),
          h: Math.max(6, Math.min(16, rect.height * 0.22)),
          life: 0,
          maxLife: 55 + Math.random() * 30,
          kind: 'debris',
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.28,
          color: i === 0 ? '#ff7b00' : color,
        })
      }

      for (let i = 0; i < 5; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 2.5 + Math.random() * 7
        particles.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          w: 3,
          h: 3,
          life: 0,
          maxLife: 14 + Math.random() * 12,
          kind: 'spark',
          rot: 0,
          vRot: 0,
          color: Math.random() > 0.5 ? '#ff7b00' : '#e0aaff',
        })
      }
    }

    const tick = (now: number) => {
      const dt = Math.min(2, Math.max(0.25, (now - lastTime) / (1000 / 60)))
      lastTime = now
      elapsedFrames += dt
      ctx.save()

      if (shake > 0.3) {
        const sx = (Math.random() - 0.5) * shake
        const sy = (Math.random() - 0.5) * shake
        ctx.translate(sx, sy)
        shake *= Math.pow(0.88, dt)
      } else {
        shake = 0
      }

      ctx.clearRect(-30, -30, width + 60, height + 60)

      const paddleSpeed = 11 * dt
      if (keys.left) paddle.x -= paddleSpeed
      if (keys.right) paddle.x += paddleSpeed
      paddle.w = Math.max(120, Math.min(190, width * 0.16))
      paddle.y = height - Math.max(40, height * 0.06)
      paddle.x = Math.max(
        paddle.w * 0.5,
        Math.min(width - paddle.w * 0.5, paddle.x),
      )

      if (elapsedFrames > 45 && !finished) {
        if (ball.respawnTimer > 0) {
          ball.respawnTimer = Math.max(0, ball.respawnTimer - dt)
          ball.trail.length = 0
          ball.x = paddle.x
          ball.y = paddle.y - ball.r - 4
          if (ball.respawnTimer === 0) {
            const dir = Math.random() > 0.5 ? 1 : -1
            ball.vx = dir * ballSpeed * (0.4 + Math.random() * 0.3)
            ball.vy = -ballSpeed * 0.88
          }
        } else {
          ball.trail.push({ x: ball.x, y: ball.y })
          if (ball.trail.length > 9) ball.trail.shift()
          ball.x += ball.vx * dt
          ball.y += ball.vy * dt

          if (ball.x - ball.r < 0) {
            ball.x = ball.r
            ball.vx = Math.abs(ball.vx)
          } else if (ball.x + ball.r > width) {
            ball.x = width - ball.r
            ball.vx = -Math.abs(ball.vx)
          }
          if (ball.y - ball.r < 0) {
            ball.y = ball.r
            ball.vy = Math.abs(ball.vy)
          }

          if (
            ball.vy > 0 &&
            ball.y + ball.r >= paddle.y &&
            ball.y - ball.r <= paddle.y + paddle.h &&
            ball.x >= paddle.x - paddle.w * 0.5 - ball.r &&
            ball.x <= paddle.x + paddle.w * 0.5 + ball.r
          ) {
            const hit = (ball.x - paddle.x) / (paddle.w * 0.5)
            const angle = hit * (Math.PI * 0.36)
            const speed = Math.min(9.6, Math.hypot(ball.vx, ball.vy) * 1.008)
            ball.vx = Math.sin(angle) * speed
            ball.vy = -Math.cos(angle) * speed
            ball.y = paddle.y - ball.r - 1
          }

          if (ball.y - ball.r > height) {
            ball.respawnTimer = 32
          }

          const targets = page.querySelectorAll<HTMLElement>(TARGET_SELECTOR)
          let aliveCount = 0
          let hitOne = false

          for (const el of targets) {
            const id = el.dataset.breakable
            if (!id || brokenRef.current.has(id)) continue

            const rect = el.getBoundingClientRect()
            if (rect.width === 0 || rect.height === 0) continue

            if (!hitOne) {
              const closestX = Math.max(rect.left, Math.min(ball.x, rect.right))
              const closestY = Math.max(rect.top, Math.min(ball.y, rect.bottom))
              const dx = ball.x - closestX
              const dy = ball.y - closestY

              if (dx * dx + dy * dy <= ball.r * ball.r) {
                hitOne = true
                brokenRef.current.add(id)
                setBroken(new Set(brokenRef.current))

                const color = el.dataset.color || '#ffffff'
                spawnElementExplosion(rect, color)

                const overlapLeft = ball.x + ball.r - rect.left
                const overlapRight = rect.right - (ball.x - ball.r)
                const overlapTop = ball.y + ball.r - rect.top
                const overlapBottom = rect.bottom - (ball.y - ball.r)
                const minOverlap = Math.min(
                  overlapLeft,
                  overlapRight,
                  overlapTop,
                  overlapBottom,
                )
                if (minOverlap === overlapLeft || minOverlap === overlapRight) {
                  ball.vx = -ball.vx
                } else {
                  ball.vy = -ball.vy
                }
                continue
              }
            }

            aliveCount++
          }

          if (aliveCount === 0 && brokenRef.current.size > 0 && resetTimer === 0) {
            finished = true
            if (!prefersReduced) {
              spawnExplosion(width * 0.5, height * 0.94, 0.95, true)
            }
            resetTimer = prefersReduced ? 15 : 95
          }
        }
      }

      if (resetTimer > 0) {
        resetTimer = Math.max(0, resetTimer - dt)
        if (resetTimer === 0) setWon(true)
      }

      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i]
        sw.radius += ((sw.maxRadius - sw.radius) * 0.085 + 8) * dt
        sw.alpha *= Math.pow(0.92, dt)
        sw.lineWidth *= Math.pow(0.95, dt)
        if (sw.alpha <= 0.02 || sw.radius >= sw.maxRadius) {
          shockwaves.splice(i, 1)
          continue
        }
        ctx.save()
        ctx.beginPath()
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(${sw.color}, ${sw.alpha})`
        ctx.lineWidth = Math.max(1, sw.lineWidth)
        ctx.stroke()
        ctx.restore()
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.life += dt
        if (p.life >= p.maxLife) {
          particles.splice(i, 1)
          continue
        }

        const t = p.life / p.maxLife
        if (p.kind === 'debris') {
          if (!p.settled) {
            p.vy += 0.52 * dt
            p.vx *= Math.pow(0.994, dt)
            p.x += p.vx * dt
            p.y += p.vy * dt
            p.rot += p.vRot * dt

            if (p.x < 8) {
              p.x = 8
              p.vx = Math.abs(p.vx) * 0.6
            } else if (p.x > width - 8) {
              p.x = width - 8
              p.vx = -Math.abs(p.vx) * 0.6
            }
            if (p.y > height - 10) {
              p.y = height - 10
              p.vy = -Math.abs(p.vy) * 0.38
              p.vx *= 0.8
              p.vRot *= 0.7
              if (Math.abs(p.vy) < 1.2 && Math.abs(p.vx) < 0.6) {
                p.settled = true
              }
            }
          }

          const alpha = t > 0.78 ? Math.max(0, (1 - t) / 0.22) : 1
          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rot)
          ctx.globalAlpha = alpha
          ctx.fillStyle = p.color
          ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h)
          ctx.restore()
        } else {
          p.vy += 0.14 * dt
          p.vx *= Math.pow(0.98, dt)
          p.x += p.vx * dt
          p.y += p.vy * dt
          ctx.save()
          ctx.globalAlpha = 1 - t
          ctx.fillStyle = p.color
          ctx.fillRect(p.x, p.y, p.w, p.h)
          ctx.restore()
        }
      }

      // Raquette orange haute visibilité (contour sombre, cœur #ff7b00, reflet #fff3b0)
      const px = paddle.x - paddle.w * 0.5
      ctx.fillStyle = '#180624'
      ctx.fillRect(px, paddle.y, paddle.w, paddle.h)
      ctx.fillStyle = '#ff7b00'
      ctx.fillRect(px + 2, paddle.y + 2, paddle.w - 4, paddle.h - 4)
      ctx.fillStyle = '#fff3b0'
      ctx.fillRect(px + 6, paddle.y + 4, 22, 3)

      if (!prefersReduced) {
        for (let i = 0; i < ball.trail.length; i++) {
          const pt = ball.trail[i]
          const ratio = (i + 1) / (ball.trail.length + 1)
          const s = ball.r * 1.65 * ratio
          ctx.save()
          ctx.globalAlpha = ratio * 0.55
          ctx.fillStyle = i > ball.trail.length - 3 ? '#ffb703' : '#ff7b00'
          ctx.fillRect(pt.x - s * 0.5, pt.y - s * 0.5, s, s)
          ctx.restore()
        }
      }

      // Balle orange haute visibilité (contour sombre, cœur #ff7b00, reflet #fff3b0)
      if (!finished) {
        ctx.fillStyle = '#180624'
        ctx.fillRect(ball.x - ball.r, ball.y - ball.r, ball.r * 2, ball.r * 2)
        ctx.fillStyle = '#ff7b00'
        ctx.fillRect(
          ball.x - ball.r + 2,
          ball.y - ball.r + 2,
          ball.r * 2 - 4,
          ball.r * 2 - 4,
        )
        ctx.fillStyle = '#fff3b0'
        ctx.fillRect(ball.x - ball.r + 4, ball.y - ball.r + 4, 5, 5)
      }

      ctx.restore()
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  const isBroken = (id: string) => broken.has(id)

  return (
    <main ref={pageRef} className="nuke-page" aria-label="404">
      <div className="nuke-flash" aria-hidden="true" />
      <canvas ref={canvasRef} className="nuke-canvas" />

      {/* Barre supérieure façon FloorTimeline (blocs statiques explosables) */}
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

        {/* 404_ central en Jersey 25 (chaque caractère explosable) */}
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
        <div className="nuke-end" role="dialog" aria-label="Fin de la visite">
          <div className="nuke-end__card" ref={endCardRef} tabIndex={-1}>
            <p className="nuke-end__message">
              Merci à toi d'avoir joué ! Tu es arrivé au bout de la visite. On espère que tu
              auras passé un aussi bon moment en y jouant que nous en la concevant ^^ <br />
              Il est maintenant temps pour nous d'aller dormir, bonne nuit !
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
            <p className="nuke-end__author">L'équipe 9110 - Rémi, Matthieu et Yanis</p>
            {onReturnToMuseum && (
              <button
                type="button"
                className="nuke-end__btn"
                onClick={onReturnToMuseum}
              >
                Retour au musée
              </button>
            )}
          </div>
        </div>
      )}

      {/* Barre de scroll en bas */}
      <div className="nuke-scrollbar" aria-hidden="true">
        <span className="nuke-scrollbar__thumb" />
      </div>
    </main>
  )
}
