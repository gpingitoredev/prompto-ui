import * as React from "react"
import { cn } from "@/lib/utils"

/* ════════════════════════════════════════════════════════════════════════════
   Visualizzatore a barre per agenti vocali.
   Le barre sono elementi DOM a pillola (angoli sempre perfetti) aggiornati per fotogramma
   via ref, senza re-render di React.
   ════════════════════════════════════════════════════════════════════════════ */

export type BarVisualizerState = "connecting" | "initializing" | "listening" | "thinking" | "speaking"

export interface BarVisualizerLabels {
  states: Record<BarVisualizerState, string>
  /** Nome accessibile del visualizzatore */
  region: string
}

export const barVisualizerLabelsIt: BarVisualizerLabels = {
  states: {
    connecting: "Connessione in corso…",
    initializing: "Preparazione…",
    listening: "In ascolto",
    thinking: "Sto pensando…",
    speaking: "Sta parlando",
  },
  region: "Attività dell'agente vocale",
}

function useReducedMotion() {
  const [reduce, setReduce] = React.useState(false)
  React.useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)")
    if (!mq) return
    setReduce(mq.matches)
    const on = () => setReduce(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return reduce
}

function useActiveView(ref: React.RefObject<HTMLElement | null>) {
  const [inView, setInView] = React.useState(true)
  const [visible, setVisible] = React.useState(true)
  React.useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "48px" })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  React.useEffect(() => {
    const on = () => setVisible(document.visibilityState !== "hidden")
    on()
    document.addEventListener("visibilitychange", on)
    return () => document.removeEventListener("visibilitychange", on)
  }, [])
  return inView && visible
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const hash = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

/** Bande simulate di una voce: inviluppo sillabico + inclinazione spettrale + formanti che si spostano. */
function simulatedBands(t: number, out: Float32Array) {
  const rate = 4.1
  const syl = Math.floor(t * rate)
  const ph = t * rate - syl
  const env = Math.sin(Math.PI * ph) ** 0.8 * (0.45 + 0.55 * hash(syl))
  const p = t % 4.2
  const phrase = p < 3.4 ? 1 : 0.05
  const n = out.length
  const f1 = 0.15 + 0.2 * hash(syl * 3.1), f2 = 0.45 + 0.3 * hash(syl * 7.7)
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? 0.5 : i / (n - 1)
    const formant = Math.exp(-(((x - f1) / 0.16) ** 2)) + 0.7 * Math.exp(-(((x - f2) / 0.18) ** 2))
    const tilt = 1 - 0.55 * x
    out[i] = clamp01(env * phrase * (0.35 * tilt + 0.75 * formant) * (0.85 + 0.15 * Math.sin(t * 23 + i * 2.3)))
  }
}

/** Energia per banda (log-spaziate 80 Hz – 8 kHz) normalizzata 0..1 da uno spettro in dB. */
function analyserBands(an: AnalyserNode, spec: Float32Array<ArrayBuffer>, out: Float32Array, minDb: number, maxDb: number) {
  an.getFloatFrequencyData(spec)
  const nyq = an.context.sampleRate / 2
  const hi = Math.min(8000, nyq), lo = 80
  const n = out.length
  for (let b = 0; b < n; b++) {
    const f0 = lo * (hi / lo) ** (b / n), f1 = lo * (hi / lo) ** ((b + 1) / n)
    const k0 = Math.floor((f0 / nyq) * spec.length), k1 = Math.max(k0 + 1, Math.ceil((f1 / nyq) * spec.length))
    // media in potenza (non in dB): energia corretta della banda
    let p = 0, c = 0
    for (let k = k0; k < Math.min(k1, spec.length); k++) {
      p += 10 ** (spec[k] / 10)
      c++
    }
    const db = c ? 10 * Math.log10(p / c + 1e-20) : -200
    out[b] = clamp01((db - minDb) / (maxDb - minDb))
  }
}

export interface BarVisualizerProps extends Omit<React.ComponentProps<"div">, "children"> {
  state?: BarVisualizerState
  /** Numero di barre (3–31). Default 7 */
  barCount?: number
  /** AnalyserNode per "speaking" (e "listening" se micListening): bande di frequenza reali. */
  analyser?: AnalyserNode | null
  /** Lettura per fotogramma delle bande 0..1 (alternativa all'analyser). */
  getBands?: (count: number) => ArrayLike<number>
  /** In "listening" usa i livelli del microfono invece del respiro. Default false */
  micListening?: boolean
  /** Altezza minima/massima della barra (frazione dell'altezza). Default 0.14 / 1 */
  minHeight?: number
  maxHeight?: number
  /** Range dB delle bande. Default −90 / −30 */
  minDecibels?: number
  maxDecibels?: number
  /** Costanti di tempo di attacco e rilascio in ms. Default 40 / 180 */
  attack?: number
  release?: number
  size?: "sm" | "md" | "lg"
  /** Mostra la didascalia dello stato sotto le barre */
  showLabel?: boolean
  labels?: Partial<BarVisualizerLabels>
}

const SIZES = {
  sm: { box: "h-8 gap-1", bar: "w-1.5" },
  md: { box: "h-16 gap-1.5", bar: "w-2.5" },
  lg: { box: "h-28 gap-2.5", bar: "w-4" },
}

export function BarVisualizer({
  state = "listening",
  barCount = 7,
  analyser,
  getBands,
  micListening = false,
  minHeight = 0.14,
  maxHeight = 1,
  minDecibels = -90,
  maxDecibels = -30,
  attack = 40,
  release = 180,
  size = "md",
  showLabel = false,
  labels: labelsProp,
  className,
  ...props
}: BarVisualizerProps) {
  const l = { ...barVisualizerLabelsIt, ...labelsProp, states: { ...barVisualizerLabelsIt.states, ...labelsProp?.states } }
  const n = Math.max(3, Math.min(31, Math.round(barCount)))
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const barsRef = React.useRef<(HTMLSpanElement | null)[]>([])
  const active = useActiveView(rootRef)
  const opts = React.useRef({ analyser, getBands, micListening, minDecibels, maxDecibels })
  opts.current = { analyser, getBands, micListening, minDecibels, maxDecibels }
  const heights = React.useRef(new Float32Array(n))

  React.useEffect(() => {
    if (heights.current.length !== n) heights.current = new Float32Array(n).fill(minHeight)
    const H = heights.current
    const target = new Float32Array(n)
    const on = new Uint8Array(n)
    const bands = new Float32Array(n)
    let spec: Float32Array<ArrayBuffer> | null = null
    const center = (n - 1) / 2
    const t0 = performance.now()
    let last = t0
    let raf = 0
    const span = maxHeight - minHeight

    const readBands = (t: number) => {
      const o = opts.current
      if (o.getBands) {
        const b = o.getBands(n)
        for (let i = 0; i < n; i++) bands[i] = clamp01(Number(b[i] ?? 0))
      } else if (o.analyser) {
        if (!spec || spec.length !== o.analyser.frequencyBinCount) spec = new Float32Array(o.analyser.frequencyBinCount)
        analyserBands(o.analyser, spec, bands, o.minDecibels, o.maxDecibels)
      } else simulatedBands(t, bands)
      // le bande basse (più energiche) al centro, alternando a destra e sinistra
      const order: number[] = []
      for (let k = 0; k < n; k++) order.push(Math.round(center + (k % 2 ? -1 : 1) * Math.ceil(k / 2)))
      const placed = new Float32Array(n)
      for (let k = 0; k < n; k++) {
        const idx = Math.max(0, Math.min(n - 1, order[k]))
        placed[idx] = bands[k]
      }
      return placed
    }

    const compute = (t: number) => {
      const st = state
      on.fill(0)
      if (st === "connecting") {
        // scanner: le barre si accendono in sequenza, avanti e indietro
        const period = 2 * (n - 1)
        const pos = reduce ? center : (t * 9) % period
        const cur = pos <= n - 1 ? pos : period - pos
        for (let i = 0; i < n; i++) {
          const d = Math.abs(i - cur)
          target[i] = minHeight + span * 0.12 * Math.max(0, 1 - d)
          on[i] = d < 0.75 ? 1 : 0
        }
      } else if (st === "initializing") {
        // tutte accese, che si riempiono dal centro verso i bordi
        for (let i = 0; i < n; i++) {
          const d = Math.abs(i - center) / Math.max(1, center)
          const w = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(t * 3.4 - d * 2.6)
          target[i] = minHeight + span * 0.18 * w
          on[i] = 1
        }
      } else if (st === "listening") {
        if (micListening && (opts.current.analyser || opts.current.getBands)) {
          const b = readBands(t)
          for (let i = 0; i < n; i++) {
            target[i] = minHeight + span * 0.6 * b[i]
            on[i] = Math.abs(i - center) <= Math.max(1, n / 6) ? 1 : 0
          }
        } else {
          // le barre centrali respirano (ciclo di 2,4 s)
          const br = reduce ? 0.6 : 0.5 + 0.5 * Math.sin((t * 2 * Math.PI) / 2.4)
          for (let i = 0; i < n; i++) {
            const d = (i - center) / Math.max(1, n / 5)
            const g = Math.exp(-d * d)
            target[i] = minHeight + span * (0.08 + 0.34 * br) * g
            on[i] = g > 0.35 ? 1 : 0
          }
        }
      } else if (st === "thinking") {
        // onda che scorre da sinistra a destra
        for (let i = 0; i < n; i++) {
          const w = reduce ? 0.5 + 0.5 * Math.sin(i * 0.9) : 0.5 + 0.5 * Math.sin(t * 5.5 - i * 0.85)
          target[i] = minHeight + span * 0.42 * w ** 1.6
          on[i] = w > 0.55 ? 1 : 0
        }
      } else {
        const b = readBands(t)
        for (let i = 0; i < n; i++) {
          target[i] = minHeight + span * b[i]
          on[i] = b[i] > 0.06 ? 1 : 0
        }
      }
    }

    const apply = () => {
      for (let i = 0; i < n; i++) {
        const el = barsRef.current[i]
        if (!el) continue
        el.style.height = `${(H[i] * 100).toFixed(2)}%`
        if (el.dataset.on !== String(on[i])) el.dataset.on = String(on[i])
      }
    }

    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      compute((now - t0) / 1000)
      const kA = 1 - Math.exp(-dt / (attack / 1000)), kR = 1 - Math.exp(-dt / (release / 1000))
      for (let i = 0; i < n; i++) H[i] += (target[i] - H[i]) * (target[i] > H[i] ? kA : kR)
      apply()
    }

    if (!active || (reduce && state !== "speaking" && !(state === "listening" && micListening))) {
      compute(0)
      H.set(target)
      apply()
      return
    }
    const loop = (now: number) => {
      frame(now)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [n, state, reduce, active, minHeight, maxHeight, attack, release, micListening])

  const s = SIZES[size]
  return (
    <div data-slot="bar-visualizer" data-state={state} className={cn("inline-flex flex-col items-center gap-3", className)} {...props}>
      <div ref={rootRef} role="img" aria-label={`${l.region}: ${l.states[state]}`} className={cn("flex items-center justify-center", s.box)}>
        {Array.from({ length: n }, (_, i) => (
          <span
            key={i}
            ref={(el) => {
              barsRef.current[i] = el
            }}
            data-on="0"
            className={cn(
              "block min-h-1.5 rounded-full transition-[background-color,box-shadow] duration-200 ease-out",
              "bg-foreground/12 dark:bg-foreground/14",
              "data-[on=1]:bg-brand dark:data-[on=1]:bg-brand data-[on=1]:shadow-[0_0_12px_-2px_color-mix(in_oklch,var(--brand)_70%,transparent),inset_0_1px_0_rgb(255_255_255/0.25)]",
              s.bar
            )}
            style={{ height: `${minHeight * 100}%` }}
          />
        ))}
      </div>
      <span className={cn("text-xs font-medium text-muted-foreground", !showLabel && "sr-only")} aria-live="polite">
        {l.states[state]}
      </span>
    </div>
  )
}
