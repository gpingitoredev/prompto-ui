import * as React from "react"
import { Headset, Mic, MicOff, Phone, PhoneOff, Volume2, VolumeX } from "lucide-react"
import { cn } from "@/lib/utils"
import { LiquidOrb, type LiquidOrbState } from "@/components/ui/liquid-orb"

/* ───────────────── Tipi e testi ───────────────── */

export type VoiceCallState = "idle" | "connecting" | "listening" | "speaking" | "ended"

export interface VoiceCallTurn {
  speaker: "agent" | "user"
  text: string
}

export interface VoiceCallLabels {
  title: string
  subtitle: string
  states: Record<VoiceCallState, string>
  muted: string
  start: string
  end: string
  restart: string
  mute: string
  unmute: string
  speakerOff: string
  speakerOn: string
  agent: string
  user: string
  transcript: string
  transcriptEmpty: string
  duration: (time: string) => string
}

export const voiceCallLabelsIt: VoiceCallLabels = {
  title: "Assistenza clienti",
  subtitle: "Tocca per avviare la chat vocale",
  states: {
    idle: "Pronta a rispondere",
    connecting: "Connessione in corso…",
    listening: "In ascolto…",
    speaking: "Sta parlando",
    ended: "Chiamata terminata",
  },
  muted: "Microfono disattivato: l'agente aspetta",
  start: "Avvia chiamata",
  end: "Termina chiamata",
  restart: "Richiama",
  mute: "Disattiva microfono",
  unmute: "Riattiva microfono",
  speakerOff: "Disattiva audio dell'agente",
  speakerOn: "Riattiva audio dell'agente",
  agent: "Sofia",
  user: "Tu",
  transcript: "Trascrizione della chiamata",
  transcriptEmpty: "La trascrizione comparirà qui, parola per parola.",
  duration: (t) => `Durata ${t}`,
}

export const voiceCallScriptIt: VoiceCallTurn[] = [
  { speaker: "agent", text: "Buongiorno, sono Sofia dell'assistenza Prompto. Come posso aiutarti?" },
  { speaker: "user", text: "Ciao, vorrei sapere dove si trova il mio ordine." },
  { speaker: "agent", text: "Certo. Il tuo ordine è partito ieri da Bologna e arriverà giovedì entro le diciotto." },
  { speaker: "user", text: "Perfetto, grazie mille." },
  { speaker: "agent", text: "Di nulla! Ti mando il link di tracciamento via email. Buona giornata." },
]

/* ───────────────── Voce sintetica (Web Audio) ───────────────── */

type Timed = { word: string; start: number; end: number }

const FORMANTS: Record<string, [number, number, number]> = {
  a: [800, 1200, 2500],
  e: [480, 1850, 2550],
  i: [300, 2250, 2950],
  o: [500, 900, 2400],
  u: [330, 800, 2300],
}
const vowelOf = (s: string) => {
  const v = s.normalize("NFD").replace(/[^aeiou]/gi, "").toLowerCase()
  return (v[0] ?? "a") as keyof typeof FORMANTS
}

/** Divide la frase in parole con tempi plausibili (sillabe ≈ gruppi vocalici). */
function timeline(text: string, t0: number, rate = 1): Timed[] {
  const out: Timed[] = []
  let t = t0
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const syl = Math.max(1, (word.match(/[aeiouàèéìòù]+/gi) ?? []).length)
    const dur = (syl * 0.165 + 0.04) / rate
    out.push({ word, start: t, end: t + dur })
    t += dur + 0.05 / rate + (/[,;:]$/.test(word) ? 0.22 : /[.!?]$/.test(word) ? 0.38 : 0) / rate
  }
  return out
}

let noiseCache: AudioBuffer | null = null
function noiseBuffer(ctx: BaseAudioContext) {
  if (noiseCache && noiseCache.sampleRate === ctx.sampleRate) return noiseCache
  const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const d = b.getChannelData(0)
  let seed = 7
  for (let i = 0; i < d.length; i++) {
    seed = (seed * 16807) % 2147483647
    d[i] = (seed / 2147483647) * 2 - 1
  }
  noiseCache = b
  return b
}

/**
 * Sintetizza una "voce" con formanti: sorgente a dente di sega con intonazione e vibrato,
 * tre filtri passa-banda che seguono le vocali di ogni sillaba e fruscii per le consonanti.
 */
function speak(ctx: AudioContext, out: AudioNode, words: Timed[], question: boolean) {
  const start = words[0].start
  const end = words[words.length - 1].end + 0.1
  const src = ctx.createOscillator()
  src.type = "sawtooth"
  const vib = ctx.createOscillator()
  vib.frequency.value = 5.2
  const vibGain = ctx.createGain()
  vibGain.gain.value = 3
  vib.connect(vibGain).connect(src.frequency)
  // Intonazione: lieve declinazione, risalita finale per le domande
  src.frequency.setValueAtTime(218, start)
  src.frequency.linearRampToValueAtTime(question ? 190 : 178, end - 0.3)
  src.frequency.linearRampToValueAtTime(question ? 250 : 165, end)

  const env = ctx.createGain()
  env.gain.value = 0
  const sum = ctx.createGain()
  sum.gain.value = 2.6
  const filters = [0, 1, 2].map((k) => {
    const f = ctx.createBiquadFilter()
    f.type = "bandpass"
    f.Q.value = [7, 11, 14][k]
    const g = ctx.createGain()
    g.gain.value = [1, 0.55, 0.22][k]
    env.connect(f).connect(g).connect(sum)
    return f
  })
  const lp = ctx.createBiquadFilter()
  lp.type = "lowpass"
  lp.frequency.value = 3800
  src.connect(env)
  sum.connect(lp).connect(out)

  const hiss = ctx.createBufferSource()
  hiss.buffer = noiseBuffer(ctx)
  hiss.loop = true
  const hp = ctx.createBiquadFilter()
  hp.type = "highpass"
  hp.frequency.value = 3200
  const hissEnv = ctx.createGain()
  hissEnv.gain.value = 0
  hiss.connect(hp).connect(hissEnv).connect(out)

  for (const w of words) {
    const syllables = w.word.match(/[^aeiouàèéìòù]*[aeiouàèéìòù]+/gi) ?? [w.word]
    const step = (w.end - w.start) / syllables.length
    syllables.forEach((s, i) => {
      const t = w.start + i * step
      const [f1, f2, f3] = FORMANTS[vowelOf(s)]
      filters[0].frequency.setTargetAtTime(f1, t, 0.02)
      filters[1].frequency.setTargetAtTime(f2, t, 0.02)
      filters[2].frequency.setTargetAtTime(f3, t, 0.02)
      env.gain.setTargetAtTime(0.9, t + 0.01, 0.018)
      env.gain.setTargetAtTime(0.6, t + step * 0.5, 0.03)
      env.gain.setTargetAtTime(0.0001, t + step * 0.82, 0.015)
      if (/^[szcfxt]/i.test(s)) {
        hissEnv.gain.setTargetAtTime(0.05, t, 0.008)
        hissEnv.gain.setTargetAtTime(0.0001, t + 0.04, 0.01)
      }
    })
  }
  ;[src, vib, hiss].forEach((n) => {
    n.start(start)
    n.stop(end + 0.2)
  })
  return () => [src, vib, hiss].forEach((n) => { try { n.stop() } catch { /* già fermo */ } })
}

/** Squillo di linea (425 Hz) durante la connessione. */
function ring(ctx: AudioContext, out: AudioNode, t0: number) {
  const o = ctx.createOscillator()
  o.frequency.value = 425
  const g = ctx.createGain()
  g.gain.value = 0
  o.connect(g).connect(out)
  g.gain.setTargetAtTime(0.12, t0, 0.01)
  g.gain.setTargetAtTime(0, t0 + 0.9, 0.02)
  o.start(t0)
  o.stop(t0 + 1.1)
}

/* ───────────────── Componente ───────────────── */

export interface VoiceCallProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Copione simulato: turni alternati di agente e utente */
  script?: VoiceCallTurn[]
  /** Velocità della voce sintetica (default 1) */
  rate?: number
  /** Riproduce l'audio sintetico (default true); l'utente può disattivarlo */
  defaultSound?: boolean
  onStateChange?: (state: VoiceCallState) => void
  /** Diametro dell'orb (default 220) */
  orbSize?: number
  labels?: Partial<VoiceCallLabels>
}

type Line = { speaker: VoiceCallTurn["speaker"]; words: string[]; shown: number }

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

const roundBtn =
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-[background-color,box-shadow,transform,color,opacity] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:active:scale-[0.94] focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-40"

export function VoiceCall({
  script = voiceCallScriptIt,
  rate = 1,
  defaultSound = true,
  onStateChange,
  orbSize = 220,
  labels: labelsProp,
  className,
  ...props
}: VoiceCallProps) {
  const l = { ...voiceCallLabelsIt, ...labelsProp }
  const [state, setStateInner] = React.useState<VoiceCallState>("idle")
  const [muted, setMuted] = React.useState(false)
  const [sound, setSound] = React.useState(defaultSound)
  const [elapsed, setElapsed] = React.useState(0)
  const [lines, setLines] = React.useState<Line[]>([])
  const [analyser, setAnalyser] = React.useState<AnalyserNode | null>(null)

  /** pre: ingresso della voce (misurato dall'analizzatore); out: volume d'uscita */
  const audio = React.useRef<{ ctx: AudioContext; pre: GainNode; out: GainNode; analyser: AnalyserNode } | null>(null)
  const run = React.useRef(0) // id della chiamata in corso: invalida i timer di quelle precedenti
  const timers = React.useRef<number[]>([])
  const stopVoice = React.useRef<(() => void) | null>(null)
  const startedAt = React.useRef(0)
  const live = React.useRef({ muted, state, userLevel: 0 })
  live.current.muted = muted
  live.current.state = state
  const logRef = React.useRef<HTMLDivElement>(null)
  const onStateRef = React.useRef(onStateChange)
  onStateRef.current = onStateChange

  const setState = React.useCallback((s: VoiceCallState) => {
    live.current.state = s
    setStateInner(s)
    onStateRef.current?.(s)
  }, [])

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }
  const later = (fn: () => void, ms: number) => {
    const id = run.current
    timers.current.push(window.setTimeout(() => id === run.current && fn(), ms))
  }

  // Volume dell'agente
  React.useEffect(() => {
    const a = audio.current
    if (a) a.out.gain.setTargetAtTime(sound ? 0.5 : 0, a.ctx.currentTime, 0.03)
  }, [sound])

  // Timer della chiamata
  React.useEffect(() => {
    if (state !== "listening" && state !== "speaking") return
    const id = window.setInterval(() => setElapsed((performance.now() - startedAt.current) / 1000), 250)
    return () => window.clearInterval(id)
  }, [state])

  // Pulizia completa
  React.useEffect(
    () => () => {
      run.current++
      clearTimers()
      stopVoice.current?.()
      audio.current?.ctx.close().catch(() => {})
      audio.current = null
    },
    []
  )

  React.useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  const ensureAudio = () => {
    if (audio.current) return audio.current
    const AC = typeof window !== "undefined" ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) : undefined
    if (!AC) return null
    const ctx = new AC()
    const out = ctx.createGain()
    out.gain.value = sound ? 0.5 : 0
    const an = ctx.createAnalyser()
    an.fftSize = 1024
    an.smoothingTimeConstant = 0.6
    // L'analizzatore misura la voce prima del volume, così l'orb reagisce anche con audio disattivato
    const pre = ctx.createGain()
    pre.connect(an)
    pre.connect(out).connect(ctx.destination)
    audio.current = { ctx, pre, out, analyser: an }
    setAnalyser(an)
    return audio.current
  }

  const playTurn = (index: number) => {
    const turn = script[index]
    if (!turn) {
      later(() => endCall(), 700)
      return
    }
    const words = turn.text.split(/\s+/).filter(Boolean)
    setLines((ls) => [...ls, { speaker: turn.speaker, words, shown: 0 }])
    const reveal = (n: number) =>
      setLines((ls) => ls.map((ln, i) => (i === ls.length - 1 ? { ...ln, shown: n } : ln)))

    if (turn.speaker === "agent") {
      setState("speaking")
      const a = audio.current
      const pre = a?.pre
      const t0 = a ? a.ctx.currentTime + 0.12 : 0
      const timed = timeline(turn.text, t0, rate)
      if (a && pre) stopVoice.current = speak(a.ctx, pre, timed, /\?\s*$/.test(turn.text))
      timed.forEach((w, i) => later(() => reveal(i + 1), (w.start - t0 + 0.12) * 1000))
      const total = (timed[timed.length - 1].end - t0 + 0.12) * 1000
      later(() => playTurn(index + 1), total + 550)
    } else {
      setState("listening")
      // Turno dell'utente: avanza solo con il microfono attivo
      let shown = 0
      const step = () => {
        if (live.current.muted) {
          live.current.userLevel = 0
          later(step, 200)
          return
        }
        shown++
        reveal(shown)
        if (shown < words.length) later(step, 300 / rate + (/[,.!?]$/.test(words[shown - 1]) ? 220 : 0))
        else later(() => playTurn(index + 1), 900)
      }
      later(step, 650)
    }
  }

  const startCall = () => {
    run.current++
    clearTimers()
    stopVoice.current?.()
    setLines([])
    setElapsed(0)
    setMuted(false)
    setState("connecting")
    const a = ensureAudio()
    if (a) {
      a.ctx.resume().catch(() => {})
      ring(a.ctx, a.pre, a.ctx.currentTime + 0.05)
    }
    later(() => {
      startedAt.current = performance.now()
      playTurn(0)
    }, 1500)
  }

  function endCall() {
    run.current++
    clearTimers()
    stopVoice.current?.()
    stopVoice.current = null
    setState("ended")
  }

  // Ampiezza per l'orb: voce sintetica dall'analizzatore, voce dell'utente simulata
  const getAmplitude = React.useCallback(() => {
    const { state: s, muted: m } = live.current
    if (s === "listening") {
      if (m) return 0
      const t = performance.now() / 1000
      return 0.18 + 0.4 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 2.1 + 0.4))
    }
    if (s === "speaking" && analyser) {
      const buf = new Float32Array(analyser.fftSize)
      analyser.getFloatTimeDomainData(buf)
      let sum = 0
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
      return Math.min(1, Math.sqrt(sum / buf.length) * 5)
    }
    if (s === "speaking") {
      const t = performance.now() / 1000
      return 0.3 + 0.45 * Math.abs(Math.sin(t * 7.5) * Math.sin(t * 2.3 + 0.7))
    }
    return 0.05
  }, [analyser])

  const inCall = state === "connecting" || state === "listening" || state === "speaking"
  const orbState: LiquidOrbState =
    state === "speaking" ? "speaking" : state === "listening" ? (muted ? "idle" : "listening") : state === "connecting" ? "thinking" : state === "ended" ? "disconnected" : "idle"
  const statusText = state === "listening" && muted ? l.muted : l.states[state]

  return (
    <div
      role="region"
      aria-label={l.title}
      data-state={state}
      className={cn(
        "flex w-full flex-col items-center overflow-hidden rounded-2xl bg-card text-card-foreground",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        className
      )}
      {...props}
    >
      <style href="prompto-voice-call" precedence="prompto">{`
@keyframes prompto-vc-word{from{opacity:0;filter:blur(4px);transform:translateY(2px)}to{opacity:1;filter:none;transform:none}}
@keyframes prompto-vc-ring{0%{transform:scale(1);opacity:.5}100%{transform:scale(1.55);opacity:0}}
@media (prefers-reduced-motion: reduce){[data-vc-anim]{animation:none!important}}
`}</style>

      {/* Intestazione */}
      <div className="flex w-full items-center gap-3 px-5 pt-5">
        <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand ring-1 ring-inset ring-brand/20">
          <Headset aria-hidden="true" className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[15px] leading-tight font-semibold tracking-[-0.02em]">{l.title}</p>
          <p className="truncate text-xs text-muted-foreground">{inCall || state === "ended" ? l.agent : l.subtitle}</p>
        </div>
        <span
          aria-label={l.duration(fmt(elapsed))}
          className={cn(
            "rounded-full px-2.5 py-1 font-mono text-xs tabular-nums transition-colors",
            state === "listening" || state === "speaking" ? "bg-brand/10 text-brand" : "bg-muted text-muted-foreground"
          )}
        >
          {fmt(elapsed)}
        </span>
      </div>

      {/* Orb: è anche il pulsante d'avvio quando la chiamata è inattiva */}
      <div className="relative mt-2 flex items-center justify-center" style={{ width: orbSize, height: orbSize }}>
        <LiquidOrb state={orbState} getAmplitude={getAmplitude} size={orbSize} decorative />
        {!inCall && (
          <button
            type="button"
            onClick={startCall}
            tabIndex={-1}
            aria-hidden="true"
            className="absolute inset-[14%] cursor-pointer rounded-full outline-none focus-visible:ring-4 focus-visible:ring-brand/30"
          />
        )}
      </div>

      <p aria-live="polite" className={cn("text-sm font-semibold", state === "listening" && !muted ? "text-brand" : "text-foreground/80")}>
        {statusText}
      </p>

      {/* Controlli */}
      <div className="mt-4 flex items-center justify-center gap-4">
        <button
          type="button"
          aria-pressed={muted}
          aria-label={muted ? l.unmute : l.mute}
          title={muted ? l.unmute : l.mute}
          disabled={!inCall}
          onClick={() => setMuted((m) => !m)}
          className={cn(
            roundBtn,
            "size-11 [&_svg]:size-5",
            muted
              ? "bg-destructive/10 text-destructive hover:bg-destructive/15"
              : "bg-muted text-foreground/80 shadow-[inset_0_0_0_1px_var(--border)] hover:bg-accent dark:bg-input/30"
          )}
        >
          {muted ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
        </button>
        <span className="relative">
          {state === "connecting" && (
            <span aria-hidden="true" data-vc-anim className="absolute inset-0 rounded-full bg-brand/40" style={{ animation: "prompto-vc-ring 1.1s ease-out infinite" }} />
          )}
          <button
            type="button"
            onClick={inCall ? endCall : startCall}
            aria-label={inCall ? l.end : state === "ended" ? l.restart : l.start}
            title={inCall ? l.end : state === "ended" ? l.restart : l.start}
            className={cn(
              roundBtn,
              "relative size-16 text-white [&_svg]:size-6",
              "bg-[linear-gradient(to_bottom,rgb(255_255_255/0.16),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(0_0_0/0.15)]",
              inCall
                ? "bg-destructive hover:bg-destructive/90 shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_10px_28px_-10px_var(--destructive)]"
                : "bg-brand text-brand-foreground hover:bg-brand/90 shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_10px_28px_-8px_var(--brand)]"
            )}
          >
            {inCall ? <PhoneOff aria-hidden="true" /> : <Phone aria-hidden="true" />}
          </button>
        </span>
        <button
          type="button"
          aria-pressed={!sound}
          aria-label={sound ? l.speakerOff : l.speakerOn}
          title={sound ? l.speakerOff : l.speakerOn}
          onClick={() => setSound((s) => !s)}
          className={cn(
            roundBtn,
            "size-11 [&_svg]:size-5",
            !sound ? "bg-brand/10 text-brand" : "bg-muted text-foreground/80 shadow-[inset_0_0_0_1px_var(--border)] hover:bg-accent dark:bg-input/30"
          )}
        >
          {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        </button>
      </div>

      {/* Trascrizione live */}
      <div className="mt-5 w-full border-t border-border/70 bg-muted/30 dark:bg-input/10">
        <div
          ref={logRef}
          role="log"
          aria-label={l.transcript}
          aria-live="polite"
          className="flex h-40 flex-col gap-2.5 overflow-y-auto scroll-smooth px-5 py-4 motion-reduce:scroll-auto"
        >
          {lines.length === 0 ? (
            <p className="m-auto text-center text-sm text-muted-foreground">{l.transcriptEmpty}</p>
          ) : (
            lines.map((ln, i) => (
              <p key={i} className={cn("text-sm leading-relaxed", ln.speaker === "user" ? "text-foreground/70" : "text-foreground")}>
                <span className={cn("mr-1.5 text-[11px] font-semibold tracking-wide uppercase", ln.speaker === "agent" ? "text-brand" : "text-muted-foreground")}>
                  {ln.speaker === "agent" ? l.agent : l.user}
                </span>
                {ln.words.slice(0, ln.shown).map((w, k) => (
                  <span key={k} data-vc-anim className="inline-block" style={{ animation: "prompto-vc-word .32s cubic-bezier(.2,.8,.2,1) both" }}>
                    {w}
                    {" "}
                  </span>
                ))}
              </p>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
