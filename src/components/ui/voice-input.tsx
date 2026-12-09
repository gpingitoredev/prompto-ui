import * as React from "react"
import { Check, Mic, X } from "lucide-react"
import { cn } from "@/lib/utils"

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
}

export function VoiceWaveform({ active = true, levels, bars = 28, className, ...props }: VoiceWaveformProps) {
  const reduce = useReducedMotion()
  const [sim, setSim] = React.useState<number[]>(() => Array.from({ length: bars }, () => 0.15))

  React.useEffect(() => {
    if (!active || levels || reduce) return
    let phase = 0
    const id = window.setInterval(() => {
      phase += 0.45
      setSim((prev) =>
        prev.map((v, i) => {
          const env = 0.55 + 0.45 * Math.sin(phase + i * 0.5) // inviluppo "parlato"
          const target = Math.min(1, Math.max(0.08, env * (0.25 + Math.random() * 0.75)))
          return v + (target - v) * 0.55
        })
      )
    }, 90)
    return () => window.clearInterval(id)
  }, [active, levels, reduce, bars])

  const values = (levels ?? sim).slice(0, bars)
  return (
    <div data-slot="voice-waveform" aria-hidden className={cn("flex h-6 items-center gap-[3px]", className)} {...props}>
      {values.map((v, i) => (
        <span
          key={i}
          style={{ height: `${Math.round((active ? (reduce && !levels ? 0.35 + 0.25 * Math.sin(i) : v) : 0.12) * 100)}%` }}
          className="w-[3px] min-h-[3px] rounded-full bg-current transition-[height] duration-100 ease-out"
        />
      ))}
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

  const base = "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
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
          className={cn(iconBtn, "border bg-background text-foreground shadow-xs hover:border-brand/30 hover:text-brand disabled:pointer-events-none disabled:opacity-50 dark:bg-input/30")}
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
        "inline-flex items-center gap-1 rounded-full border bg-background p-1 shadow-[0_0_0_4px_color-mix(in_oklch,var(--brand)_10%,transparent),0_4px_16px_-6px_rgb(0_0_0/0.15)] motion-safe:animate-in dark:bg-input/30",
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
        <VoiceWaveform levels={levels} className={cn("text-brand", s.wave)} bars={size === "sm" ? 16 : 24} />
        <span role="timer" aria-label={l.duration(seconds)} className="min-w-[2.5rem] font-mono text-xs tabular-nums text-muted-foreground">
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
        className={cn(innerBtn, "bg-primary text-primary-foreground shadow-xs hover:bg-primary/85")}
      >
        <Check />
      </button>
    </div>
  )
}
