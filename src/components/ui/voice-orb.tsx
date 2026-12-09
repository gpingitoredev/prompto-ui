import * as React from "react"
import { createPortal } from "react-dom"
import { Keyboard, Mic, MicOff, PhoneOff } from "lucide-react"
import { cn } from "@/lib/utils"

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

/* ───────────────── Sfera (Canvas) ───────────────── */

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

function readBrand(el: HTMLElement) {
  const v = getComputedStyle(el).getPropertyValue("--brand").trim()
  return v || "oklch(0.6 0.22 287)"
}

/** Aggiunge trasparenza a un colore oklch(); ripiego sul violet Prompto per altri formati. */
const alpha = (c: string, a: number) => {
  const m = /^oklch\(([^/)]+)\)$/.exec(c)
  const v = Math.max(0, Math.min(1, a)).toFixed(3)
  return m ? `oklch(${m[1].trim()} / ${v})` : `rgb(123 97 255 / ${v})`
}

export function VoiceOrb({ state = "idle", amplitude, getAmplitude, size = 240, muted = false, className, style, ...props }: VoiceOrbProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const live = React.useRef({ state, amplitude, getAmplitude, muted })
  live.current = { state, amplitude, getAmplitude, muted }

  React.useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let raf = 0
    let frame = 0
    let brand = readBrand(wrap)
    let level = 0 // ampiezza smussata
    let energy = 0 // intensità dello stato smussata
    let spin = 0
    const start = performance.now()

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = wrap.clientWidth
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(w * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null
    ro?.observe(wrap)

    const simulated = (t: number, s: VoiceState) => {
      if (s === "listening") return 0.25 + 0.25 * Math.max(0, Math.sin(t * 2.1) * Math.sin(t * 5.3 + 1)) + 0.1 * Math.sin(t * 11)
      if (s === "speaking") return 0.35 + 0.4 * Math.abs(Math.sin(t * 7.5) * Math.sin(t * 2.3 + 0.7))
      if (s === "thinking") return 0.12
      return 0.05
    }

    const draw = (now: number) => {
      const t = (now - start) / 1000
      const { state: s, amplitude: amp, getAmplitude: get, muted: m } = live.current
      const still = reduce.matches
      if (++frame % 60 === 0) brand = readBrand(wrap)

      const target = m ? 0 : Math.min(1, Math.max(0, get ? get() : (amp ?? simulated(t, s))))
      level += (target - level) * (target > level ? 0.35 : 0.12)
      const targetEnergy = s === "speaking" ? 1 : s === "listening" ? 0.75 : s === "thinking" ? 0.55 : 0.3
      energy += (targetEnergy - energy) * 0.05
      spin += (s === "thinking" ? 0.035 : 0.006) * (still ? 0.2 : 1)

      const w = wrap.clientWidth
      const c = w / 2
      const base = w * 0.3 * (1 + (still ? level * 0.06 : level * 0.12) + (s === "idle" && !still ? Math.sin(t * 1.4) * 0.015 : 0))
      ctx.clearRect(0, 0, w, w)

      // Alone esterno
      const halo = ctx.createRadialGradient(c, c, base * 0.6, c, c, w * 0.5)
      halo.addColorStop(0, alpha(brand, (m ? 0.12 : 0.28) * (0.6 + energy * 0.5 + level * 0.4)))
      halo.addColorStop(1, alpha(brand, 0))
      ctx.fillStyle = halo
      ctx.fillRect(0, 0, w, w)

      // Anelli di ascolto
      if (s === "listening" && !m && !still) {
        for (let k = 0; k < 2; k++) {
          const p = ((t * 0.6 + k * 0.5) % 1)
          ctx.beginPath()
          ctx.arc(c, c, base * (1.05 + p * 0.55), 0, Math.PI * 2)
          ctx.strokeStyle = alpha(brand, (1 - p) * 0.35)
          ctx.lineWidth = 1.5
          ctx.stroke()
        }
      }

      // Corpo deformato
      const wobble = still ? 0 : (0.02 + level * 0.09) * (0.5 + energy)
      const N = 96
      ctx.beginPath()
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2
        const r =
          base *
          (1 +
            wobble * Math.sin(a * 3 + t * 1.7 + spin * 4) +
            wobble * 0.6 * Math.sin(a * 5 - t * 2.3) +
            wobble * 0.35 * Math.sin(a * 7 + t * 3.1 + 1.3))
        const x = c + Math.cos(a) * r
        const y = c + Math.sin(a) * r
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      const body = ctx.createRadialGradient(c - base * 0.35, c - base * 0.45, base * 0.05, c, c, base * 1.15)
      if (m) {
        body.addColorStop(0, "oklch(0.85 0.01 285)")
        body.addColorStop(1, "oklch(0.5 0.02 285)")
      } else {
        body.addColorStop(0, "oklch(0.95 0.05 300)")
        body.addColorStop(0.35, brand)
        body.addColorStop(1, "oklch(0.32 0.14 285)")
      }
      ctx.fillStyle = body
      ctx.fill()

      // Riflesso rotante (pensiero) e luce interna
      ctx.save()
      ctx.clip()
      const sx = c + Math.cos(spin * 2) * base * 0.5
      const sy = c + Math.sin(spin * 2) * base * 0.5
      const swirl = ctx.createRadialGradient(sx, sy, 0, sx, sy, base * (s === "thinking" ? 0.9 : 0.6))
      swirl.addColorStop(0, `oklch(0.85 0.12 ${s === "thinking" ? 220 : 320} / ${m ? 0 : 0.35 + energy * 0.25})`)
      swirl.addColorStop(1, "oklch(0.85 0.12 300 / 0)")
      ctx.fillStyle = swirl
      ctx.fillRect(0, 0, w, w)
      const spec = ctx.createRadialGradient(c - base * 0.4, c - base * 0.5, 0, c - base * 0.4, c - base * 0.5, base * 0.55)
      spec.addColorStop(0, "rgb(255 255 255 / 0.55)")
      spec.addColorStop(1, "rgb(255 255 255 / 0)")
      ctx.fillStyle = spec
      ctx.fillRect(0, 0, w, w)
      ctx.restore()

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [])

  return (
    <div ref={wrapRef} data-slot="voice-orb" data-state={state} aria-hidden="true" className={cn("relative aspect-square shrink-0", className)} style={{ width: size, maxWidth: "100%", ...style }} {...props}>
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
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

      <header className="flex w-full items-center justify-center gap-2 text-sm font-semibold">
        <span className="flex size-6 items-center justify-center rounded-md bg-card shadow-[0_0_0_1px_var(--border)] dark:bg-white/5">
          <PromptoMark className="size-3.5" />
        </span>
        <span className="font-display tracking-[-0.02em]">{l.assistant}</span>
      </header>

      <div className="flex flex-col items-center gap-5">
        <VoiceOrb state={state} amplitude={amplitude} getAmplitude={getAmplitude} muted={muted} size={orbSize ?? (full ? 300 : 220)} />
        <p
          role="status"
          aria-live="polite"
          className={cn("h-5 text-sm font-semibold", muted ? "text-muted-foreground" : state === "thinking" ? "text-brand" : "text-foreground/80")}
        >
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
                ? "bg-foreground text-background"
                : "bg-muted text-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.5)] hover:bg-accent dark:shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"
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
            className={cn(roundBtn, "bg-muted text-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.5)] hover:bg-accent dark:shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]")}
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
