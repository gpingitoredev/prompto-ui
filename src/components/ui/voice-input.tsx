import * as React from "react"
import { Check, Mic, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { LiveWaveform } from "@/components/ui/live-waveform"

function formatTime(s: number) {
  const m = Math.floor(s / 60)
  return `${m}:${String(s % 60).padStart(2, "0")}`
}

export interface VoiceInputLabels {
  start: string
  /** aria-label del gruppo durante la registrazione */
  recording: string
  cancel: string
  /** title del pulsante annulla */
  cancelTitle: string
  confirm: string
  /** title del pulsante conferma */
  confirmTitle: string
  /** aria-label del timer */
  duration: (seconds: number) => string
}

export const voiceInputLabelsIt: VoiceInputLabels = {
  start: "Avvia registrazione vocale",
  recording: "Registrazione vocale in corso",
  cancel: "Annulla registrazione",
  cancelTitle: "Annulla (Esc)",
  confirm: "Termina e conferma registrazione",
  confirmTitle: "Conferma",
  duration: (s) => `Durata ${s} secondi`,
}

/* ───────────────── Forma d'onda ───────────────── */

export interface VoiceWaveformProps extends React.ComponentProps<"div"> {
  active?: boolean
  /** Livelli reali 0..1 (es. da un AnalyserNode). Se assenti la forma d'onda è simulata. */
  levels?: number[]
  bars?: number
  /** AnalyserNode sorgente: barre a scorrimento dal segnale reale (RMS) */
  analyser?: AnalyserNode | null
}

/**
 * Forma d'onda della registrazione, basata su LiveWaveform:
 * barre a scorrimento dall'analyser (o simulate), oppure barre statiche se passi `levels`.
 */
export function VoiceWaveform({ active = true, levels, bars = 28, analyser, className, style, ...props }: VoiceWaveformProps) {
  return (
    <div
      data-slot="voice-waveform"
      aria-hidden
      className={cn("flex h-6 items-center", className)}
      style={{ width: bars * 5 - 2, ...style }}
      {...props}
    >
      <LiveWaveform
        aria-hidden
        className="h-full text-current"
        analyser={analyser}
        values={levels}
        mode={levels ? "static" : "scrolling"}
        barCount={levels ? Math.min(bars, levels.length) : undefined}
        state={active ? "recording" : "idle"}
        barWidth={3}
        barGap={2}
        minBarHeight={3}
        fadeWidth={28}
        updateInterval={60}
      />
    </div>
  )
}

/* ───────────────── Pulsante registrazione ───────────────── */

export interface VoiceInputProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  recording?: boolean
  defaultRecording?: boolean
  onRecordingChange?: (recording: boolean) => void
  /** Chiamata alla conferma con la durata in secondi */
  onComplete?: (seconds: number) => void
  onCancel?: () => void
  /** Durata massima in secondi: allo scadere la registrazione viene confermata */
  maxDuration?: number
  levels?: number[]
  /** AnalyserNode esterno: la forma d'onda scorre dal segnale reale */
  analyser?: AnalyserNode | null
  /** Usa il microfono reale (getUserMedia) durante la registrazione; se negato resta simulata */
  microphone?: boolean
  /** Chiamata se il microfono non è disponibile o il permesso è negato */
  onMicrophoneError?: (error: unknown) => void
  disabled?: boolean
  size?: "sm" | "default" | "lg"
  /** Testi dell'interfaccia (default: italiano) */
  labels?: Partial<VoiceInputLabels>
}

const sizes = {
  sm: { btn: "size-8 [&_svg]:size-4", pill: "h-8", wave: "h-4" },
  default: { btn: "size-10 [&_svg]:size-[18px]", pill: "h-10", wave: "h-5" },
  lg: { btn: "size-12 [&_svg]:size-5", pill: "h-12", wave: "h-6" },
}

export function VoiceInput({
  recording: recProp,
  defaultRecording = false,
  onRecordingChange,
  onComplete,
  onCancel,
  maxDuration,
  levels,
  analyser: analyserProp,
  microphone = false,
  onMicrophoneError,
  disabled,
  size = "default",
  labels,
  className,
  ...props
}: VoiceInputProps) {
  const l = { ...voiceInputLabelsIt, ...labels }
  const [inner, setInner] = React.useState(defaultRecording)
  const recording = recProp ?? inner
  const [seconds, setSeconds] = React.useState(0)
  const s = sizes[size]
  const micRef = React.useRef<HTMLButtonElement>(null)
  const stopRef = React.useRef<HTMLButtonElement>(null)

  const set = React.useCallback(
    (v: boolean) => {
      setInner(v)
      onRecordingChange?.(v)
    },
    [onRecordingChange]
  )

  // Microfono reale (opzionale): aperto all'avvio, chiuso alla fine
  const [micAnalyser, setMicAnalyser] = React.useState<AnalyserNode | null>(null)
  const micErrorRef = React.useRef(onMicrophoneError)
  micErrorRef.current = onMicrophoneError
  React.useEffect(() => {
    if (!recording || !microphone || analyserProp || !navigator.mediaDevices?.getUserMedia) return
    let alive = true
    let stream: MediaStream | null = null
    let ctx: AudioContext | null = null
    navigator.mediaDevices
      .getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      .then((st) => {
        stream = st
        if (!alive) return st.getTracks().forEach((t) => t.stop())
        ctx = new AudioContext()
        const an = ctx.createAnalyser()
        an.fftSize = 2048
        an.smoothingTimeConstant = 0.2
        ctx.createMediaStreamSource(st).connect(an)
        setMicAnalyser(an)
      })
      .catch((e) => alive && micErrorRef.current?.(e))
    return () => {
      alive = false
      stream?.getTracks().forEach((t) => t.stop())
      ctx?.close().catch(() => {})
      setMicAnalyser(null)
    }
  }, [recording, microphone, analyserProp])
  const analyser = analyserProp ?? micAnalyser

  React.useEffect(() => {
    if (!recording) return
    setSeconds(0)
    const id = window.setInterval(() => setSeconds((v) => v + 1), 1000)
    return () => window.clearInterval(id)
  }, [recording])

  const confirm = React.useCallback(() => {
    onComplete?.(seconds)
    set(false)
    requestAnimationFrame(() => micRef.current?.focus())
  }, [onComplete, seconds, set])

  React.useEffect(() => {
    if (recording && maxDuration && seconds >= maxDuration) confirm()
  }, [recording, maxDuration, seconds, confirm])

  const cancel = () => {
    onCancel?.()
    set(false)
    requestAnimationFrame(() => micRef.current?.focus())
  }

  const base = "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-[background-color,box-shadow,color,transform] duration-150 ease-out motion-safe:active:scale-[0.92] focus-visible:ring-4 focus-visible:ring-brand/25"
  const iconBtn = cn(base, s.btn)
  const innerBtn = cn(base, "aspect-square h-full [&_svg]:size-4")

  if (!recording) {
    return (
      <div data-slot="voice-input" data-state="idle" className={cn("inline-flex", className)} {...props}>
        <button
          ref={micRef}
          type="button"
          disabled={disabled}
          aria-label={l.start}
          title={l.start}
          onClick={() => {
            set(true)
            requestAnimationFrame(() => stopRef.current?.focus())
          }}
          className={cn(
            iconBtn,
            "bg-card text-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05),0_4px_12px_-6px_rgb(0_0_0/0.12)] dark:bg-input/20 dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.05)]",
            "hover:bg-brand/[0.06] hover:text-brand hover:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_35%,var(--border)),0_1px_2px_rgb(0_0_0/0.05),0_6px_16px_-8px_var(--brand)] dark:hover:bg-brand/15 dark:hover:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_45%,var(--input)),inset_0_1px_0_rgb(255_255_255/0.05)]",
            "disabled:pointer-events-none disabled:opacity-50"
          )}
        >
          <Mic />
        </button>
      </div>
    )
  }

  return (
    <div
      data-slot="voice-input"
      data-state="recording"
      role="group"
      aria-label={l.recording}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault()
          cancel()
        }
      }}
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-card p-1 shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_40%,var(--border)),0_0_0_5px_color-mix(in_oklch,var(--brand)_12%,transparent),0_8px_24px_-10px_rgb(0_0_0/0.2)] motion-safe:animate-in dark:bg-input/30 dark:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_45%,var(--border)),0_0_0_5px_color-mix(in_oklch,var(--brand)_18%,transparent),inset_0_1px_0_rgb(255_255_255/0.05)]",
        s.pill,
        className
      )}
      {...props}
    >
      <button type="button" onClick={cancel} aria-label={l.cancel} title={l.cancelTitle} className={cn(innerBtn, "text-muted-foreground hover:bg-accent hover:text-foreground")}>
        <X />
      </button>
      <span className="flex items-center gap-2 px-2">
        <span aria-hidden className="relative flex size-2">
          <span className="absolute inset-0 rounded-full bg-destructive/60 motion-safe:animate-ping" />
          <span className="relative size-2 rounded-full bg-destructive" />
        </span>
        <VoiceWaveform levels={analyser ? undefined : levels} analyser={analyser} className={cn("text-brand", s.wave)} bars={size === "sm" ? 16 : size === "lg" ? 30 : 24} />
        <span
          role="timer"
          aria-label={l.duration(seconds)}
          className={cn(
            "min-w-[2.5rem] font-mono text-xs tabular-nums text-muted-foreground transition-colors duration-300",
            maxDuration && maxDuration - seconds <= 10 && "text-[color-mix(in_oklch,var(--warning)_70%,var(--foreground))]"
          )}
        >
          {formatTime(seconds)}
          {maxDuration ? <span className="opacity-60"> / {formatTime(maxDuration)}</span> : null}
        </span>
      </span>
      <button
        ref={stopRef}
        type="button"
        onClick={confirm}
        aria-label={l.confirm}
        title={l.confirmTitle}
        className={cn(innerBtn, "bg-brand text-brand-foreground hover:bg-brand/90 bg-[linear-gradient(to_bottom,rgb(255_255_255/0.16),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_6px_16px_-6px_var(--brand)]")}
      >
        <Check />
      </button>
    </div>
  )
}
