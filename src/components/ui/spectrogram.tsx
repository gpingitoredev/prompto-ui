import * as React from "react"
import { Pause, Play, Volume2, VolumeX } from "lucide-react"
import { cn } from "@/lib/utils"

/* ════════════════════════════════════════════════════════════════════════════
   Spettrogramma a scorrimento in tempo reale (Canvas 2D).
   - Ogni fotogramma legge lo spettro in dB (AnalyserNode.getFloatFrequencyData oppure
     una FFT interna sul segnale di prova), lo mappa sulle righe di pixel secondo la scala
     scelta (log / lineare / mel) e scrive una nuova colonna in un ring buffer offscreen.
   - Lo scorrimento è legato al tempo reale (px/s), non al frame rate.
   ════════════════════════════════════════════════════════════════════════════ */

export type SpectrogramColormap = "prompto" | "magma" | "viridis"
export type SpectrogramScale = "log" | "linear" | "mel"
export type SpectrogramMode = "scroll" | "sweep"
export type SpectrogramFftSize = 1024 | 2048 | 4096 | 8192

export interface SpectrogramLabels {
  /** Nome accessibile del grafico */
  region: string
  /** Descrizione accessibile (scala e range) */
  description: (info: { scale: string; min: string; max: string; minDb: number; maxDb: number }) => string
  scales: Record<SpectrogramScale, string>
  pause: string
  resume: string
  listen: string
  mute: string
  paused: string
  running: string
  frequency: string
  hz: string
  db: string
  now: string
  secondsAgo: (s: string) => string
  seconds: (s: string) => string
  loading: string
  noSource: string
  keyboardHint: string
  /** Sezioni del segnale di prova */
  sections: Record<SpectrogramDemoSection, string>
  /** Locale per i numeri */
  locale: string
}

export const spectrogramLabelsIt: SpectrogramLabels = {
  region: "Spettrogramma",
  description: ({ scale, min, max, minDb, maxDb }) =>
    `Spettrogramma in tempo reale, asse frequenze ${scale} da ${min} a ${max}, colori da ${minDb} a ${maxDb} dB. Usa le frecce per leggere frequenza e livello, Spazio per la pausa.`,
  scales: { log: "logaritmica", linear: "lineare", mel: "mel" },
  pause: "Metti in pausa",
  resume: "Riprendi",
  listen: "Ascolta il segnale di prova",
  mute: "Silenzia",
  paused: "In pausa",
  running: "In esecuzione",
  frequency: "Frequenza",
  hz: "Hz",
  db: "dB",
  now: "ora",
  secondsAgo: (s) => `${s} s fa`,
  seconds: (s) => `${s} s`,
  loading: "Genero il segnale di prova…",
  noSource: "Nessuna sorgente audio",
  keyboardHint: "Frecce: esplora · Spazio: pausa",
  sections: {
    glissando: "Glissando sinusoidale",
    chord: "Accordo con armoniche",
    chirp: "Chirp lineare",
    noise: "Rumore rosa a impulsi",
    voice: "Voce sintetica (formanti)",
  },
  locale: "it-IT",
}

/* ───────────────── Utilità condivise ───────────────── */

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

/** Incrementa quando cambia il tema (class/style di <html>). */
function useThemeVersion() {
  const [v, setV] = React.useState(0)
  React.useEffect(() => {
    const mo = new MutationObserver(() => setV((x) => x + 1))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
    return () => mo.disconnect()
  }, [])
  return v
}

/** true se l'elemento è visibile a schermo e la scheda è in primo piano. */
function useActiveView(ref: React.RefObject<HTMLElement | null>) {
  const [inView, setInView] = React.useState(true)
  const [visible, setVisible] = React.useState(true)
  React.useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "64px" })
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

let probe: CanvasRenderingContext2D | null = null
/** Risolve qualsiasi colore CSS (anche oklch) in sRGB 0..255. */
function cssToRgb(color: string): [number, number, number] {
  if (!probe) {
    const c = document.createElement("canvas")
    c.width = c.height = 1
    probe = c.getContext("2d", { willReadFrequently: true })
  }
  if (!probe) return [123, 97, 255]
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = "#7b61ff"
  probe.fillStyle = color
  probe.fillRect(0, 0, 1, 1)
  const d = probe.getImageData(0, 0, 1, 1).data
  return [d[0], d[1], d[2]]
}

/* ───────────────── OKLab (interpolazione percettivamente uniforme) ───────────────── */

type Lab = [number, number, number]
const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

function rgbToOklab([R, G, B]: [number, number, number]): Lab {
  const r = toLin(R / 255), g = toLin(G / 255), b = toLin(B / 255)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function oklabToLinear([L, a, b]: Lab): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

/** OKLab → sRGB con gamut mapping a luminosità e tinta costanti (riduce solo il croma). */
function oklabToRgb(lab: Lab): [number, number, number] {
  const inGamut = (c: [number, number, number]) => c.every((v) => v >= -1e-4 && v <= 1 + 1e-4)
  let lin = oklabToLinear(lab)
  if (!inGamut(lin)) {
    let lo = 0, hi = 1
    for (let i = 0; i < 18; i++) {
      const k = (lo + hi) / 2
      if (inGamut(oklabToLinear([lab[0], lab[1] * k, lab[2] * k]))) lo = k
      else hi = k
    }
    lin = oklabToLinear([lab[0], lab[1] * lo, lab[2] * lo])
  }
  return lin.map((v) => Math.round(255 * toGam(Math.min(1, Math.max(0, v))))) as [number, number, number]
}

const lch = (L: number, C: number, h: number): Lab => [L, C * Math.cos((h * Math.PI) / 180), C * Math.sin((h * Math.PI) / 180)]

const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]

/* Approssimazioni di matplotlib (10 punti campionati, interpolati in OKLab). */
const VIRIDIS = ["#440154", "#482878", "#3e4989", "#31688e", "#26828e", "#1f9e89", "#35b779", "#6ece58", "#b5de2b", "#fde725"]
const MAGMA = ["#000004", "#180f3d", "#440f76", "#721f81", "#9e2f7f", "#cd4071", "#f1605d", "#fd9668", "#feca8d", "#fcfdbf"]

/** Colormap come LUT RGBA di 256 voci. */
export function buildColormap(name: SpectrogramColormap, brand?: string): Uint8ClampedArray {
  let stops: { t: number; lab: Lab }[]
  if (name === "prompto") {
    // inchiostro → indaco → violet (--brand) → rosa → bianco caldo.
    // Le posizioni sono proporzionali alla luminosità OKLab: la rampa di L è esattamente lineare,
    // quindi passi uguali in dB producono passi percepiti uguali.
    const brandLab = rgbToOklab(cssToRgb(brand || "oklch(0.6 0.22 287)"))
    const pts: Lab[] = [
      lch(0.145, 0.012, 285),
      lch(0.29, 0.11, 276),
      lch(0.44, 0.17, 281),
      brandLab,
      lch(Math.max(brandLab[0] + 0.11, 0.72), 0.19, 338),
      lch(0.85, 0.1, 18),
      lch(0.975, 0.03, 78),
    ]
    const L0 = pts[0][0], L1 = pts[pts.length - 1][0]
    stops = pts.map((lab) => ({ t: (lab[0] - L0) / (L1 - L0), lab }))
  } else {
    const list = name === "magma" ? MAGMA : VIRIDIS
    stops = list.map((h, i) => ({ t: i / (list.length - 1), lab: rgbToOklab(hex(h)) }))
  }
  const lut = new Uint8ClampedArray(256 * 4)
  let s = 0
  for (let i = 0; i < 256; i++) {
    const t = i / 255
    while (s < stops.length - 2 && t > stops[s + 1].t) s++
    const a = stops[s], b = stops[s + 1]
    const k = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t || 1)))
    const [r, g, bl] = oklabToRgb([a.lab[0] + (b.lab[0] - a.lab[0]) * k, a.lab[1] + (b.lab[1] - a.lab[1]) * k, a.lab[2] + (b.lab[2] - a.lab[2]) * k])
    lut[i * 4] = r
    lut[i * 4 + 1] = g
    lut[i * 4 + 2] = bl
    lut[i * 4 + 3] = 255
  }
  return lut
}

/* ───────────────── Scale di frequenza ───────────────── */

const hzToMel = (f: number) => 2595 * Math.log10(1 + f / 700)
const melToHz = (m: number) => 700 * (10 ** (m / 2595) - 1)

function makeScale(scale: SpectrogramScale, fmin: number, fmax: number) {
  if (scale === "linear") return { toT: (f: number) => (f - fmin) / (fmax - fmin), toF: (t: number) => fmin + t * (fmax - fmin) }
  if (scale === "mel") {
    const a = hzToMel(fmin), b = hzToMel(fmax)
    return { toT: (f: number) => (hzToMel(f) - a) / (b - a), toF: (t: number) => melToHz(a + t * (b - a)) }
  }
  const lo = Math.max(1, fmin), r = Math.log(fmax / lo)
  return { toT: (f: number) => Math.log(Math.max(f, 1e-6) / lo) / r, toF: (t: number) => lo * Math.exp(t * r) }
}

/* ───────────────── FFT radix-2 (per il segnale di prova) ───────────────── */

function createFft(n: number) {
  const levels = Math.log2(n) | 0
  const rev = new Uint32Array(n)
  for (let i = 0; i < n; i++) {
    let x = i, y = 0
    for (let j = 0; j < levels; j++) {
      y = (y << 1) | (x & 1)
      x >>>= 1
    }
    rev[i] = y
  }
  const cos = new Float32Array(n / 2), sin = new Float32Array(n / 2)
  for (let i = 0; i < n / 2; i++) {
    cos[i] = Math.cos((2 * Math.PI * i) / n)
    sin[i] = Math.sin((2 * Math.PI * i) / n)
  }
  // Finestra di Blackman (α = 0,16), la stessa usata da AnalyserNode
  const win = new Float32Array(n)
  for (let i = 0; i < n; i++) win[i] = 0.42 - 0.5 * Math.cos((2 * Math.PI * i) / n) + 0.08 * Math.cos((4 * Math.PI * i) / n)
  const re = new Float32Array(n), im = new Float32Array(n)
  return {
    n,
    win,
    re,
    im,
    run() {
      for (let i = 0; i < n; i++) {
        const j = rev[i]
        if (j > i) {
          const t = re[i]; re[i] = re[j]; re[j] = t
          const u = im[i]; im[i] = im[j]; im[j] = u
        }
      }
      for (let size = 2; size <= n; size <<= 1) {
        const half = size >> 1, step = n / size
        for (let i = 0; i < n; i += size) {
          for (let j = 0, k = 0; j < half; j++, k += step) {
            const a = i + j, b = a + half
            const tr = re[b] * cos[k] + im[b] * sin[k]
            const ti = im[b] * cos[k] - re[b] * sin[k]
            re[b] = re[a] - tr
            im[b] = im[a] - ti
            re[a] += tr
            im[a] += ti
          }
        }
      }
    },
  }
}

/* ───────────────── Segnale di prova (OfflineAudioContext) ───────────────── */

export type SpectrogramDemoSection = "glissando" | "chord" | "chirp" | "noise" | "voice"

/** Sezioni del segnale di prova, in secondi. */
export const spectrogramDemoSections: { id: SpectrogramDemoSection; start: number; end: number }[] = [
  { id: "glissando", start: 0, end: 2.7 },
  { id: "chord", start: 2.7, end: 5.3 },
  { id: "chirp", start: 5.3, end: 7.3 },
  { id: "noise", start: 7.3, end: 9.1 },
  { id: "voice", start: 9.1, end: 12.6 },
]
const DEMO_DURATION = 12.6

let demoCache: Promise<AudioBuffer> | null = null

/**
 * Genera (una sola volta, poi in cache) 12,6 s di segnale sintetico pensato per lo spettrogramma:
 * glissando sinusoidale, accordo con armoniche, chirp lineare, rumore rosa a impulsi e una
 * "voce" a formanti con vibrato. Funziona senza gesto dell'utente (OfflineAudioContext).
 */
export function renderSpectrogramDemo(sampleRate = 44100): Promise<AudioBuffer> {
  if (demoCache) return demoCache
  const run = async () => {
    const len = Math.round(DEMO_DURATION * sampleRate)
    const ctx = new OfflineAudioContext(1, len, sampleRate)
    const out = ctx.destination
    const env = (g: GainNode, t0: number, t1: number, peak: number, a = 0.04, r = 0.06) => {
      g.gain.setValueAtTime(0, t0)
      g.gain.linearRampToValueAtTime(peak, t0 + a)
      g.gain.setValueAtTime(peak, t1 - r)
      g.gain.linearRampToValueAtTime(0, t1)
    }

    // 1) Glissando sinusoidale: frequenza che oscilla su scala log (≈ 230 Hz ↔ 2,1 kHz)
    {
      const o = ctx.createOscillator(), g = ctx.createGain()
      const curve = new Float32Array(512)
      for (let i = 0; i < curve.length; i++) curve[i] = 700 * 2 ** (1.6 * Math.sin((2 * Math.PI * 1.25 * i) / (curve.length - 1)))
      o.frequency.setValueCurveAtTime(curve, 0.1, 2.4)
      env(g, 0.1, 2.5, 0.5)
      o.connect(g).connect(out)
      o.start(0.1)
      o.stop(2.55)
    }

    // 2) Accordo di La maggiore con 14 armoniche (pila di righe orizzontali), arpeggiato
    {
      const n = 14
      const real = new Float32Array(n + 1), imag = new Float32Array(n + 1)
      for (let k = 1; k <= n; k++) imag[k] = 1 / k ** 1.15
      const wave = ctx.createPeriodicWave(real, imag)
      ;[220, 277.18, 329.63, 440].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain()
        o.setPeriodicWave(wave)
        o.frequency.value = f
        const t0 = 2.85 + i * 0.09
        g.gain.setValueAtTime(0, t0)
        g.gain.linearRampToValueAtTime(0.3, t0 + 0.02)
        g.gain.setTargetAtTime(0.16, t0 + 0.02, 0.4)
        g.gain.setValueAtTime(0.16, 4.75)
        g.gain.linearRampToValueAtTime(0, 5.15)
        o.connect(g).connect(out)
        o.start(t0)
        o.stop(5.2)
      })
    }

    // 3) Chirp lineare 80 Hz → 14 kHz (su asse log disegna una curva esponenziale)
    {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.frequency.setValueAtTime(80, 5.45)
      o.frequency.linearRampToValueAtTime(14000, 7.15)
      env(g, 5.45, 7.15, 0.45, 0.03, 0.03)
      o.connect(g).connect(out)
      o.start(5.45)
      o.stop(7.2)
    }

    // 4) Rumore rosa (filtro di Paul Kellet) a impulsi: bande verticali a energia uniforme per ottava
    {
      const nb = ctx.createBuffer(1, Math.round(0.5 * sampleRate), sampleRate)
      const d = nb.getChannelData(0)
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
      let seed = 1234567
      const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1
      for (let i = 0; i < d.length; i++) {
        const w = rnd()
        b0 = 0.99886 * b0 + w * 0.0555179
        b1 = 0.99332 * b1 + w * 0.0750759
        b2 = 0.969 * b2 + w * 0.153852
        b3 = 0.8665 * b3 + w * 0.3104856
        b4 = 0.55 * b4 + w * 0.5329522
        b5 = -0.7616 * b5 - w * 0.016898
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11
        b6 = w * 0.115926
      }
      ;[
        [7.45, 0.08], [7.72, 0.08], [7.99, 0.08], [8.26, 0.08], [8.55, 0.36],
      ].forEach(([t0, dur]) => {
        const s = ctx.createBufferSource(), g = ctx.createGain()
        s.buffer = nb
        env(g, t0, t0 + dur, 1, 0.004, 0.02)
        s.connect(g).connect(out)
        s.start(t0, Math.random() * 0.1)
        s.stop(t0 + dur + 0.01)
      })
    }

    // 5) "Voce" sintetica: sorgente glottale (dente di sega) con vibrato → 4 formanti in parallelo, vocali a-e-i-o-u
    {
      const t0 = 9.25, t1 = 12.45
      const src = ctx.createOscillator()
      src.type = "sawtooth"
      src.frequency.setValueAtTime(118, t0)
      src.frequency.linearRampToValueAtTime(150, t0 + 1.2)
      src.frequency.linearRampToValueAtTime(132, t0 + 2.2)
      src.frequency.linearRampToValueAtTime(110, t1)
      const lfo = ctx.createOscillator(), depth = ctx.createGain()
      lfo.frequency.value = 5.6
      depth.gain.setValueAtTime(0, t0)
      depth.gain.linearRampToValueAtTime(4.5, t0 + 0.6)
      lfo.connect(depth).connect(src.frequency)
      const tilt = ctx.createBiquadFilter()
      tilt.type = "lowpass"
      tilt.frequency.value = 4200
      src.connect(tilt)
      const vowels: [number, number, number][] = [
        [730, 1090, 2440], [530, 1840, 2480], [270, 2290, 3010], [570, 840, 2410], [300, 870, 2240],
      ]
      const vg = ctx.createGain()
      env(vg, t0, t1, 1, 0.08, 0.2)
      vg.connect(out)
      const q = [7, 11, 14]
      const w = [1, 0.55, 0.32]
      for (let fi = 0; fi < 3; fi++) {
        const bp = ctx.createBiquadFilter(), g = ctx.createGain()
        bp.type = "bandpass"
        bp.Q.value = q[fi]
        g.gain.value = w[fi]
        const seg = (t1 - t0) / vowels.length
        vowels.forEach((v, i) => {
          const ts = t0 + i * seg
          if (i === 0) bp.frequency.setValueAtTime(v[fi], ts)
          else bp.frequency.setTargetAtTime(v[fi], ts - 0.05, 0.05)
        })
        tilt.connect(bp).connect(g).connect(vg)
      }
      const f4 = ctx.createBiquadFilter(), g4 = ctx.createGain()
      f4.type = "bandpass"
      f4.frequency.value = 3500
      f4.Q.value = 10
      g4.gain.value = 0.18
      tilt.connect(f4).connect(g4).connect(vg)
      src.start(t0)
      lfo.start(t0)
      src.stop(t1 + 0.05)
      lfo.stop(t1 + 0.05)
    }

    const buffer = await ctx.startRendering()
    // Normalizza ogni sezione a un picco comune: i livelli delle forme restano confrontabili
    const data = buffer.getChannelData(0)
    const targets: Record<SpectrogramDemoSection, number> = { glissando: 0.5, chord: 0.62, chirp: 0.45, noise: 0.55, voice: 0.6 }
    for (const s of spectrogramDemoSections) {
      const a = Math.floor(s.start * sampleRate), b = Math.min(data.length, Math.floor(s.end * sampleRate))
      let peak = 0
      for (let i = a; i < b; i++) peak = Math.max(peak, Math.abs(data[i]))
      if (peak > 1e-5) {
        const k = targets[s.id] / peak
        for (let i = a; i < b; i++) data[i] *= k
      }
    }
    return buffer
  }
  demoCache = run().catch((e) => {
    demoCache = null
    throw e
  })
  return demoCache
}

/* ───────────────── Motore di disegno ───────────────── */

class SpectrogramEngine {
  ctx: CanvasRenderingContext2D
  off = document.createElement("canvas")
  offCtx: CanvasRenderingContext2D
  W = 1
  H = 1
  dpr = 1
  head = 0
  accum = 0
  store = new Float32Array(1)
  prev = new Float32Array(1)
  cur = new Float32Array(1)
  rowFreq = new Float32Array(1)
  rowA = new Int32Array(1)
  rowB = new Int32Array(1)
  rowK = new Float32Array(1)
  rowMax = new Uint8Array(1)
  spec = new Float32Array(1)
  binCount = 0
  sampleRate = 44100
  lut: Uint8ClampedArray = new Uint8ClampedArray(1024)
  minDb = -100
  maxDb = -20
  scale: SpectrogramScale = "log"
  fmin = 40
  fmax = 16000
  mode: SpectrogramMode = "scroll"
  duration = 8
  grid: number[] = []
  img = new Map<number, ImageData>()

  canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext("2d", { alpha: false })!
    this.offCtx = this.off.getContext("2d", { willReadFrequently: false })!
  }

  get pxPerSec() {
    return this.W / this.duration
  }

  resize(wCss: number, hCss: number, dpr: number) {
    const W = Math.max(1, Math.round(wCss * dpr)), H = Math.max(1, Math.round(hCss * dpr))
    if (W === this.W && H === this.H && dpr === this.dpr) return
    // Conserva l'immagine riscalandola (srotolando il ring buffer)
    const old = document.createElement("canvas")
    old.width = this.W
    old.height = this.H
    const oc = old.getContext("2d")!
    oc.drawImage(this.off, this.head, 0, this.W - this.head, this.H, 0, 0, this.W - this.head, this.H)
    if (this.head > 0) oc.drawImage(this.off, 0, 0, this.head, this.H, this.W - this.head, 0, this.head, this.H)
    const hadImage = this.store.length > 1
    this.W = W
    this.H = H
    this.dpr = dpr
    this.canvas.width = W
    this.canvas.height = H
    this.off.width = W
    this.off.height = H
    this.fillBackground()
    if (hadImage) {
      this.offCtx.imageSmoothingEnabled = true
      this.offCtx.drawImage(old, 0, 0, W, H)
    }
    this.head = 0
    this.store = new Float32Array(W * H).fill(NaN)
    this.prev = new Float32Array(H).fill(this.minDb - 10)
    this.cur = new Float32Array(H)
    this.img.clear()
    this.computeRows()
    this.render()
  }

  configure(o: { binCount: number; sampleRate: number; scale: SpectrogramScale; fmin: number; fmax: number }) {
    const changed = o.binCount !== this.binCount || o.sampleRate !== this.sampleRate || o.scale !== this.scale || o.fmin !== this.fmin || o.fmax !== this.fmax
    if (!changed) return
    const axisChanged = o.scale !== this.scale || o.fmin !== this.fmin || o.fmax !== this.fmax
    Object.assign(this, o)
    if (this.spec.length !== o.binCount) this.spec = new Float32Array(Math.max(1, o.binCount)).fill(-Infinity)
    this.computeRows()
    // Cambiare asse rende incoerente lo storico: si riparte da pulito
    if (axisChanged) this.clear()
  }

  /** Mappa ogni riga di pixel ai bin FFT: interpolazione tra bin vicini se la riga è più stretta di un bin, massimo sui bin coperti altrimenti. */
  computeRows() {
    const H = this.H, n = this.binCount
    this.rowFreq = new Float32Array(H)
    this.rowA = new Int32Array(H)
    this.rowB = new Int32Array(H)
    this.rowK = new Float32Array(H)
    this.rowMax = new Uint8Array(H)
    if (!n) return
    const binHz = this.sampleRate / (2 * n)
    const sc = makeScale(this.scale, this.fmin, this.fmax)
    for (let r = 0; r < H; r++) {
      const fHi = sc.toF(1 - r / H), fLo = sc.toF(1 - (r + 1) / H), fMid = sc.toF(1 - (r + 0.5) / H)
      this.rowFreq[r] = fMid
      const k0 = Math.ceil(fLo / binHz), k1 = Math.floor(fHi / binHz)
      if (k1 - k0 >= 1) {
        this.rowMax[r] = 1
        this.rowA[r] = Math.max(0, Math.min(n - 1, k0))
        this.rowB[r] = Math.max(0, Math.min(n - 1, k1))
      } else {
        const b = Math.min(n - 1, Math.max(0, fMid / binHz))
        const a = Math.floor(b)
        this.rowA[r] = a
        this.rowB[r] = Math.min(n - 1, a + 1)
        this.rowK[r] = b - a
      }
    }
  }

  fillBackground() {
    const l = this.lut
    this.offCtx.fillStyle = `rgb(${l[0]},${l[1]},${l[2]})`
    this.offCtx.fillRect(0, 0, this.W, this.H)
  }

  clear() {
    this.fillBackground()
    this.store.fill(NaN)
    this.prev.fill(this.minDb - 10)
    this.head = 0
    this.render()
  }

  setLut(lut: Uint8ClampedArray) {
    this.lut = lut
    this.repaintAll()
  }

  setRange(minDb: number, maxDb: number) {
    if (minDb === this.minDb && maxDb === this.maxDb) return
    this.minDb = minDb
    this.maxDb = maxDb
    this.repaintAll()
  }

  setMode(mode: SpectrogramMode) {
    if (mode === this.mode) return
    this.mode = mode
    this.render()
  }

  /** Ricolora tutto lo storico (cambio colormap, tema o range dB) senza perderlo. */
  repaintAll() {
    const { W, H, store, lut } = this
    if (store.length !== W * H) return
    const img = new ImageData(W, H)
    const d = img.data
    const span = 255 / (this.maxDb - this.minDb)
    for (let x = 0; x < W; x++) {
      for (let y = 0; y < H; y++) {
        const v = store[x * H + y]
        const c = v !== v ? 0 : Math.max(0, Math.min(255, ((v - this.minDb) * span) | 0)) * 4
        const p = (y * W + x) * 4
        d[p] = lut[c]
        d[p + 1] = lut[c + 1]
        d[p + 2] = lut[c + 2]
        d[p + 3] = 255
      }
    }
    this.offCtx.putImageData(img, 0, 0)
    this.render()
  }

  /** Proietta lo spettro corrente (this.spec) sulle righe di pixel (this.cur). */
  private project() {
    const { H, spec, cur } = this
    for (let r = 0; r < H; r++) {
      let v: number
      if (this.rowMax[r]) {
        v = -Infinity
        for (let k = this.rowA[r]; k <= this.rowB[r]; k++) if (spec[k] > v) v = spec[k]
      } else {
        const a = spec[this.rowA[r]], b = spec[this.rowB[r]]
        const fa = a > -200 ? a : -200, fb = b > -200 ? b : -200
        v = fa + (fb - fa) * this.rowK[r]
      }
      cur[r] = v > -200 ? v : -200
    }
  }

  /**
   * Scrive le colonne maturate nel tempo dt (s). Con `exact` ogni colonna ha la propria FFT,
   * calcolata `back` secondi nel passato: le sweep restano continue anche se i fotogrammi rallentano.
   */
  step(dt: number, read: (out: Float32Array, back: number) => void, exact = false) {
    if (!this.binCount) return
    const { H, cur } = this
    if (!exact) {
      read(this.spec, 0)
      this.project()
    }
    this.accum += dt * this.pxPerSec
    let n = Math.floor(this.accum)
    if (n <= 0) return
    this.accum -= n
    n = Math.min(n, this.W)
    let img = this.img.get(n)
    if (!img) {
      img = new ImageData(n, H)
      this.img.set(n, img)
    }
    const d = img.data, lut = this.lut, prev = this.prev, store = this.store
    const rest = this.accum
    const span = 255 / (this.maxDb - this.minDb)
    for (let c = 0; c < n; c++) {
      const k = (c + 1) / n
      const col = (this.head + c) % this.W
      if (exact) {
        read(this.spec, (n - 1 - c + rest) / this.pxPerSec)
        this.project()
      }
      for (let r = 0; r < H; r++) {
        // Più colonne nello stesso fotogramma: interpolazione temporale tra spettro precedente e attuale
        const v = exact ? cur[r] : prev[r] + (cur[r] - prev[r]) * k
        store[col * H + r] = v
        const ci = Math.max(0, Math.min(255, ((v - this.minDb) * span) | 0)) * 4
        const p = (r * n + c) * 4
        d[p] = lut[ci]
        d[p + 1] = lut[ci + 1]
        d[p + 2] = lut[ci + 2]
        d[p + 3] = 255
      }
    }
    const first = Math.min(n, this.W - this.head)
    this.offCtx.putImageData(img, this.head, 0, 0, 0, first, H)
    if (first < n) this.offCtx.putImageData(img, -first, 0, first, 0, n - first, H)
    this.head = (this.head + n) % this.W
    prev.set(cur)
    this.render()
  }

  render() {
    const { ctx, off, W, H, head } = this
    ctx.imageSmoothingEnabled = false
    if (this.mode === "scroll") {
      ctx.drawImage(off, head, 0, W - head, H, 0, 0, W - head, H)
      if (head > 0) ctx.drawImage(off, 0, 0, head, H, W - head, 0, head, H)
    } else {
      ctx.drawImage(off, 0, 0)
      // cursore di scrittura
      const x = head
      const g = ctx.createLinearGradient(x - 24 * this.dpr, 0, x, 0)
      g.addColorStop(0, "rgba(255,255,255,0)")
      g.addColorStop(1, "rgba(255,255,255,0.14)")
      ctx.fillStyle = g
      ctx.fillRect(x - 24 * this.dpr, 0, 24 * this.dpr, H)
      ctx.fillStyle = "rgba(255,255,255,0.75)"
      ctx.fillRect(x, 0, Math.max(1, this.dpr), H)
    }
    // griglia delle frequenze
    ctx.fillStyle = "rgba(255,255,255,0.07)"
    for (const t of this.grid) {
      const y = Math.round((1 - t) * H)
      ctx.fillRect(0, y, W, Math.max(1, Math.round(this.dpr * 0.75)))
    }
  }

  /** Lettura al punto (CSS px): frequenza, livello e anzianità. */
  sample(x: number, y: number) {
    const xd = Math.max(0, Math.min(this.W - 1, Math.floor(x * this.dpr)))
    const yd = Math.max(0, Math.min(this.H - 1, Math.floor(y * this.dpr)))
    const col = this.mode === "scroll" ? (this.head + xd) % this.W : xd
    const age = this.mode === "scroll" ? (this.W - xd) / this.pxPerSec : ((this.head - xd + this.W) % this.W) / this.pxPerSec
    const db = this.store[col * this.H + yd]
    return { freq: this.rowFreq[yd] ?? 0, db: db !== db ? null : db, age }
  }
}

/* ───────────────── Assi ───────────────── */

const fmtTick = (f: number) => (f >= 1000 ? `${+(f / 1000).toFixed(1)}k` : `${Math.round(f)}`)

function frequencyTicks(scale: SpectrogramScale, fmin: number, fmax: number, h: number) {
  const sc = makeScale(scale, fmin, fmax)
  const minGap = 20
  const chosen: number[] = []
  const tryAdd = (f: number) => {
    if (f < fmin || f > fmax) return
    const y = (1 - sc.toT(f)) * h
    if (y < 7 || y > h - 4) return
    if (chosen.some((c) => Math.abs((1 - sc.toT(c)) * h - y) < minGap)) return
    chosen.push(f)
  }
  if (scale === "linear") {
    const span = fmax - fmin
    const raw = (span * minGap * 1.6) / Math.max(1, h)
    const p = 10 ** Math.floor(Math.log10(raw))
    const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) ?? 10 * p
    for (let f = Math.ceil(fmin / step) * step; f <= fmax; f += step) tryAdd(f)
  } else {
    ;[[100, 1000, 10000], [50, 500, 5000], [200, 2000, 20000], [20, 300, 3000, 15000], [30, 150, 700, 1500, 7000], [400, 4000, 70, 250, 2500]].forEach((g) =>
      g.forEach(tryAdd)
    )
  }
  return chosen.sort((a, b) => a - b).map((f) => ({ f, t: sc.toT(f), label: fmtTick(f) }))
}

/* ───────────────── Componente ───────────────── */

export interface SpectrogramProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** AnalyserNode da cui leggere lo spettro (microfono, player…). */
  analyser?: AnalyserNode | null
  /** "demo" genera internamente un segnale di prova. Default: "analyser" se passato, altrimenti "demo". */
  source?: "analyser" | "demo"
  /** Dimensione FFT (1024–8192). Viene applicata anche all'analyser. Default 4096 */
  fftSize?: SpectrogramFftSize
  /** Range dB mappato sulla colormap. Default −100 / −20 */
  minDecibels?: number
  maxDecibels?: number
  colormap?: SpectrogramColormap
  scale?: SpectrogramScale
  /** Range di frequenze visualizzato (Hz). Default 40 – 16000 (limitato a Nyquist) */
  minFrequency?: number
  maxFrequency?: number
  /** Secondi visibili sull'asse del tempo. Default 8 */
  duration?: number
  /** "scroll" (default) o "sweep" (riscrittura in loco, default con prefers-reduced-motion) */
  mode?: SpectrogramMode
  paused?: boolean
  defaultPaused?: boolean
  onPausedChange?: (paused: boolean) => void
  /** Altezza dell'area del grafico in px. Default 280 */
  height?: number
  showAxes?: boolean
  showLegend?: boolean
  showTooltip?: boolean
  /** Pulsanti pausa/ascolto sovrapposti. Default true */
  showControls?: boolean
  /** Nella demo mostra il nome della sezione corrente. Default true */
  showSection?: boolean
  labels?: Partial<SpectrogramLabels>
}

const NOTE = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"]
function noteOf(f: number) {
  if (f < 16) return ""
  const m = 69 + 12 * Math.log2(f / 440)
  const r = Math.round(m)
  const cents = Math.round((m - r) * 100)
  return `${NOTE[((r % 12) + 12) % 12]}${Math.floor(r / 12) - 1}${cents ? ` ${cents > 0 ? "+" : "−"}${Math.abs(cents)}¢` : ""}`
}

export function Spectrogram({
  analyser,
  source,
  fftSize = 4096,
  minDecibels = -100,
  maxDecibels = -20,
  colormap = "prompto",
  scale = "log",
  minFrequency = 40,
  maxFrequency = 16000,
  duration = 8,
  mode: modeProp,
  paused: pausedProp,
  defaultPaused = false,
  onPausedChange,
  height = 280,
  showAxes = true,
  showLegend = true,
  showTooltip = true,
  showControls = true,
  showSection = true,
  labels: labelsProp,
  className,
  style,
  ...props
}: SpectrogramProps) {
  const l = { ...spectrogramLabelsIt, ...labelsProp, sections: { ...spectrogramLabelsIt.sections, ...labelsProp?.sections } }
  const reduce = useReducedMotion()
  const theme = useThemeVersion()
  const mode: SpectrogramMode = modeProp ?? (reduce ? "sweep" : "scroll")
  const kind: "analyser" | "demo" = source ?? (analyser ? "analyser" : "demo")

  const rootRef = React.useRef<HTMLDivElement>(null)
  const plotRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const engineRef = React.useRef<SpectrogramEngine | null>(null)
  const active = useActiveView(rootRef)

  const [innerPaused, setInnerPaused] = React.useState(defaultPaused)
  const paused = pausedProp ?? innerPaused
  const setPaused = (v: boolean) => {
    if (pausedProp === undefined) setInnerPaused(v)
    onPausedChange?.(v)
    setAnnounce(v ? l.paused : l.running)
  }
  const [announce, setAnnounce] = React.useState("")
  const [size, setSize] = React.useState({ w: 0, h: height })
  const [lutCss, setLutCss] = React.useState("")

  /* ── Segnale di prova ── */
  const [demo, setDemo] = React.useState<AudioBuffer | null>(null)
  const [demoError, setDemoError] = React.useState(false)
  const [section, setSection] = React.useState<SpectrogramDemoSection | null>(null)
  const demoRef = React.useRef({ pos: 0, fft: null as ReturnType<typeof createFft> | null })
  const audioRef = React.useRef<{ ctx: AudioContext; src: AudioBufferSourceNode; t0: number } | null>(null)
  const [audible, setAudible] = React.useState(false)

  React.useEffect(() => {
    if (kind !== "demo" || demo) return
    let alive = true
    renderSpectrogramDemo()
      .then((b) => alive && setDemo(b))
      .catch(() => alive && setDemoError(true))
    return () => {
      alive = false
    }
  }, [kind, demo])

  const stopAudio = React.useCallback(() => {
    const a = audioRef.current
    if (!a) return
    try {
      a.src.stop()
    } catch {
      /* già fermo */
    }
    a.ctx.close().catch(() => {})
    audioRef.current = null
    setAudible(false)
  }, [])

  React.useEffect(() => () => stopAudio(), [stopAudio])
  React.useEffect(() => {
    if (kind !== "demo") stopAudio()
  }, [kind, stopAudio])
  React.useEffect(() => {
    const a = audioRef.current
    if (!a) return
    if (paused || !active) a.ctx.suspend().catch(() => {})
    else a.ctx.resume().catch(() => {})
  }, [paused, active])

  const toggleAudio = () => {
    if (audioRef.current) return stopAudio()
    if (!demo) return
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    const ctx = new Ctor()
    const src = ctx.createBufferSource()
    const g = ctx.createGain()
    g.gain.value = 0.55
    src.buffer = demo
    src.loop = true
    src.connect(g).connect(ctx.destination)
    const offset = (demoRef.current.pos / demo.sampleRate) % demo.duration
    src.start(0, offset)
    audioRef.current = { ctx, src, t0: ctx.currentTime - offset }
    setAudible(true)
    if (paused) setPaused(false)
  }

  /* ── Parametri effettivi ── */
  const sampleRate = kind === "analyser" ? analyser?.context.sampleRate ?? 48000 : demo?.sampleRate ?? 44100
  const nyquist = sampleRate / 2
  const fmax = Math.min(maxFrequency, nyquist)
  const fmin = Math.max(scale === "log" ? 1 : 0, Math.min(minFrequency, fmax - 1))
  const binCount = fftSize / 2
  const hasSource = kind === "demo" ? !!demo : !!analyser

  React.useEffect(() => {
    if (kind === "analyser" && analyser) {
      analyser.fftSize = fftSize
      analyser.smoothingTimeConstant = 0
    }
  }, [kind, analyser, fftSize])

  /* ── Motore ── */
  React.useLayoutEffect(() => {
    if (!canvasRef.current) return
    engineRef.current = new SpectrogramEngine(canvasRef.current)
    return () => {
      engineRef.current = null
    }
  }, [])

  React.useEffect(() => {
    const el = plotRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => {
      const r = e.contentRect
      setSize({ w: Math.round(r.width), h: Math.round(r.height) })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const ticks = React.useMemo(() => frequencyTicks(scale, fmin, fmax, size.h), [scale, fmin, fmax, size.h])

  React.useLayoutEffect(() => {
    const e = engineRef.current
    if (!e || !size.w) return
    e.duration = duration
    e.setMode(mode)
    e.configure({ binCount, sampleRate, scale, fmin, fmax })
    e.resize(size.w, size.h, Math.min(window.devicePixelRatio || 1, 3))
    e.grid = ticks.map((t) => t.t)
    e.render()
  }, [size, binCount, sampleRate, scale, fmin, fmax, duration, mode, ticks])

  React.useLayoutEffect(() => {
    engineRef.current?.setRange(minDecibels, Math.max(minDecibels + 1, maxDecibels))
  }, [minDecibels, maxDecibels])

  React.useLayoutEffect(() => {
    const e = engineRef.current
    if (!e) return
    const brand = rootRef.current ? getComputedStyle(rootRef.current).getPropertyValue("--brand").trim() : ""
    const lut = buildColormap(colormap, brand)
    e.setLut(lut)
    const stops: string[] = []
    for (let i = 0; i <= 16; i++) {
      const k = Math.round((i / 16) * 255) * 4
      stops.push(`rgb(${lut[k]} ${lut[k + 1]} ${lut[k + 2]}) ${(i / 16) * 100}%`)
    }
    setLutCss(`linear-gradient(to top, ${stops.join(",")})`)
  }, [colormap, theme])

  /* ── Lettura del cursore (mouse o tastiera) ── */
  const [cursor, setCursor] = React.useState<{ x: number; y: number } | null>(null)
  const [readout, setReadout] = React.useState<{ freq: number; db: number | null; age: number } | null>(null)
  const cursorRef = React.useRef(cursor)
  cursorRef.current = cursor
  const refreshReadout = React.useCallback(() => {
    const c = cursorRef.current, e = engineRef.current
    setReadout(c && e ? e.sample(c.x, c.y) : null)
  }, [])
  React.useEffect(refreshReadout, [cursor, refreshReadout])

  /* ── Loop di animazione ── */
  const live = React.useRef({ analyser, kind, demo })
  live.current = { analyser, kind, demo }

  React.useEffect(() => {
    const e = engineRef.current
    if (!e || paused || !active || !hasSource) return
    let raf = 0
    let last = performance.now()
    let lastReadout = 0
    let lastSection: SpectrogramDemoSection | null = null
    const st = demoRef.current
    if (!st.fft || st.fft.n !== fftSize) st.fft = createFft(fftSize)
    const fft = st.fft

    const readDemo = (out: Float32Array, back: number) => {
      const buf = live.current.demo
      if (!buf) return out.fill(-Infinity)
      const data = buf.getChannelData(0)
      const len = data.length, n = fft.n
      const start = Math.floor(st.pos - back * buf.sampleRate) - n
      for (let i = 0; i < n; i++) {
        let idx = (start + i) % len
        if (idx < 0) idx += len
        fft.re[i] = data[idx] * fft.win[i]
        fft.im[i] = 0
      }
      fft.run()
      for (let k = 0; k < n / 2; k++) {
        const m = Math.hypot(fft.re[k], fft.im[k]) / n
        out[k] = m > 0 ? 20 * Math.log10(m) : -Infinity
      }
    }

    let prefill = e.head === 0 && e.accum === 0
    const tick = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000)
      last = now
      const cur = live.current
      if (cur.kind === "demo" && cur.demo) {
        const sr = cur.demo.sampleRate, len = cur.demo.length
        const a = audioRef.current
        st.pos = a ? (((a.ctx.currentTime - a.t0) * sr) % len + len) % len : (st.pos + dt * sr) % len
        const t = st.pos / sr
        const s = spectrogramDemoSections.find((x) => t >= x.start && t < x.end)?.id ?? null
        if (s !== lastSection) {
          lastSection = s
          setSection(s)
        }
        // al primo fotogramma riempie subito tutta la finestra visibile
        e.step(prefill ? e.W / e.pxPerSec : dt, readDemo, true)
        prefill = false
      } else if (cur.analyser) {
        const an = cur.analyser
        e.step(dt, (out) => {
          if (out.length === an.frequencyBinCount) an.getFloatFrequencyData(out as Float32Array<ArrayBuffer>)
        })
      }
      if (cursorRef.current && now - lastReadout > 100) {
        lastReadout = now
        refreshReadout()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [paused, active, hasSource, fftSize, refreshReadout])

  /* ── Interazione ── */
  const onPointer = (ev: React.PointerEvent) => {
    if (!showTooltip) return
    const r = ev.currentTarget.getBoundingClientRect()
    setCursor({ x: Math.max(0, Math.min(r.width - 1, ev.clientX - r.left)), y: Math.max(0, Math.min(r.height - 1, ev.clientY - r.top)) })
  }
  const onKey = (ev: React.KeyboardEvent) => {
    if (ev.key === " " || ev.key === "k" || ev.key === "K") {
      ev.preventDefault()
      setPaused(!paused)
      return
    }
    if (ev.key === "Escape") return setCursor(null)
    const step = ev.shiftKey ? 32 : 6
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[ev.key]
    if (!d || !showTooltip) return
    ev.preventDefault()
    setCursor((c) => {
      const b = c ?? { x: size.w - 1, y: size.h / 2 }
      return { x: Math.max(0, Math.min(size.w - 1, b.x + d[0])), y: Math.max(0, Math.min(size.h - 1, b.y + d[1])) }
    })
  }

  const nf = (v: number, d = 0) => v.toLocaleString(l.locale, { maximumFractionDigits: d, minimumFractionDigits: d })
  const fmtFreq = (f: number) => (f >= 1000 ? `${nf(f / 1000, f >= 10000 ? 1 : 2)} kHz` : `${nf(f, f < 100 ? 1 : 0)} ${l.hz}`)

  const pps = size.w / duration
  const timeStep = [0.5, 1, 2, 5, 10, 20, 30].find((s) => s * pps >= 56) ?? 60
  const timeTicks: { x: number; label: string }[] = []
  if (size.w) for (let s = 0; s <= duration + 1e-6; s += timeStep) timeTicks.push({ x: size.w - s * pps, label: s === 0 ? l.now : `−${l.seconds(nf(s, timeStep < 1 ? 1 : 0))}` })

  const desc = l.description({ scale: l.scales[scale], min: fmtFreq(fmin), max: fmtFreq(fmax), minDb: minDecibels, maxDb: maxDecibels })
  const descId = React.useId()

  const iconBtn =
    "inline-flex size-8 cursor-pointer items-center justify-center rounded-[9px] bg-black/35 text-white/85 outline-none ring-1 ring-inset ring-white/12 backdrop-blur-md transition-[background-color,transform,color] duration-150 hover:bg-black/55 hover:text-white motion-safe:active:scale-[0.94] focus-visible:ring-4 focus-visible:ring-brand/40 [&_svg]:size-4"

  const tipLeft = cursor ? (cursor.x > size.w - 150 ? cursor.x - 12 : cursor.x + 12) : 0
  const tipTop = cursor ? Math.min(Math.max(cursor.y - 36, 4), size.h - 76) : 0

  return (
    <div
      ref={rootRef}
      data-slot="spectrogram"
      className={cn("grid w-full select-none gap-x-2 gap-y-1.5 text-[11px] text-muted-foreground", className)}
      style={{
        gridTemplateColumns: `${showAxes ? "2.5rem " : ""}minmax(0,1fr)${showLegend ? " 2.75rem" : ""}`,
        ...style,
      }}
      {...props}
    >
      {/* Asse delle frequenze */}
      {showAxes && (
        <div aria-hidden className="relative font-mono tabular-nums" style={{ height }}>
          <span className="absolute -top-0.5 right-0 font-sans text-[10px] font-semibold tracking-wide text-muted-foreground/80 uppercase">{l.hz}</span>
          {ticks.map((t) => (
            <span key={t.f} className="absolute right-0 flex -translate-y-1/2 items-center gap-1 leading-none" style={{ top: (1 - t.t) * size.h }}>
              {t.label}
              <span className="h-px w-1.5 bg-muted-foreground/50" />
            </span>
          ))}
        </div>
      )}

      {/* Area del grafico */}
      <div
        ref={plotRef}
        role="img"
        tabIndex={0}
        aria-label={l.region}
        aria-describedby={descId}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={(e) => e.pointerType === "mouse" && setCursor(null)}
        onKeyDown={onKey}
        onBlur={() => setCursor(null)}
        className={cn(
          "group/spec relative overflow-hidden rounded-xl bg-[oklch(0.145_0.012_285)] outline-none",
          "shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_1px_2px_rgb(0_0_0/0.06),0_12px_28px_-16px_rgb(0_0_0/0.35)]",
          "focus-visible:shadow-[0_0_0_1px_var(--brand),0_0_0_5px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
          showTooltip && "cursor-crosshair touch-none"
        )}
        style={{ height }}
      >
        <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full [image-rendering:pixelated]" />
        {/* riflesso vetro */}
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-xl bg-[linear-gradient(to_bottom,rgb(255_255_255/0.05),transparent_30%)] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.05)]" />

        {!hasSource && (
          <div className="absolute inset-0 grid place-items-center text-xs font-medium text-white/55">
            {kind === "demo" && !demoError ? (
              <span className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-brand motion-safe:animate-pulse" />
                {l.loading}
              </span>
            ) : (
              l.noSource
            )}
          </div>
        )}

        {kind === "demo" && showSection && section && hasSource && (
          <span
            key={section}
            aria-hidden
            className="pointer-events-none absolute top-2.5 left-2.5 inline-flex h-6 items-center gap-1.5 rounded-full bg-black/35 px-2.5 text-[11px] font-semibold text-white/90 ring-1 ring-inset ring-white/12 backdrop-blur-md motion-safe:animate-in"
          >
            <span className="size-1.5 rounded-full bg-brand shadow-[0_0_8px_var(--brand)]" />
            {l.sections[section]}
          </span>
        )}

        {showControls && (
          <div className="absolute top-2.5 right-2.5 flex gap-1.5">
            {kind === "demo" && (
              <button type="button" disabled={!demo} onClick={toggleAudio} aria-pressed={audible} aria-label={audible ? l.mute : l.listen} title={audible ? l.mute : l.listen} className={cn(iconBtn, audible && "bg-brand/80 text-white ring-white/25 hover:bg-brand")}>
                {audible ? <Volume2 /> : <VolumeX />}
              </button>
            )}
            <button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused} aria-label={paused ? l.resume : l.pause} title={`${paused ? l.resume : l.pause} (Spazio)`} className={iconBtn}>
              {paused ? <Play /> : <Pause />}
            </button>
          </div>
        )}

        {paused && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex h-6 items-center gap-1.5 rounded-full bg-black/40 px-2.5 text-[11px] font-semibold text-white/85 ring-1 ring-inset ring-white/12 backdrop-blur-md">
            <Pause className="size-3" aria-hidden /> {l.paused}
          </span>
        )}

        {/* Mirino e tooltip */}
        {cursor && showTooltip && (
          <>
            <div aria-hidden className="pointer-events-none absolute inset-x-0 h-px bg-white/45 mix-blend-plus-lighter" style={{ top: cursor.y }} />
            <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-white/30 mix-blend-plus-lighter" style={{ left: cursor.x }} />
            <div aria-hidden className="pointer-events-none absolute size-2 -translate-1/2 rounded-full bg-white shadow-[0_0_0_3px_rgb(0_0_0/0.35)]" style={{ left: cursor.x, top: cursor.y }} />
            {readout && (
              <div
                className={cn(
                  "pointer-events-none absolute z-10 min-w-[8.5rem] rounded-xl bg-popover/92 px-3 py-2 text-popover-foreground backdrop-blur-md",
                  "shadow-[0_0_0_1px_var(--border),0_8px_24px_-8px_rgb(0_0_0/0.35)]",
                  cursor.x > size.w - 150 && "-translate-x-full"
                )}
                style={{ left: tipLeft, top: tipTop }}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-[13px] font-semibold tracking-[-0.02em] tabular-nums">{fmtFreq(readout.freq)}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">{noteOf(readout.freq)}</span>
                </div>
                <div className="mt-1 flex items-baseline justify-between gap-3 font-mono text-[11px] tabular-nums">
                  <span className="font-semibold text-brand">{readout.db === null ? "—" : `${nf(readout.db, 1)} ${l.db}`}</span>
                  <span className="text-muted-foreground">{mode === "scroll" ? l.secondsAgo(nf(readout.age, 1)) : l.seconds(nf(readout.age, 1))}</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Legenda dB */}
      {showLegend && (
        <div aria-hidden className="relative flex gap-1.5" style={{ height }}>
          <div className="w-2 shrink-0 rounded-full shadow-[0_0_0_1px_var(--border)]" style={{ background: lutCss }} />
          <div className="relative flex-1 font-mono tabular-nums">
            {[0, 0.25, 0.5, 0.75, 1].map((k) => (
              <span key={k} className="absolute left-0 -translate-y-1/2 leading-none" style={{ top: `${(1 - k) * 100}%`, marginTop: k === 1 ? 5 : k === 0 ? -5 : 0 }}>
                {Math.round(minDecibels + (maxDecibels - minDecibels) * k)}
              </span>
            ))}
          </div>
          <span className="absolute -bottom-5 left-0 font-sans text-[10px] font-semibold tracking-wide uppercase">{l.db}</span>
        </div>
      )}

      {/* Asse del tempo */}
      {showAxes && (
        <>
          <div />
          <div aria-hidden className="relative h-4 font-mono tabular-nums">
            {timeTicks.map((t) => (
              <span key={t.label} className="absolute top-0 flex -translate-x-1/2 flex-col items-center gap-0.5 leading-none" style={{ left: Math.max(14, Math.min(size.w - 12, t.x)) }}>
                <span className="h-1 w-px bg-muted-foreground/50" />
                {mode === "scroll" ? t.label : ""}
              </span>
            ))}
            {mode === "sweep" && <span className="absolute top-1.5 left-0 font-sans text-[10px] opacity-70">↻ {l.seconds(nf(duration))}</span>}
          </div>
          {showLegend && <div />}
        </>
      )}

      <p id={descId} className="sr-only">
        {desc} {l.keyboardHint}
      </p>
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  )
}
