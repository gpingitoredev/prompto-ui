import * as React from "react"
import { Mic, MicOff, Phone, PhoneOff, Volume2, VolumeX } from "lucide-react"
import { cn } from "@/lib/utils"
import { LiquidOrb, type LiquidOrbState } from "@/components/ui/liquid-orb"

/* ───────────────── Tipi e testi ───────────────── */

export type AgentCallStatus = "idle" | "connecting" | "listening" | "thinking" | "speaking"

export interface AgentOrbTurn {
  role: "agent" | "user"
  text: string
}

export interface AgentOrbLabels {
  /** Sottotitolo della card */
  title: string
  status: Record<AgentCallStatus, string>
  micMuted: string
  start: string
  end: string
  mute: string
  unmute: string
  speakerOff: string
  speakerOn: string
  you: string
  /** Nome accessibile della card, riceve il nome dell'agente */
  region: (name: string) => string
  /** Testo del timer per gli screen reader, es. "Durata 1 minuto e 5 secondi" */
  duration: (minutes: number, seconds: number) => string
  /** Riepilogo dopo la fine della chiamata */
  ended: (time: string) => string
}

export const agentOrbLabelsIt: AgentOrbLabels = {
  title: "Assistente vocale",
  status: {
    idle: "Tocca per parlare",
    connecting: "Connessione…",
    listening: "In ascolto…",
    thinking: "Sto pensando…",
    speaking: "Sta parlando",
  },
  micMuted: "Microfono disattivato",
  start: "Avvia chiamata",
  end: "Termina chiamata",
  mute: "Disattiva microfono",
  unmute: "Riattiva microfono",
  speakerOff: "Disattiva audio",
  speakerOn: "Riattiva audio",
  you: "Tu",
  region: (name) => `Chiamata con ${name}`,
  duration: (m, s) => `Durata ${m > 0 ? `${m} ${m === 1 ? "minuto" : "minuti"} e ` : ""}${s} ${s === 1 ? "secondo" : "secondi"}`,
  ended: (time) => `Chiamata terminata · ${time}`,
}

export const agentOrbScriptIt: AgentOrbTurn[] = [
  { role: "agent", text: "Ciao, sono Aurora. Come posso aiutarti oggi?" },
  { role: "user", text: "Vorrei spostare la prenotazione di venerdì a sabato sera." },
  { role: "agent", text: "Certo. Sabato alle venti c'è un tavolo per due vicino alla finestra. Lo confermo?" },
  { role: "user", text: "Sì, perfetto, grazie." },
  { role: "agent", text: "Fatto! Ti ho inviato la conferma via email. Serve altro?" },
]

/* ───────────────── Voce sintetica (Web Audio) ───────────────── */

const VOWELS = [
  [750, 1300, 2500], // a
  [450, 1900, 2500], // e
  [300, 2300, 3000], // i
  [480, 900, 2500], // o
  [320, 800, 2400], // u
]

/**
 * Programma una "voce" sintetica: dente di sega con vibrato, tre formanti (BiquadFilter passa-banda)
 * che cambiano vocale a ogni sillaba, inviluppo a parole e frasi e brevi soffi di consonante.
 * Restituisce una funzione che interrompe subito la voce.
 */
export function synthesizeVoice(ctx: AudioContext, out: AudioNode, { duration, pitch = 210, seed = 1 }: { duration: number; pitch?: number; seed?: number }) {
  let s = Math.max(1, Math.floor(seed * 9973)) % 2147483647
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const t0 = ctx.currentTime + 0.04
  const end = t0 + duration

  const src = ctx.createOscillator()
  src.type = "sawtooth"
  const vib = ctx.createOscillator()
  const vibDepth = ctx.createGain()
  vib.frequency.value = 5.4
  vibDepth.gain.value = pitch * 0.012
  vib.connect(vibDepth).connect(src.frequency)

  const sum = ctx.createGain()
  const env = ctx.createGain()
  env.gain.value = 0
  const soften = ctx.createBiquadFilter()
  soften.type = "lowpass"
  soften.frequency.value = 3800
  const filters = [0, 1, 2].map((i) => {
    const f = ctx.createBiquadFilter()
    f.type = "bandpass"
    f.Q.value = [7, 11, 14][i]
    const g = ctx.createGain()
    g.gain.value = [1, 0.55, 0.25][i]
    src.connect(f).connect(g).connect(sum)
    return f
  })
  sum.connect(soften).connect(env).connect(out)

  // Rumore per le consonanti
  const noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate)
  const data = noiseBuf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = rnd() * 2 - 1
  const noise = ctx.createBufferSource()
  noise.buffer = noiseBuf
  noise.loop = true
  const hiss = ctx.createBiquadFilter()
  hiss.type = "bandpass"
  hiss.frequency.value = 4200
  hiss.Q.value = 1.2
  const hissEnv = ctx.createGain()
  hissEnv.gain.value = 0
  noise.connect(hiss).connect(hissEnv).connect(out)

  let t = t0
  while (t < end - 0.25) {
    const words = 2 + Math.floor(rnd() * 4)
    for (let w = 0; w < words && t < end - 0.25; w++) {
      const syll = 1 + Math.floor(rnd() * 3)
      for (let k = 0; k < syll; k++) {
        const d = 0.11 + rnd() * 0.12
        const v = VOWELS[Math.floor(rnd() * VOWELS.length)]
        filters.forEach((f, i) => f.frequency.setTargetAtTime(v[i] * (pitch / 210) ** 0.25, t, 0.022))
        const decl = (t - t0) / duration
        src.frequency.setTargetAtTime(pitch * (1.06 - decl * 0.18) + (rnd() - 0.5) * pitch * 0.14, t, 0.035)
        if (rnd() < 0.45) {
          hissEnv.gain.setTargetAtTime(0.05, t, 0.005)
          hissEnv.gain.setTargetAtTime(0, t + 0.035, 0.012)
        }
        env.gain.setTargetAtTime(0.5 + rnd() * 0.35, t + 0.02, 0.016)
        env.gain.setTargetAtTime(0.07, t + d * 0.78, 0.028)
        t += d
      }
      env.gain.setTargetAtTime(0, t, 0.025)
      t += 0.07 + rnd() * 0.09
    }
    t += 0.22 + rnd() * 0.18
  }
  env.gain.setTargetAtTime(0, Math.min(t, end), 0.04)

  const nodes = [src, vib, noise]
  nodes.forEach((n) => {
    n.start(t0)
    n.stop(end + 0.2)
  })
  return () => {
    try {
      env.gain.cancelScheduledValues(ctx.currentTime)
      env.gain.setTargetAtTime(0, ctx.currentTime, 0.02)
      hissEnv.gain.cancelScheduledValues(ctx.currentTime)
      hissEnv.gain.value = 0
      nodes.forEach((n) => n.stop(ctx.currentTime + 0.1))
    } catch {
      /* già fermata */
    }
  }
}

/** Ampiezza simulata di chi parla al microfono: sillabe e pause deterministiche. */
const userSpeech = (t: number) => {
  const words = Math.sin(t * 1.9) * Math.sin(t * 0.7 + 1.2) > -0.35 ? 1 : 0.1
  return words * (0.2 + 0.55 * Math.abs(Math.sin(t * 6.8) * Math.sin(t * 2.6 + 0.4)))
}

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`

/* ───────────────── Componente ───────────────── */

export interface AgentOrbProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Nome dell'agente (default "Aurora") */
  name?: string
  /** Sottotitolo sotto il nome (default labels.title) */
  subtitle?: string
  /** Copione della conversazione simulata */
  script?: AgentOrbTurn[]
  /** Stato controllato: se presente la simulazione è disattivata e l'audio arriva da `analyser`/`getAmplitude` */
  status?: AgentCallStatus
  onStatusChange?: (status: AgentCallStatus) => void
  onCallStart?: () => void
  /** Chiamato alla fine con la durata in secondi */
  onCallEnd?: (seconds: number) => void
  muted?: boolean
  defaultMuted?: boolean
  onMutedChange?: (muted: boolean) => void
  /** Analizzatore dell'audio in uscita (modalità controllata) */
  analyser?: AnalyserNode | null
  /** Ampiezza per fotogramma (modalità controllata) */
  getAmplitude?: () => number
  /** Riproduce la voce sintetica nella simulazione (default true) */
  sound?: boolean
  /** Diametro dell'orb (default 200) */
  orbSize?: number
  labels?: Partial<AgentOrbLabels>
}

interface Phase {
  kind: "speaking" | "listening" | "thinking"
  text: string
}

export function AgentOrb({
  name = "Aurora",
  subtitle,
  script = agentOrbScriptIt,
  status: statusProp,
  onStatusChange,
  onCallStart,
  onCallEnd,
  muted: mutedProp,
  defaultMuted = false,
  onMutedChange,
  analyser: analyserProp,
  getAmplitude: getAmplitudeProp,
  sound = true,
  orbSize = 200,
  labels,
  className,
  ...props
}: AgentOrbProps) {
  const l = { ...agentOrbLabelsIt, ...labels, status: { ...agentOrbLabelsIt.status, ...labels?.status } }
  const controlled = statusProp !== undefined
  const [innerStatus, setInnerStatus] = React.useState<AgentCallStatus>("idle")
  const status = statusProp ?? innerStatus
  const [innerMuted, setInnerMuted] = React.useState(defaultMuted)
  const muted = mutedProp ?? innerMuted
  const [speakerOff, setSpeakerOff] = React.useState(false)
  const [step, setStep] = React.useState(0)
  const [caption, setCaption] = React.useState<{ who: "agent" | "user"; text: string } | null>(null)
  const [elapsed, setElapsed] = React.useState(0)
  const [lastDuration, setLastDuration] = React.useState<number | null>(null)
  const [simAnalyser, setSimAnalyser] = React.useState<AnalyserNode | null>(null)
  const inCall = status !== "idle"

  const audio = React.useRef<{ ctx: AudioContext; analyser: AnalyserNode; out: GainNode } | null>(null)
  const mutedRef = React.useRef(muted)
  mutedRef.current = muted
  const userClock = React.useRef(0)
  const elapsedRef = React.useRef(0)
  elapsedRef.current = elapsed

  const setStatus = React.useCallback(
    (s: AgentCallStatus) => {
      if (!controlled) setInnerStatus(s)
      onStatusChange?.(s)
    },
    [controlled, onStatusChange]
  )

  const phases = React.useMemo<Phase[]>(
    () => script.flatMap((t): Phase[] => (t.role === "agent" ? [{ kind: "speaking", text: t.text }] : [{ kind: "listening", text: t.text }, { kind: "thinking", text: "" }])),
    [script]
  )

  const closeAudio = () => {
    const a = audio.current
    audio.current = null
    setSimAnalyser(null)
    if (a) void a.ctx.close().catch(() => {})
  }
  React.useEffect(() => closeAudio, [])

  React.useEffect(() => {
    if (audio.current) audio.current.out.gain.setTargetAtTime(speakerOff ? 0 : 0.5, audio.current.ctx.currentTime, 0.03)
  }, [speakerOff])

  // Timer della chiamata
  React.useEffect(() => {
    if (!inCall) return
    const start = Date.now() - elapsedRef.current * 1000
    const id = window.setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 500)
    return () => window.clearInterval(id)
  }, [inCall])

  const startCall = () => {
    setLastDuration(null)
    setElapsed(0)
    setCaption(null)
    setStep(0)
    onCallStart?.()
    if (controlled) return
    if (sound && typeof AudioContext !== "undefined") {
      const ctx = new AudioContext()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      const out = ctx.createGain()
      out.gain.value = speakerOff ? 0 : 0.5
      analyser.connect(out).connect(ctx.destination)
      audio.current = { ctx, analyser, out }
      setSimAnalyser(analyser)
      // Due note morbide di connessione
      ;[660, 880].forEach((f, i) => {
        const o = ctx.createOscillator()
        const g = ctx.createGain()
        o.frequency.value = f
        g.gain.value = 0
        const t = ctx.currentTime + 0.05 + i * 0.16
        g.gain.setTargetAtTime(0.12, t, 0.01)
        g.gain.setTargetAtTime(0, t + 0.09, 0.04)
        o.connect(g).connect(out)
        o.start(t)
        o.stop(t + 0.5)
      })
    }
    setStatus("connecting")
  }

  const endCall = () => {
    closeAudio()
    setLastDuration(elapsedRef.current)
    onCallEnd?.(elapsedRef.current)
    setCaption(null)
    setStatus("idle")
  }

  // Simulazione della conversazione
  React.useEffect(() => {
    if (controlled || !inCall || phases.length === 0) return
    if (status === "connecting") {
      const id = window.setTimeout(() => {
        setStep(0)
        setStatus(phases[0].kind)
      }, 1100)
      return () => window.clearTimeout(id)
    }
    const idx = step < phases.length ? step : phases.length > 1 ? 1 + ((step - 1) % (phases.length - 1)) : 0
    const phase = phases[idx]
    if (phase.kind !== status) {
      setStatus(phase.kind)
      return
    }
    const next = () => {
      const n = step + 1
      const ni = n < phases.length ? n : phases.length > 1 ? 1 + ((n - 1) % (phases.length - 1)) : 0
      setStep(n)
      setStatus(phases[ni].kind)
    }
    const words = phase.text.split(/\s+/).filter(Boolean)

    if (phase.kind === "thinking") {
      const id = window.setTimeout(next, 1200 + (step % 3) * 250)
      return () => window.clearTimeout(id)
    }

    if (phase.kind === "speaking") {
      const dur = Math.min(8, Math.max(1.6, words.length * 0.3))
      const a = audio.current
      const stopVoice = a ? synthesizeVoice(a.ctx, a.analyser, { duration: dur, seed: step + 1 }) : null
      setCaption({ who: "agent", text: "" })
      let shown = 0
      const reveal = window.setInterval(() => {
        shown = Math.min(words.length, shown + 1)
        setCaption({ who: "agent", text: words.slice(0, shown).join(" ") })
      }, (dur * 1000) / (words.length + 1))
      const done = window.setTimeout(next, dur * 1000 + 350)
      return () => {
        window.clearInterval(reveal)
        window.clearTimeout(done)
        stopVoice?.()
      }
    }

    // Ascolto: avanza solo mentre il microfono è attivo
    const dur = Math.max(1.4, words.length * 0.34) * 1000
    let progress = 0
    userClock.current = 0
    setCaption({ who: "user", text: "" })
    const id = window.setInterval(() => {
      if (mutedRef.current) return
      progress += 50
      userClock.current = progress / 1000
      const shown = Math.min(words.length, Math.floor((progress / dur) * (words.length + 1)))
      setCaption({ who: "user", text: words.slice(0, shown).join(" ") })
      if (progress >= dur + 300) {
        window.clearInterval(id)
        next()
      }
    }, 50)
    return () => window.clearInterval(id)
  }, [controlled, inCall, status, step, phases, setStatus])

  const getUserAmplitude = React.useCallback(() => (mutedRef.current ? 0 : userSpeech(userClock.current + performance.now() / 4000)), [])

  const orbState: LiquidOrbState = status === "connecting" ? "thinking" : status === "listening" || status === "thinking" || status === "speaking" ? status : "idle"
  let orbSource: { analyser?: AnalyserNode | null; getAmplitude?: () => number; amplitude?: number; simulate?: boolean } = {}
  if (controlled) orbSource = { analyser: analyserProp, getAmplitude: getAmplitudeProp }
  else if (status === "listening") orbSource = { getAmplitude: getUserAmplitude }
  else if (status === "speaking" && simAnalyser) orbSource = { analyser: simAnalyser }
  else if (status !== "speaking") orbSource = { amplitude: status === "idle" ? 0.03 : 0.08 }

  const statusText = status === "listening" && muted ? l.micMuted : l.status[status]
  const toggleMute = () => {
    if (mutedProp === undefined) setInnerMuted(!muted)
    onMutedChange?.(!muted)
  }

  const round =
    "inline-flex size-12 cursor-pointer items-center justify-center rounded-full outline-none transition-[background-color,color,transform,box-shadow,opacity] duration-150 ease-out focus-visible:ring-4 focus-visible:ring-brand/30 motion-safe:active:scale-[0.94] disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-5"
  const soft =
    "bg-card text-foreground shadow-[0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05),0_6px_16px_-8px_rgb(0_0_0/0.18)] hover:bg-accent dark:bg-input/25 dark:shadow-[0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.06)] dark:hover:bg-input/40"
  const pressed =
    "bg-foreground text-background shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.18),0_6px_16px_-6px_rgb(0_0_0/0.3)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.5)]"
  const light = "bg-[linear-gradient(to_bottom,rgb(255_255_255/0.16),transparent_60%)]"

  const minutes = Math.floor(elapsed / 60)

  return (
    <section
      aria-label={l.region(name)}
      data-slot="agent-orb"
      data-status={status}
      className={cn(
        "relative isolate flex w-full max-w-sm flex-col items-center overflow-hidden rounded-2xl bg-card px-6 pt-5 pb-6 text-foreground",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]",
        className
      )}
      {...props}
    >
      <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(65%_45%_at_50%_38%,color-mix(in_oklch,var(--brand)_14%,transparent),transparent)] transition-opacity duration-700", inCall ? "opacity-100" : "opacity-50")} />

      <header className="flex h-6 w-full items-center justify-between gap-2">
        <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-brand/10 px-2.5 text-[11px] font-semibold text-brand ring-1 ring-inset ring-brand/20 dark:bg-brand/15">
          <span aria-hidden="true" className={cn("size-1.5 rounded-full bg-current", inCall && "motion-safe:animate-pulse")} />
          {subtitle ?? l.title}
        </span>
        <span
          role="timer"
          aria-label={l.duration(minutes, elapsed % 60)}
          className={cn(
            "inline-flex h-6 items-center gap-1.5 rounded-full bg-muted/70 px-2.5 font-mono text-[11px] font-medium text-muted-foreground tabular-nums shadow-[inset_0_0_0_1px_var(--border)] transition-opacity duration-200 dark:bg-input/25",
            !inCall && "opacity-0"
          )}
        >
          <span aria-hidden="true" className="size-1.5 rounded-full bg-destructive motion-safe:animate-pulse" />
          {fmt(elapsed)}
        </span>
      </header>

      <button
        type="button"
        onClick={inCall ? undefined : startCall}
        aria-disabled={inCall || undefined}
        tabIndex={inCall ? -1 : 0}
        aria-label={inCall ? l.status[status] : `${l.status.idle} — ${l.start}`}
        className={cn(
          "relative mt-3 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-brand/30",
          inCall ? "cursor-default" : "cursor-pointer motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97]"
        )}
      >
        <LiquidOrb decorative state={orbState} size={orbSize} {...orbSource} />
      </button>

      <h3 className="mt-1 font-display text-xl font-semibold tracking-[-0.02em]">{name}</h3>
      <p role="status" aria-live="polite" className="mt-1 flex h-6 items-center text-sm font-medium">
        <span
          key={statusText}
          className={cn(
            "motion-safe:animate-[prompto-agent-status_280ms_ease-out]",
            status === "thinking" || status === "connecting"
              ? "bg-[linear-gradient(90deg,var(--brand)_0%,var(--brand)_35%,var(--foreground)_50%,var(--brand)_65%,var(--brand)_100%)] bg-[length:250%_100%] bg-clip-text text-transparent motion-safe:animate-[prompto-agent-status_280ms_ease-out,prompto-agent-shimmer_2s_linear_infinite] motion-reduce:bg-none motion-reduce:text-brand"
              : status === "idle"
                ? "text-muted-foreground"
                : status === "listening" && muted
                  ? "text-muted-foreground"
                  : "text-brand"
          )}
        >
          {status === "idle" && lastDuration != null ? l.ended(fmt(lastDuration)) : statusText}
        </span>
      </p>

      <p className="mt-3 line-clamp-3 min-h-[4.5rem] max-w-xs text-center text-[15px] leading-6 text-balance">
        {caption?.text && (
          <span className={caption.who === "user" ? "text-muted-foreground" : "text-foreground"}>
            {caption.who === "user" && <span className="font-semibold">{l.you}: </span>}
            {caption.text}
          </span>
        )}
      </p>

      <div className="mt-4 flex items-center gap-4">
        <button
          type="button"
          aria-pressed={muted}
          aria-label={muted ? l.unmute : l.mute}
          title={muted ? l.unmute : l.mute}
          onClick={toggleMute}
          disabled={!inCall}
          className={cn(round, muted ? pressed : soft)}
        >
          {muted ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
        </button>
        <button
          type="button"
          aria-label={inCall ? l.end : l.start}
          title={inCall ? l.end : l.start}
          onClick={inCall ? endCall : startCall}
          className={cn(
            round,
            light,
            "size-16 text-white [&_svg]:size-6",
            inCall
              ? "bg-destructive shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_10px_28px_-10px_var(--destructive)] hover:bg-destructive/92 focus-visible:ring-destructive/25"
              : "bg-success shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_10px_28px_-10px_var(--success)] hover:bg-success/92 focus-visible:ring-success/25"
          )}
        >
          {inCall ? <PhoneOff aria-hidden="true" /> : <Phone aria-hidden="true" />}
        </button>
        <button
          type="button"
          aria-pressed={speakerOff}
          aria-label={speakerOff ? l.speakerOn : l.speakerOff}
          title={speakerOff ? l.speakerOn : l.speakerOff}
          onClick={() => setSpeakerOff((v) => !v)}
          className={cn(round, speakerOff ? pressed : soft)}
        >
          {speakerOff ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
        </button>
      </div>

      <style href="prompto-agent-orb" precedence="prompto">{`@keyframes prompto-agent-status{from{opacity:0;filter:blur(3px);transform:translateY(3px)}to{opacity:1;filter:none;transform:none}}@keyframes prompto-agent-shimmer{from{background-position:100% 0}to{background-position:-150% 0}}`}</style>
    </section>
  )
}
