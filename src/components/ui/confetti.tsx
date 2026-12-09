import * as React from "react"
import { Button, type ButtonProps } from "@/components/ui/button"

/* ───────────────────────── Tipi ───────────────────────── */

export type ConfettiShape = "square" | "circle" | "strip"

export interface ConfettiOptions {
  /** Elemento da cui parte l'esplosione (centro del suo riquadro). Ha la precedenza su origin. */
  element?: HTMLElement | null
  /** Origine in frazioni del viewport (0–1). Default { x: 0.5, y: 0.6 } */
  origin?: { x: number; y: number }
  /** Numero di coriandoli (default 90) */
  particleCount?: number
  /** Direzione in gradi: 90 = verso l'alto (default 90) */
  angle?: number
  /** Apertura del cono in gradi (default 70) */
  spread?: number
  /** Velocità iniziale in px/frame (default 38) */
  startVelocity?: number
  /** Rallentamento per frame, 0–1 (default 0.9) */
  decay?: number
  /** Gravità (default 1) */
  gravity?: number
  /** Deriva orizzontale, negativa a sinistra (default 0) */
  drift?: number
  /** Durata in frame a 60 fps (default 200) */
  ticks?: number
  /** Fattore di scala dei pezzi (default 1) */
  scalar?: number
  /** Colori CSS. Default: tavolozza centrata sul violet Prompto */
  colors?: string[]
  shapes?: ConfettiShape[]
  /** Spara anche con prefers-reduced-motion (sconsigliato, default false) */
  force?: boolean
  /** z-index della tela (default 100) */
  zIndex?: number
}

/** Tavolozza centrata sul violet: tre toni di brand pesano di più, con lampi caldi e freschi. */
export const CONFETTI_COLORS = ["#7B61FF", "#7B61FF", "#9B87FF", "#9B87FF", "#5A3FE6", "#C4B8FF", "#FFC56B", "#FF7EB6", "#4FD8C4"]

/* ───────────────────────── Motore (singleton) ───────────────────────── */

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  decay: number
  gravity: number
  drift: number
  rotation: number
  spin: number
  tilt: number
  tiltSpeed: number
  wobble: number
  wobbleSpeed: number
  size: number
  color: string
  shape: ConfettiShape
  tick: number
  ticks: number
}

type Engine = {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  particles: Particle[]
  raf: number
  last: number
  resolvers: (() => void)[]
}

let engine: Engine | null = null

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function resize(e: Engine) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  e.canvas.width = Math.round(window.innerWidth * dpr)
  e.canvas.height = Math.round(window.innerHeight * dpr)
  e.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function onResize() {
  if (engine) resize(engine)
}

function getEngine(zIndex: number) {
  if (engine) {
    engine.canvas.style.zIndex = String(zIndex)
    return engine
  }
  const canvas = document.createElement("canvas")
  canvas.setAttribute("aria-hidden", "true")
  canvas.dataset.slot = "confetti-canvas"
  Object.assign(canvas.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", pointerEvents: "none", zIndex: String(zIndex) })
  document.body.appendChild(canvas)
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas 2D non disponibile")
  engine = { canvas, ctx, particles: [], raf: 0, last: 0, resolvers: [] }
  resize(engine)
  window.addEventListener("resize", onResize)
  return engine
}

function destroy() {
  if (!engine) return
  cancelAnimationFrame(engine.raf)
  window.removeEventListener("resize", onResize)
  engine.canvas.remove()
  engine.resolvers.forEach((r) => r())
  engine = null
}

function draw(ctx: CanvasRenderingContext2D, p: Particle) {
  const progress = p.tick / p.ticks
  const alpha = progress < 0.7 ? 1 : 1 - (progress - 0.7) / 0.3
  ctx.save()
  ctx.globalAlpha = Math.max(0, alpha)
  ctx.translate(p.x + Math.cos(p.wobble) * 3 * (p.size / 8), p.y)
  ctx.rotate(p.rotation)
  // Il "flip" 3D: schiaccia il pezzo lungo un asse mentre ruota
  ctx.scale(1, Math.cos(p.tilt))
  ctx.fillStyle = p.color
  const s = p.size
  if (p.shape === "circle") {
    ctx.beginPath()
    ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2)
    ctx.fill()
  } else if (p.shape === "strip") {
    ctx.fillRect(-s * 0.18, -s * 0.9, s * 0.36, s * 1.8)
  } else {
    ctx.beginPath()
    ctx.roundRect(-s / 2, -s / 2, s, s * 0.7, s * 0.12)
    ctx.fill()
  }
  ctx.restore()
}

function loop(now: number) {
  const e = engine
  if (!e) return
  // Normalizza a 60 fps per avere la stessa traiettoria su schermi a 120 Hz
  const dt = e.last ? Math.min((now - e.last) / (1000 / 60), 3) : 1
  e.last = now
  e.ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  const h = window.innerHeight
  e.particles = e.particles.filter((p) => {
    p.tick += dt
    const damp = Math.pow(p.decay, dt)
    p.vx *= damp
    p.vy = p.vy * damp + p.gravity * 0.55 * dt
    p.x += (p.vx + p.drift) * dt
    p.y += p.vy * dt
    p.rotation += p.spin * dt
    p.tilt += p.tiltSpeed * dt
    p.wobble += p.wobbleSpeed * dt
    if (p.tick >= p.ticks || p.y > h + 40) return false
    draw(e.ctx, p)
    return true
  })
  if (e.particles.length) e.raf = requestAnimationFrame(loop)
  else destroy()
}

/**
 * Spara un'esplosione di coriandoli su una tela fissa a tutto schermo (creata e rimossa da sola).
 * Restituisce una Promise risolta quando l'ultimo coriandolo è sparito.
 * Con prefers-reduced-motion non fa nulla, salvo `force: true`.
 */
export function confetti(options: ConfettiOptions = {}): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve()
  if (!options.force && prefersReducedMotion()) return Promise.resolve()
  const {
    element,
    origin = { x: 0.5, y: 0.6 },
    particleCount = 90,
    angle = 90,
    spread = 70,
    startVelocity = 38,
    decay = 0.9,
    gravity = 1,
    drift = 0,
    ticks = 200,
    scalar = 1,
    colors = CONFETTI_COLORS,
    shapes = ["square", "square", "strip", "circle"],
    zIndex = 100,
  } = options

  let ox = origin.x * window.innerWidth
  let oy = origin.y * window.innerHeight
  if (element) {
    const r = element.getBoundingClientRect()
    ox = r.left + r.width / 2
    oy = r.top + r.height / 2
  }

  const e = getEngine(zIndex)
  const rad = (angle * Math.PI) / 180
  const spreadRad = (spread * Math.PI) / 180
  for (let i = 0; i < particleCount; i++) {
    const a = rad + (Math.random() - 0.5) * spreadRad
    const v = startVelocity * (0.45 + Math.random() * 0.55)
    e.particles.push({
      x: ox,
      y: oy,
      vx: Math.cos(a) * v,
      vy: -Math.sin(a) * v,
      decay: decay + (Math.random() - 0.5) * 0.02,
      gravity,
      drift,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.3,
      tilt: Math.random() * Math.PI,
      tiltSpeed: 0.08 + Math.random() * 0.14,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.05 + Math.random() * 0.08,
      size: (7 + Math.random() * 5) * scalar,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: shapes[Math.floor(Math.random() * shapes.length)],
      tick: 0,
      ticks: ticks * (0.8 + Math.random() * 0.4),
    })
  }
  if (!e.raf) {
    e.last = 0
    e.raf = requestAnimationFrame(loop)
  }
  return new Promise((resolve) => e.resolvers.push(resolve))
}

/** Due cannoni dai lati inferiori dello schermo, verso il centro. */
export function confettiCannons(options: Omit<ConfettiOptions, "origin" | "angle" | "element"> = {}) {
  const count = Math.round((options.particleCount ?? 140) / 2)
  return Promise.all([
    confetti({ spread: 55, startVelocity: 55, ...options, particleCount: count, angle: 60, origin: { x: 0, y: 0.9 } }),
    confetti({ spread: 55, startVelocity: 55, ...options, particleCount: count, angle: 120, origin: { x: 1, y: 0.9 } }),
  ]).then(() => undefined)
}

/** Interrompe subito tutti i coriandoli e rimuove la tela. */
export function clearConfetti() {
  destroy()
}

/* ───────────────────────── Hook ───────────────────────── */

/**
 * Hook imperativo. `fire(options)` spara; `reducedMotion` indica se l'utente ha chiesto meno movimento
 * (in quel caso fire non fa nulla). Pulisce la tela allo smontaggio.
 */
export function useConfetti(defaults: ConfettiOptions = {}) {
  const defaultsRef = React.useRef(defaults)
  defaultsRef.current = defaults
  const [reducedMotion, setReducedMotion] = React.useState(false)

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReducedMotion(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])

  React.useEffect(() => () => clearConfetti(), [])

  const fire = React.useCallback((options: ConfettiOptions = {}) => confetti({ ...defaultsRef.current, ...options }), [])
  const cannons = React.useCallback((options: Omit<ConfettiOptions, "origin" | "angle" | "element"> = {}) => confettiCannons({ ...defaultsRef.current, ...options }), [])

  return { fire, cannons, clear: clearConfetti, reducedMotion }
}

/* ───────────────────────── Pulsante ───────────────────────── */

export interface ConfettiButtonProps extends ButtonProps {
  /** Opzioni dell'esplosione; l'origine è il pulsante stesso */
  options?: Omit<ConfettiOptions, "element">
  /** "burst" dal pulsante (default) o "cannons" dai lati dello schermo */
  effect?: "burst" | "cannons"
}

/** Pulsante che fa esplodere coriandoli da sé stesso al clic. */
export function ConfettiButton({ options, effect = "burst", onClick, ref, variant = "brand", ...props }: ConfettiButtonProps) {
  const innerRef = React.useRef<HTMLButtonElement | null>(null)
  return (
    <Button
      data-slot="confetti-button"
      variant={variant}
      ref={(node) => {
        innerRef.current = node
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      }}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        if (effect === "cannons") void confettiCannons(options)
        else void confetti({ ...options, element: innerRef.current })
      }}
      {...props}
    />
  )
}
