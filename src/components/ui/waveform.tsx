import * as React from "react"
import { cn } from "@/lib/utils"

/* ════════════════════════════════════════════════════════════════════════════
   Waveform statica di un file audio con avanzamento e seek.
   - computePeaks: min/max reali per colonna (tutti i canali), nessuna approssimazione RMS.
   - renderSyntheticTrack: traccia musicale demo generata con OfflineAudioContext (in cache).
   ════════════════════════════════════════════════════════════════════════════ */

export interface WaveformPeaks {
  min: Float32Array
  max: Float32Array
}

/** Calcola n coppie min/max dal buffer (downsampling per colonna, su tutti i canali). */
export function computePeaks(buffer: AudioBuffer, n: number): WaveformPeaks {
  const count = Math.max(1, Math.floor(n))
  const min = new Float32Array(count), max = new Float32Array(count)
  const len = buffer.length
  const chans = Array.from({ length: buffer.numberOfChannels }, (_, c) => buffer.getChannelData(c))
  for (let i = 0; i < count; i++) {
    const a = Math.floor((i * len) / count), b = Math.max(a + 1, Math.floor(((i + 1) * len) / count))
    let lo = 1, hi = -1
    for (const d of chans) {
      for (let j = a; j < b && j < len; j++) {
        const v = d[j]
        if (v < lo) lo = v
        if (v > hi) hi = v
      }
    }
    min[i] = lo > hi ? 0 : lo
    max[i] = lo > hi ? 0 : hi
  }
  return { min, max }
}

/* ───────────────── Traccia sintetica ───────────────── */

const trackCache = new Map<string, Promise<AudioBuffer>>()

export interface SyntheticTrackOptions {
  /** Durata in secondi (20–40). Default 30 */
  duration?: number
  /** BPM. Default 104 */
  bpm?: number
  sampleRate?: number
}

/**
 * Genera una traccia musicale demo (stereo) con OfflineAudioContext: pad, basso, arpeggio,
 * batteria sintetica, con intro, crescendo, drop e finale, così la forma d'onda ha una
 * struttura riconoscibile. Il risultato è in cache e riusabile da altri componenti.
 */
export function renderSyntheticTrack(options: SyntheticTrackOptions = {}): Promise<AudioBuffer> {
  const duration = Math.max(20, Math.min(40, options.duration ?? 30))
  const bpm = options.bpm ?? 104
  const sr = options.sampleRate ?? 44100
  const key = `${duration}|${bpm}|${sr}`
  const hit = trackCache.get(key)
  if (hit) return hit
  const run = async () => {
    const ctx = new OfflineAudioContext(2, Math.round(duration * sr), sr)
    const beat = 60 / bpm
    const bar = beat * 4
    const master = ctx.createGain()
    master.gain.value = 0.8
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.ratio.value = 3
    master.connect(comp).connect(ctx.destination)

    // Sezioni: intro (pad), crescendo (+arp, +hat), drop (tutto), break, finale
    const total = Math.floor(duration / bar)
    const sec = (b: number) => (b < total * 0.18 ? "intro" : b < total * 0.4 ? "build" : b < total * 0.72 ? "drop" : b < total * 0.82 ? "break" : "outro")

    // Accordi: Am – F – C – G (frequenze delle triadi)
    const chords = [
      [220, 261.63, 329.63],
      [174.61, 220, 261.63],
      [261.63, 329.63, 392],
      [196, 246.94, 293.66],
    ]
    const roots = [110, 87.31, 130.81, 98]

    let seed = 42
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296
    const noise = ctx.createBuffer(1, sr, sr)
    const nd = noise.getChannelData(0)
    for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1

    const panner = (p: number) => {
      const s = ctx.createStereoPanner()
      s.pan.value = p
      s.connect(master)
      return s
    }
    const padBus = ctx.createBiquadFilter()
    padBus.type = "lowpass"
    padBus.frequency.value = 1400
    padBus.connect(master)

    for (let b = 0; b < total; b++) {
      const t = b * bar
      const s = sec(b)
      const ch = chords[b % 4]
      const fadeOut = s === "outro" ? Math.max(0.15, 1 - (b - total * 0.82) / (total * 0.18)) : 1

      // Pad (dente di sega con leggero detune)
      ch.forEach((f, i) => {
        ;[-6, 6].forEach((det) => {
          const o = ctx.createOscillator(), g = ctx.createGain()
          o.type = "sawtooth"
          o.frequency.value = f
          o.detune.value = det
          const lvl = (s === "drop" ? 0.05 : 0.065) * fadeOut
          g.gain.setValueAtTime(0, t)
          g.gain.linearRampToValueAtTime(lvl, t + 0.4)
          g.gain.setValueAtTime(lvl, t + bar - 0.2)
          g.gain.linearRampToValueAtTime(0, t + bar + 0.05)
          o.connect(g).connect(padBus)
          o.start(t + i * 0.01)
          o.stop(t + bar + 0.1)
        })
      })

      if (s === "intro") continue

      // Basso: ottavi sulla fondamentale
      if (s !== "break") {
        for (let k = 0; k < 8; k++) {
          const tt = t + k * (beat / 2)
          const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter()
          o.type = "square"
          o.frequency.value = roots[b % 4] * (k === 6 ? 1.5 : 1)
          lp.type = "lowpass"
          lp.frequency.setValueAtTime(900, tt)
          lp.frequency.exponentialRampToValueAtTime(180, tt + 0.2)
          g.gain.setValueAtTime(0.0001, tt)
          g.gain.exponentialRampToValueAtTime(0.22 * fadeOut, tt + 0.01)
          g.gain.exponentialRampToValueAtTime(0.0001, tt + beat / 2 - 0.02)
          o.connect(lp).connect(g).connect(master)
          o.start(tt)
          o.stop(tt + beat / 2)
        }
      }

      // Arpeggio a sedicesimi, panning alternato
      for (let k = 0; k < 16; k++) {
        const tt = t + k * (beat / 4)
        const f = ch[k % 3] * (k % 8 >= 4 ? 2 : 1) * 2
        const o = ctx.createOscillator(), g = ctx.createGain()
        o.type = "triangle"
        o.frequency.value = f
        const lvl = (s === "build" ? 0.05 + 0.08 * ((b - total * 0.18) / (total * 0.22)) : 0.1) * fadeOut
        g.gain.setValueAtTime(0.0001, tt)
        g.gain.exponentialRampToValueAtTime(Math.max(0.001, lvl), tt + 0.005)
        g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.18)
        o.connect(g).connect(panner(k % 2 ? 0.45 : -0.45))
        o.start(tt)
        o.stop(tt + 0.2)
      }

      // Batteria
      for (let k = 0; k < 4; k++) {
        const tt = t + k * beat
        if (s === "drop" || s === "outro" || (s === "build" && b >= total * 0.3)) {
          // cassa: sinusoide con pitch drop
          const o = ctx.createOscillator(), g = ctx.createGain()
          o.frequency.setValueAtTime(150, tt)
          o.frequency.exponentialRampToValueAtTime(45, tt + 0.12)
          g.gain.setValueAtTime(0.9 * fadeOut, tt)
          g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.35)
          o.connect(g).connect(master)
          o.start(tt)
          o.stop(tt + 0.4)
        }
        if ((s === "drop" || s === "outro") && k % 2 === 1) {
          // rullante: rumore filtrato
          const n = ctx.createBufferSource(), g = ctx.createGain(), bp = ctx.createBiquadFilter()
          n.buffer = noise
          bp.type = "bandpass"
          bp.frequency.value = 1800
          bp.Q.value = 0.8
          g.gain.setValueAtTime(0.5 * fadeOut, tt)
          g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.18)
          n.connect(bp).connect(g).connect(master)
          n.start(tt, rnd() * 0.5)
          n.stop(tt + 0.2)
        }
        if (s !== "break") {
          // charleston in ottavi
          for (const off of [0, beat / 2]) {
            const n = ctx.createBufferSource(), g = ctx.createGain(), hp = ctx.createBiquadFilter()
            n.buffer = noise
            hp.type = "highpass"
            hp.frequency.value = 7000
            g.gain.setValueAtTime((off ? 0.12 : 0.18) * fadeOut, tt + off)
            g.gain.exponentialRampToValueAtTime(0.0001, tt + off + 0.05)
            n.connect(hp).connect(g).connect(panner(0.25))
            n.start(tt + off, rnd() * 0.5)
            n.stop(tt + off + 0.06)
          }
        }
      }
    }

    const buffer = await ctx.startRendering()
    // Normalizza a −1 dBFS
    let peak = 0
    for (let c = 0; c < buffer.numberOfChannels; c++) {
      const d = buffer.getChannelData(c)
      for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]))
    }
    const k = peak > 0 ? 0.89 / peak : 1
    for (let c = 0; c < buffer.numberOfChannels; c++) {
      const d = buffer.getChannelData(c)
      for (let i = 0; i < d.length; i++) d[i] *= k
    }
    return buffer
  }
  const p = run().catch((e) => {
    trackCache.delete(key)
    throw e
  })
  trackCache.set(key, p)
  return p
}

/* ───────────────── Componente ───────────────── */

export interface WaveformLabels {
  /** Nome accessibile dello slider */
  seek: string
  /** aria-valuetext: "1:23 di 3:45" */
  valueText: (current: string, total: string) => string
  loading: string
}

export const waveformLabelsIt: WaveformLabels = {
  seek: "Posizione di riproduzione",
  valueText: (c, t) => `${c} di ${t}`,
  loading: "Caricamento della forma d'onda…",
}

export function formatAudioTime(s: number) {
  if (!isFinite(s) || s < 0) s = 0
  const m = Math.floor(s / 60)
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`
}

function useThemeVersion() {
  const [v, setV] = React.useState(0)
  React.useEffect(() => {
    const mo = new MutationObserver(() => setV((x) => x + 1))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
    return () => mo.disconnect()
  }, [])
  return v
}

export interface WaveformProps extends Omit<React.ComponentProps<"div">, "children" | "onChange"> {
  /** Buffer audio da cui calcolare i picchi */
  buffer?: AudioBuffer | null
  /** In alternativa, picchi già calcolati (serve anche duration) */
  peaks?: WaveformPeaks
  /** Durata in secondi (default: buffer.duration) */
  duration?: number
  /** Tempo corrente in secondi */
  currentTime?: number
  /** Chiamata durante il seek (clic, trascinamento, tastiera) */
  onSeek?: (time: number) => void
  /** Inizio e fine del trascinamento */
  onSeekStart?: () => void
  onSeekEnd?: (time: number) => void
  /** Larghezza barra e spazio in px. Default 2 / 1 */
  barWidth?: number
  barGap?: number
  barRadius?: number
  /** Scala i picchi al massimo della traccia. Default true */
  normalize?: boolean
  /** Altezza in px. Default 72 */
  height?: number
  /** Passo in secondi per le frecce. Default 5 */
  keyboardStep?: number
  disabled?: boolean
  labels?: Partial<WaveformLabels>
}

export function Waveform({
  buffer,
  peaks: peaksProp,
  duration: durationProp,
  currentTime = 0,
  onSeek,
  onSeekStart,
  onSeekEnd,
  barWidth = 2,
  barGap = 1,
  barRadius,
  normalize = true,
  height = 72,
  keyboardStep = 5,
  disabled = false,
  labels: labelsProp,
  className,
  style,
  ...props
}: WaveformProps) {
  const l = { ...waveformLabelsIt, ...labelsProp }
  const theme = useThemeVersion()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [width, setWidth] = React.useState(0)
  const [hover, setHover] = React.useState<number | null>(null)
  const [dragging, setDragging] = React.useState(false)
  const duration = durationProp ?? buffer?.duration ?? 0

  React.useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const step = barWidth + barGap
  const bars = Math.max(1, Math.floor((width + barGap) / step))

  // Picchi per barra: dal buffer (min/max reali) o ricampionando quelli passati
  const peaks = React.useMemo<WaveformPeaks | null>(() => {
    if (!width) return null
    let p: WaveformPeaks | null = null
    if (buffer) p = computePeaks(buffer, bars)
    else if (peaksProp) {
      const src = peaksProp, n = src.min.length
      p = { min: new Float32Array(bars), max: new Float32Array(bars) }
      for (let i = 0; i < bars; i++) {
        const a = Math.floor((i * n) / bars), b = Math.max(a + 1, Math.floor(((i + 1) * n) / bars))
        let lo = 1, hi = -1
        for (let j = a; j < b && j < n; j++) {
          lo = Math.min(lo, src.min[j])
          hi = Math.max(hi, src.max[j])
        }
        p.min[i] = lo > hi ? 0 : lo
        p.max[i] = lo > hi ? 0 : hi
      }
    }
    if (p && normalize) {
      let m = 0
      for (let i = 0; i < bars; i++) m = Math.max(m, Math.abs(p.min[i]), Math.abs(p.max[i]))
      if (m > 0) for (let i = 0; i < bars; i++) {
        p.min[i] /= m
        p.max[i] /= m
      }
    }
    return p
  }, [buffer, peaksProp, bars, width, normalize])

  const progress = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !width) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 3)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    const cs = getComputedStyle(canvas)
    const brand = cs.getPropertyValue("--brand").trim() || "#7b61ff"
    const muted = cs.getPropertyValue("--muted-foreground").trim() || "#888"
    const mid = height / 2
    const usable = height / 2 - 1
    const minH = Math.max(1.5, barWidth * 0.75)

    const shape = () => {
      ctx.beginPath()
      for (let i = 0; i < bars; i++) {
        const x = i * step
        let top: number, bot: number
        if (peaks) {
          top = mid - Math.max(0, peaks.max[i]) * usable
          bot = mid - Math.min(0, peaks.min[i]) * usable
        } else {
          // segnaposto durante il caricamento: barre basse uniformi
          top = mid - 1.5
          bot = mid + 1.5
        }
        if (bot - top < minH) {
          const c = (top + bot) / 2
          top = c - minH / 2
          bot = c + minH / 2
        }
        const r = Math.min(barRadius ?? barWidth / 2, barWidth / 2, (bot - top) / 2)
        if (ctx.roundRect) ctx.roundRect(x, top, barWidth, bot - top, r)
        else ctx.rect(x, top, barWidth, bot - top)
      }
    }

    const px = progress * width
    const hx = hover !== null ? hover * width : null
    // parte non riprodotta
    ctx.globalAlpha = 0.32
    ctx.fillStyle = muted
    shape()
    ctx.fill()
    // anteprima di hover (tra avanzamento e cursore)
    if (hx !== null && Math.abs(hx - px) > 1) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(Math.min(px, hx), 0, Math.abs(hx - px), height)
      ctx.clip()
      ctx.globalAlpha = 0.4
      ctx.fillStyle = brand
      shape()
      ctx.fill()
      ctx.restore()
    }
    // parte riprodotta (la barra di confine viene tagliata: avanzamento continuo)
    if (px > 0) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, px, height)
      ctx.clip()
      ctx.globalAlpha = 1
      ctx.fillStyle = brand
      shape()
      ctx.fill()
      ctx.restore()
    }
    ctx.globalAlpha = 1
  }, [peaks, width, height, bars, step, barWidth, barRadius, progress, hover, theme])

  const timeAt = (clientX: number) => {
    const r = rootRef.current!.getBoundingClientRect()
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width))
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (disabled || !duration || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    onSeekStart?.()
    onSeek?.(timeAt(e.clientX) * duration)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (disabled || !duration) return
    const f = timeAt(e.clientX)
    if (e.pointerType === "mouse" || dragging) setHover(f)
    if (dragging) onSeek?.(f * duration)
  }
  const onPointerUp = (e: React.PointerEvent) => {
    if (!dragging) return
    setDragging(false)
    if (e.pointerType !== "mouse") setHover(null)
    onSeekEnd?.(timeAt(e.clientX) * duration)
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (disabled || !duration) return
    const map: Record<string, number> = {
      ArrowRight: currentTime + keyboardStep,
      ArrowUp: currentTime + keyboardStep,
      ArrowLeft: currentTime - keyboardStep,
      ArrowDown: currentTime - keyboardStep,
      PageUp: currentTime + duration / 10,
      PageDown: currentTime - duration / 10,
      Home: 0,
      End: duration,
    }
    if (!(e.key in map)) return
    e.preventDefault()
    const t = Math.min(duration, Math.max(0, map[e.key]))
    onSeek?.(t)
    onSeekEnd?.(t)
  }

  const hoverTime = hover !== null ? hover * duration : null

  return (
    <div
      ref={rootRef}
      data-slot="waveform"
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={l.seek}
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(currentTime)}
      aria-valuetext={peaks || duration ? l.valueText(formatAudioTime(currentTime), formatAudioTime(duration)) : l.loading}
      aria-disabled={disabled || undefined}
      aria-busy={!peaks || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={(e) => e.pointerType === "mouse" && !dragging && setHover(null)}
      onKeyDown={onKeyDown}
      className={cn(
        "group/wave relative w-full touch-none rounded-lg outline-none select-none",
        "focus-visible:ring-4 focus-visible:ring-brand/25",
        disabled ? "cursor-not-allowed opacity-50" : duration ? "cursor-pointer" : "cursor-progress",
        className
      )}
      style={{ height, ...style }}
      {...props}
    >
      <canvas ref={canvasRef} aria-hidden className={cn("absolute inset-0 size-full transition-opacity duration-300", !peaks && "opacity-60 motion-safe:animate-pulse")} />
      {/* cursore di riproduzione */}
      {duration > 0 && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-brand opacity-0 shadow-[0_0_8px_var(--brand)] transition-opacity duration-150",
            "group-hover/wave:opacity-100 group-focus-visible/wave:opacity-100",
            dragging && "opacity-100"
          )}
          style={{ left: `${progress * 100}%` }}
        />
      )}
      {/* tempo al passaggio */}
      {hoverTime !== null && duration > 0 && (
        <>
          <span aria-hidden className="pointer-events-none absolute inset-y-1 w-px bg-foreground/35" style={{ left: `${(hover ?? 0) * 100}%` }} />
          <span
            aria-hidden
            className="pointer-events-none absolute -top-7 z-10 -translate-x-1/2 rounded-md bg-popover px-1.5 py-0.5 font-mono text-[11px] text-popover-foreground tabular-nums shadow-[0_0_0_1px_var(--border),0_4px_12px_-4px_rgb(0_0_0/0.25)]"
            style={{ left: `clamp(1.25rem, ${(hover ?? 0) * 100}%, calc(100% - 1.25rem))` }}
          >
            {formatAudioTime(hoverTime)}
          </span>
        </>
      )}
    </div>
  )
}
