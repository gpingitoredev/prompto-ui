import * as React from "react"
import { createPortal } from "react-dom"
import { Keyboard, Mic, MicOff, PhoneOff } from "lucide-react"
import { cn } from "@/lib/utils"
import { LiquidOrb } from "@/components/ui/liquid-orb"

/* ───────────────── Tipi e testi ───────────────── */

export type VoiceState = "idle" | "listening" | "thinking" | "speaking"

export interface VoiceOrbLabels {
  states: Record<VoiceState, string>
  muted: string
  mute: string
  unmute: string
  end: string
  keyboard: string
  /** Nome accessibile della modalità vocale */
  region: string
  /** Nome dell'assistente nell'intestazione */
  assistant: string
}

export const voiceOrbLabelsIt: VoiceOrbLabels = {
  states: { idle: "Pronto", listening: "In ascolto…", thinking: "Sto pensando…", speaking: "Sta rispondendo" },
  muted: "Microfono disattivato",
  mute: "Disattiva microfono",
  unmute: "Riattiva microfono",
  end: "Termina conversazione",
  keyboard: "Passa alla tastiera",
  region: "Modalità vocale",
  assistant: "Prompto",
}

/** Marchio Prompto: identità dell'assistente. */
function PromptoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="12 12 80 76" className={className} aria-hidden="true">
      <path d="M14 14H34L64 50H44Z" fill="currentColor" />
      <path d="M44 50H64L34 86H14Z" fill="currentColor" fillOpacity="0.45" />
      <rect x="68" y="70.6" width="22" height="15.4" rx="2.5" className="fill-brand" />
    </svg>
  )
}

/* ───────────────── Sfera (Liquid Orb) ───────────────── */

export interface VoiceOrbProps extends Omit<React.ComponentProps<"div">, "children"> {
  state?: VoiceState
  /** Ampiezza 0–1 (es. dal microfono o dall'audio in uscita). Se assente viene simulata */
  amplitude?: number
  /** Lettura per fotogramma dell'ampiezza, senza re-render (ha la precedenza su amplitude) */
  getAmplitude?: () => number
  /** Diametro in px (default 240) */
  size?: number
  /** Microfono disattivato: la sfera si spegne */
  muted?: boolean
}

/**
 * Sfera della modalità vocale: usa il Liquid Orb (shader WebGL a fluido, ripiego Canvas 2D).
 * Il muto spegne la sfera (stato "disconnected": desaturata e ferma). Lo stato è annunciato da VoiceMode,
 * quindi qui l'orb è decorativo.
 */
export function VoiceOrb({ state = "idle", amplitude, getAmplitude, size = 240, muted = false, className, style, ...props }: VoiceOrbProps) {
  return (
    <LiquidOrb
      decorative
      data-slot="voice-orb"
      data-state={state}
      state={muted ? "disconnected" : state}
      amplitude={muted ? 0 : amplitude}
      getAmplitude={muted ? undefined : getAmplitude}
      size={size}
      className={className}
      style={style}
      {...props}
    />
  )
}

/* ───────────────── Modalità vocale ───────────────── */

export interface VoiceModeProps extends Omit<React.ComponentProps<"div">, "children"> {
  state: VoiceState
  amplitude?: number
  getAmplitude?: () => number
  /** Sottotitoli live (ultima frase pronunciata) */
  caption?: string
  /** Chi sta parlando nei sottotitoli */
  captionSpeaker?: "user" | "assistant"
  muted?: boolean
  onMutedChange?: (muted: boolean) => void
  onEnd?: () => void
  onKeyboard?: () => void
  /** "panel" nel flusso (default) o "fullscreen" sopra la pagina */
  variant?: "panel" | "fullscreen"
  orbSize?: number
  labels?: Partial<VoiceOrbLabels>
}

const roundBtn =
  "inline-flex size-14 cursor-pointer items-center justify-center rounded-full outline-none transition-[background-color,color,transform,box-shadow] duration-150 ease-out focus-visible:ring-4 focus-visible:ring-brand/30 motion-safe:active:scale-[0.94] [&_svg]:size-[22px]"

const softBtn =
  "bg-card text-foreground shadow-[0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05),0_6px_16px_-8px_rgb(0_0_0/0.18)] hover:bg-accent dark:bg-input/25 dark:shadow-[0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.06)] dark:hover:bg-input/40"

export function VoiceMode({
  state,
  amplitude,
  getAmplitude,
  caption,
  captionSpeaker = "assistant",
  muted = false,
  onMutedChange,
  onEnd,
  onKeyboard,
  variant = "panel",
  orbSize,
  labels,
  className,
  ...props
}: VoiceModeProps) {
  const l = { ...voiceOrbLabelsIt, ...labels }
  const full = variant === "fullscreen"
  const rootRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!full) return
    const prev = document.activeElement as HTMLElement | null
    rootRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus()
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = overflow
      if (prev?.isConnected) prev.focus()
    }
  }, [full])

  const stateText = muted ? l.muted : l.states[state]

  // Durata della chiamata
  const [elapsed, setElapsed] = React.useState(0)
  React.useEffect(() => {
    const start = Date.now()
    const t = window.setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => window.clearInterval(t)
  }, [])
  const clock = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`

  const content = (
    <div
      ref={rootRef}
      role={full ? "dialog" : "region"}
      aria-modal={full || undefined}
      aria-label={l.region}
      data-slot="voice-mode"
      data-state={state}
      onKeyDown={(e) => {
        if (e.key === "Escape" && full && onEnd) {
          e.stopPropagation()
          onEnd()
        }
      }}
      className={cn(
        "relative isolate flex flex-col items-center overflow-hidden text-foreground",
        full
          ? "fixed inset-0 z-50 justify-between bg-background px-6 pt-6 pb-10 motion-safe:animate-[prompto-voice-in_260ms_ease-out]"
          : "min-h-[440px] w-full justify-between rounded-2xl bg-card px-5 pt-4 pb-6 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]",
        className
      )}
      {...props}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_45%_at_50%_42%,color-mix(in_oklch,var(--brand)_12%,transparent),transparent)]" />

      <header className="flex w-full items-center justify-between gap-2 text-sm font-semibold">
        <span className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-[8px] bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-white/5 dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06)]">
            <PromptoMark className="size-3.5" />
          </span>
          <span className="font-display tracking-[-0.02em]">{l.assistant}</span>
        </span>
        <span aria-hidden="true" className="inline-flex h-6 items-center gap-1.5 rounded-full bg-muted/70 px-2.5 font-mono text-[11px] font-medium text-muted-foreground tabular-nums shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25">
          <span className={cn("size-1.5 rounded-full", muted ? "bg-muted-foreground/60" : "bg-destructive motion-safe:animate-pulse")} />
          {clock}
        </span>
      </header>

      <div className="flex flex-col items-center gap-5">
        <VoiceOrb state={state} amplitude={amplitude} getAmplitude={getAmplitude} muted={muted} size={orbSize ?? (full ? 300 : 220)} />
        <p
          role="status"
          aria-live="polite"
          className={cn(
            "inline-flex h-7 items-center gap-2 rounded-full px-3 text-[13px] font-semibold ring-1 ring-inset transition-[background-color,color,box-shadow] duration-300",
            muted
              ? "bg-muted/70 text-muted-foreground ring-border dark:bg-input/25"
              : state === "idle"
                ? "bg-card/70 text-foreground/80 ring-border backdrop-blur-sm dark:bg-input/20"
                : "bg-brand/10 text-brand ring-brand/25 backdrop-blur-sm dark:bg-brand/15"
          )}
        >
          <span aria-hidden="true" className={cn("size-1.5 rounded-full bg-current", (state === "listening" || state === "speaking") && !muted && "motion-safe:animate-pulse")} />
          {state === "thinking" && !muted ? (
            <span className="bg-[linear-gradient(90deg,var(--brand)_0%,var(--brand)_35%,var(--foreground)_50%,var(--brand)_65%,var(--brand)_100%)] bg-[length:250%_100%] bg-clip-text text-transparent motion-safe:animate-[prompto-voice-shimmer_2s_linear_infinite] motion-reduce:bg-none motion-reduce:text-brand">
              {stateText}
            </span>
          ) : (
            stateText
          )}
        </p>
      </div>

      <div className="flex w-full flex-col items-center gap-6">
        <p aria-live="polite" className="min-h-[3.5rem] max-w-md text-center text-[17px] leading-7 text-balance">
          {caption && (
            <span className={cn("motion-safe:animate-[prompto-voice-caption_280ms_ease-out]", captionSpeaker === "user" ? "text-muted-foreground italic" : "text-foreground")}>
              {caption}
            </span>
          )}
        </p>
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-pressed={muted}
            aria-label={muted ? l.unmute : l.mute}
            title={muted ? l.unmute : l.mute}
            onClick={() => onMutedChange?.(!muted)}
            className={cn(
              roundBtn,
              muted
                ? "bg-foreground text-background shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.18),0_6px_16px_-6px_rgb(0_0_0/0.3)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.5)]"
                : softBtn
            )}
          >
            {muted ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
          </button>
          <button
            type="button"
            data-autofocus=""
            aria-label={l.end}
            title={l.end}
            onClick={onEnd}
            className={cn(
              roundBtn,
              "size-16 bg-destructive text-white bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_10px_28px_-10px_var(--destructive)] hover:bg-destructive/92 focus-visible:ring-destructive/25"
            )}
          >
            <PhoneOff aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={l.keyboard}
            title={l.keyboard}
            onClick={onKeyboard}
            className={cn(roundBtn, softBtn)}
          >
            <Keyboard aria-hidden="true" />
          </button>
        </div>
      </div>
      <style href="prompto-voice" precedence="prompto">{`@keyframes prompto-voice-in{from{opacity:0;transform:scale(1.02)}to{opacity:1;transform:none}}@keyframes prompto-voice-caption{from{opacity:0;filter:blur(3px);transform:translateY(4px)}to{opacity:1;filter:none;transform:none}}@keyframes prompto-voice-shimmer{from{background-position:100% 0}to{background-position:-150% 0}}`}</style>
    </div>
  )

  if (full) return typeof document === "undefined" ? null : createPortal(content, document.body)
  return content
}
