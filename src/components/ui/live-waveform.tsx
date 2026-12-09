import * as React from "react"
import { cn } from "@/lib/utils"

/* ════════════════════════════════════════════════════════════════════════════
   Forma d'onda live a barre (stile registratore), Canvas 2D.
   - scrolling: una barra ogni `updateInterval` ms con il livello RMS (picco tra un campione
     e l'altro), scorrimento sub-pixel continuo, opacità che sfuma a sinistra.
   - static: barre simmetriche centrate, altezze dalle bande di frequenza (gravi al centro).
   ════════════════════════════════════════════════════════════════════════════ */

export type LiveWaveformState = "idle" | "processing" | "recording"
export type LiveWaveformMode = "scrolling" | "static"

export interface LiveWaveformLabels {
  states: Record<LiveWaveformState, string>
  live: string
  kbps: (kbps: number) => string
  /** aria-label del tempo trascorso */
  elapsed: (seconds: number) => string
}

export const liveWaveformLabelsIt: LiveWaveformLabels = {
  states: { idle: "In attesa di audio", processing: "Elaborazione dell'audio", recording: "Registrazione in corso" },
  live: "Live",
  kbps: (k) => `${k} kbps`,
  elapsed: (s) => `Tempo trascorso ${s} secondi`,
}

/* ───────────────── Utilità ───────────────── */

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
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Livello "parlato" simulato e deterministico (sillabe ~4/s, pause tra le frasi). */
export function simulatedSpeechLevel(t: number) {
  const rate = 4.3
  const syl = Math.floor(t * rate)
  const ph = t * rate - syl
  const amp = 0.4 + 0.6 * hash(syl)
  const env = Math.sin(Math.PI * ph) ** 0.7
  const p = t % 3.8
  const phrase = smooth(0, 0.25, p) * (1 - smooth(2.9, 3.2, p))
  const jitter = 0.06 * Math.sin(t * 37) * env
  return clamp01((amp * env + jitter) * (0.08 + 0.92 * phrase) + 0.03)
}

function rmsLevel(an: AnalyserNode, buf: Float32Array<ArrayBuffer>, sensitivity: number) {
  an.getFloatTimeDomainData(buf)
  let s = 0
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]
  const rms = Math.sqrt(s / buf.length) * sensitivity
  if (rms <= 1e-6) return 0
  // −54 dBFS → 0, −6 dBFS → 1
  return clamp01((20 * Math.log10(rms) + 54) / 48)
}

/* ───────────────── Componente ───────────────── */

export interface LiveWaveformProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** AnalyserNode sorgente (microfono, player…). Senza analyser né getLevel il segnale è simulato. */
  analyser?: AnalyserNode | null
  /** Lettura per fotogramma di un livello 0..1 (alternativa all'analyser). */
  getLevel?: () => number
  /** Solo modalità static: livelli esterni 0..1, uno per barra. */
  values?: number[]
  state?: LiveWaveformState
  mode?: LiveWaveformMode
  /** Larghezza barra e spazio in px. Default 3 / 2 */
  barWidth?: number
  barGap?: number
  /** Raggio degli angoli; default metà larghezza (pillola) */
  barRadius?: number
  /** Altezza minima della barra in px. Default 2 */
  minBarHeight?: number
  /** Numero di barre (static). Default: quante ne entrano */
  barCount?: number
  /** Guadagno applicato al livello. Default 1 */
  sensitivity?: number
  /** Millisecondi tra una barra e la successiva (scrolling). Default 50 */
  updateInterval?: number
  /** Sfuma le barre sul bordo sinistro (scrolling) o su entrambi (static). Default true */
  fadeEdges?: boolean
  fadeWidth?: number
  /** Colore CSS delle barre. Default: currentColor (classe text-brand) */
  color?: string
  /** Mostra il badge "Live" con punto rosso durante la registrazione */
  showLive?: boolean
  /** Bitrate da mostrare nel badge */
  kbps?: number
  /** Mostra il tempo trascorso (interno, oppure `elapsed` in secondi) */
  showTime?: boolean
  elapsed?: number
  labels?: Partial<LiveWaveformLabels>
}

export function LiveWaveform({
  analyser,
  getLevel,
  values,
  state = "recording",
  mode = "scrolling",
  barWidth = 3,
  barGap = 2,
  barRadius,
  minBarHeight = 2,
  barCount,
  sensitivity = 1,
  updateInterval = 50,
  fadeEdges = true,
  fadeWidth = 40,
  color,
  showLive = false,
  kbps,
  showTime = false,
  elapsed: elapsedProp,
  labels: labelsProp,
  className,
  ...props
}: LiveWaveformProps) {
  const l = { ...liveWaveformLabelsIt, ...labelsProp, states: { ...liveWaveformLabelsIt.states, ...labelsProp?.states } }
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const active = useActiveView(rootRef)
  const [size, setSize] = React.useState({ w: 0, h: 0 })

  React.useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Tempo trascorso interno durante la registrazione
  const [seconds, setSeconds] = React.useState(0)
  React.useEffect(() => {
    if (!showTime || elapsedProp !== undefined || state !== "recording") return
    setSeconds(0)
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [showTime, elapsedProp, state])
  const elapsed = Math.floor(elapsedProp ?? seconds)

  const opts = React.useRef({ analyser, getLevel, values, state, sensitivity, color })
  opts.current = { analyser, getLevel, values, state, sensitivity, color }

  // Storia dei livelli (scrolling) e livelli smussati (static): sopravvivono ai cambi di stato
  const history = React.useRef<number[]>([])
  const smoothed = React.useRef<Float32Array>(new Float32Array(0))

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !size.w || !size.h) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 3)
    canvas.width = Math.round(size.w * dpr)
    canvas.height = Math.round(size.h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const W = size.w, H = size.h
    const step = barWidth + barGap
    const nScroll = Math.ceil(W / step) + 2
    const nStatic = barCount ?? Math.max(1, Math.floor((W + barGap) / step))
    const bw = mode === "static" && barCount ? Math.max(1, (W - barGap * (nStatic - 1)) / nStatic) : barWidth
    if (smoothed.current.length !== nStatic) smoothed.current = new Float32Array(nStatic)
    const hist = history.current
    while (hist.length > nScroll) hist.shift()

    let buf: Float32Array<ArrayBuffer> | null = null
    let freq: Float32Array<ArrayBuffer> | null = null
    let fill = "currentColor"
    let colorAge = 99
    const readColor = () => {
      const c = opts.current.color
      fill = c && c !== "currentColor" ? c : getComputedStyle(canvas).color
    }

    const t0 = performance.now()
    let last = t0
    let lastPush = t0
    let pending = 0
    let raf = 0

    const levelNow = (t: number) => {
      const o = opts.current
      if (o.state === "idle") return 0
      if (o.state === "processing") return clamp01(0.22 + 0.3 * (0.5 + 0.5 * Math.sin(t * 5.2)) * (0.65 + 0.35 * Math.sin(t * 1.3 + 1)))
      if (o.getLevel) return clamp01(o.getLevel() * o.sensitivity)
      if (o.analyser) {
        if (!buf || buf.length !== o.analyser.fftSize) buf = new Float32Array(o.analyser.fftSize)
        return rmsLevel(o.analyser, buf, o.sensitivity)
      }
      return simulatedSpeechLevel(t)
    }

    /** Livelli per barra in modalità static (simmetrica, gravi al centro). */
    const staticTargets = (t: number, out: Float32Array) => {
      const o = opts.current
      const n = out.length
      const half = Math.ceil(n / 2)
      const center = (n - 1) / 2
      if (o.values && o.values.length) {
        for (let i = 0; i < n; i++) out[i] = clamp01(o.values[Math.min(o.values.length - 1, Math.floor((i / n) * o.values.length))] ?? 0)
        return
      }
      for (let i = 0; i < n; i++) {
        const d = Math.abs(i - center) / Math.max(1, center) // 0 al centro, 1 ai bordi
        let v = 0
        if (o.state === "processing") v = 0.18 + 0.32 * (0.5 + 0.5 * Math.sin(t * 4.5 - d * 7)) * (1 - 0.45 * d)
        else if (o.state === "recording") {
          if (o.analyser) {
            const an = o.analyser
            if (!freq || freq.length !== an.frequencyBinCount) freq = new Float32Array(an.frequencyBinCount)
            if (i === 0) an.getFloatFrequencyData(freq)
            const nyq = an.context.sampleRate / 2
            const band = Math.round(d * (half - 1))
            const f0 = 90 * (Math.min(8000, nyq) / 90) ** (band / half)
            const f1 = 90 * (Math.min(8000, nyq) / 90) ** ((band + 1) / half)
            const k0 = Math.floor((f0 / nyq) * freq.length), k1 = Math.max(k0 + 1, Math.ceil((f1 / nyq) * freq.length))
            let m = -Infinity
            for (let k = k0; k < Math.min(k1, freq.length); k++) if (freq[k] > m) m = freq[k]
            v = clamp01(((m + 92) / 64) * o.sensitivity)
          } else {
            const lvl = o.getLevel ? clamp01(o.getLevel() * o.sensitivity) : simulatedSpeechLevel(t)
            const tilt = 1 - 0.55 * d
            v = lvl * tilt * (0.75 + 0.25 * Math.sin(t * 9 + i * 1.7) * Math.sin(t * 3.1 + i))
          }
        }
        out[i] = clamp01(v)
      }
    }

    const targets = new Float32Array(nStatic)
    const radius = (w: number, h: number) => Math.min(barRadius ?? w / 2, w / 2, h / 2)
    const bar = (x: number, h: number, w: number) => {
      const y = (H - h) / 2
      ctx.beginPath()
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, radius(w, h))
      else ctx.rect(x, y, w, h)
      ctx.fill()
    }

    const draw = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const t = (now - t0) / 1000
      if (++colorAge > 30) {
        colorAge = 0
        readColor()
      }
      const st = opts.current.state
      ctx.clearRect(0, 0, W, H)
      ctx.fillStyle = fill
      const pulse = st === "idle" && !reduce ? 0.55 + 0.3 * Math.sin(t * 2.4) : st === "idle" ? 0.6 : 1
      const usable = H * 0.92

      if (mode === "scrolling") {
        pending = Math.max(pending, levelNow(t))
        const interval = reduce ? Math.max(updateInterval, 120) : updateInterval
        // dopo una pausa lunga non ricostruire più barre di quelle visibili
        if (now - lastPush > nScroll * interval) lastPush = now - nScroll * interval
        if (now - lastPush >= interval) {
          while (now - lastPush >= interval) {
            // barre saltate (fotogrammi lenti): campionate al loro istante, non lasciate vuote
            const back = (now - lastPush - interval) / 1000
            hist.push(back > interval / 1000 ? levelNow(t - back) : pending)
            if (hist.length > nScroll) hist.shift()
            lastPush += interval
          }
          pending = 0
        }
        const frac = reduce ? 1 : clamp01((now - lastPush) / interval)
        const n = hist.length
        for (let i = 0; i < n; i++) {
          const x = W - bw - (n - 1 - i) * step + (1 - frac) * step
          if (x > W || x + bw < 0) continue
          const h = Math.max(minBarHeight, hist[i] * usable)
          let a = pulse
          if (fadeEdges) a *= smooth(0, fadeWidth, x)
          ctx.globalAlpha = a
          bar(x, h, bw)
        }
        // linea di base sotto le barre: dà continuità anche nel silenzio
        if (st === "idle") {
          ctx.globalAlpha = pulse * 0.35
          ctx.fillRect(0, H / 2 - 0.5, W, 1)
        }
      } else {
        staticTargets(reduce && st === "processing" ? 0.6 : t, targets)
        const sm = smoothed.current
        const kA = 1 - Math.exp(-dt / 0.045), kR = 1 - Math.exp(-dt / 0.18)
        const total = nStatic * bw + (nStatic - 1) * barGap
        const x0 = (W - total) / 2
        for (let i = 0; i < nStatic; i++) {
          const target = targets[i]
          sm[i] += (target - sm[i]) * (target > sm[i] ? kA : kR)
          const x = x0 + i * (bw + barGap)
          const h = Math.max(minBarHeight, sm[i] * usable)
          let a = pulse
          if (fadeEdges && !barCount) a *= Math.min(smooth(0, fadeWidth * 0.6, x), smooth(0, fadeWidth * 0.6, W - x - bw))
          ctx.globalAlpha = a
          bar(x, h, bw)
        }
      }
      ctx.globalAlpha = 1
    }

    if (!active) {
      readColor()
      draw(performance.now())
      return
    }
    const loop = (now: number) => {
      draw(now)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [size, mode, barWidth, barGap, barRadius, barCount, minBarHeight, updateInterval, fadeEdges, fadeWidth, reduce, active])

  const mm = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`
  const showBadge = showLive && state === "recording"

  return (
    <div
      ref={rootRef}
      data-slot="live-waveform"
      data-state={state}
      className={cn("relative h-16 w-full min-w-0 text-brand", className)}
      {...props}
    >
      <canvas ref={canvasRef} role="img" aria-label={l.states[state]} className="absolute inset-0 size-full" />
      {state !== "idle" && (showBadge || showTime || kbps !== undefined) && (
        <div className="pointer-events-none absolute top-1/2 left-1.5 flex -translate-y-1/2 items-center gap-1.5 rounded-full bg-card py-1 pr-2.5 pl-1 shadow-[0_0_12px_8px_var(--card)]">
          {showBadge && (
            <span className="inline-flex h-5 items-center gap-1.5 rounded-full bg-card/85 px-2 text-[10px] font-bold tracking-[0.06em] text-foreground uppercase shadow-[0_0_0_1px_var(--border),0_2px_6px_-2px_rgb(0_0_0/0.12)] backdrop-blur-sm dark:bg-card/70">
              <span aria-hidden className="relative flex size-1.5">
                <span className="absolute inset-0 rounded-full bg-destructive/70 motion-safe:animate-ping" />
                <span className="relative size-1.5 rounded-full bg-destructive" />
              </span>
              {l.live}
            </span>
          )}
          {showTime && (
            <span role="timer" aria-label={l.elapsed(elapsed)} className="rounded-md bg-card/70 px-1.5 font-mono text-[11px] text-foreground tabular-nums backdrop-blur-sm">
              {mm}
            </span>
          )}
          {kbps !== undefined && state === "recording" && <span className="font-mono text-[10px] text-muted-foreground tabular-nums">{l.kbps(kbps)}</span>}
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {l.states[state]}
      </span>
    </div>
  )
}
