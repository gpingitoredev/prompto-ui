import * as React from "react"
import { Keyboard, Mic, MicOff, Phone, PhoneOff, SendHorizontal } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Tipi e testi ───────────────── */

export type ConversationStatus = "disconnected" | "connecting" | "connected"

export interface ConversationBarLabels {
  status: Record<ConversationStatus, string>
  speaking: string
  muted: string
  mute: string
  unmute: string
  keyboard: string
  closeKeyboard: string
  start: string
  end: string
  placeholder: string
  send: string
  region: string
  levels: string
}

export const conversationBarLabelsIt: ConversationBarLabels = {
  status: { disconnected: "Non connesso", connecting: "Connessione…", connected: "In ascolto" },
  speaking: "Sta parlando",
  muted: "Microfono disattivato",
  mute: "Disattiva microfono",
  unmute: "Riattiva microfono",
  keyboard: "Scrivi un messaggio",
  closeKeyboard: "Chiudi la tastiera",
  start: "Avvia conversazione",
  end: "Termina conversazione",
  placeholder: "Scrivi all'agente…",
  send: "Invia",
  region: "Barra di conversazione vocale",
  levels: "Livello audio",
}

export interface ConversationBarProps extends Omit<React.ComponentProps<"div">, "children" | "onSubmit"> {
  /** Nome dell'agente mostrato a sinistra */
  agentName?: string
  /** Stato della connessione (controllato) */
  status?: ConversationStatus
  defaultStatus?: ConversationStatus
  onStatusChange?: (status: ConversationStatus) => void
  /** Microfono disattivato (controllato) */
  muted?: boolean
  defaultMuted?: boolean
  onMutedChange?: (muted: boolean) => void
  /** L'agente sta parlando: cambia stato testuale e alimenta il visualizzatore simulato */
  agentSpeaking?: boolean
  /** Messaggio scritto inviato dalla tastiera */
  onSendMessage?: (text: string) => void
  /** Livello audio 0–1 letto a ogni fotogramma (es. da un AnalyserNode). Se assente viene simulato */
  getLevel?: () => number
  /** Ritardo della connessione simulata quando lo stato non è controllato (ms) */
  connectDelay?: number
  labels?: Partial<ConversationBarLabels>
}

/* ───────────────── Mini visualizzatore a barre ───────────────── */

const BAR_SHAPE = [0.45, 0.75, 1, 0.8, 0.55]

/** Livello simulato deterministico con un inviluppo a sillabe. */
function simulatedLevel(t: number, speaking: boolean, muted: boolean) {
  if (speaking) return 0.35 + 0.55 * Math.abs(Math.sin(t * 6.8) * Math.sin(t * 1.9 + 0.6))
  if (muted) return 0.04
  // utente: brevi frasi intervallate da silenzio
  const phrase = Math.max(0, Math.sin(t * 0.9)) ** 0.6
  return 0.06 + phrase * 0.45 * Math.abs(Math.sin(t * 8.3 + 1.1))
}

function MiniBars({
  active,
  speaking,
  muted,
  getLevel,
  label,
}: {
  active: boolean
  speaking: boolean
  muted: boolean
  getLevel?: () => number
  label: string
}) {
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const barRefs = React.useRef<(HTMLSpanElement | null)[]>([])
  const live = React.useRef({ speaking, muted, getLevel })
  live.current = { speaking, muted, getLevel }

  React.useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const bars = barRefs.current
    const setAll = (fn: (i: number) => number) => bars.forEach((b, i) => b && (b.style.transform = `scaleY(${fn(i).toFixed(3)})`))
    if (!active) {
      setAll(() => 0.12)
      return
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const smooth = BAR_SHAPE.map(() => 0.12)
    let raf = 0
    let frame = 0
    let visible = true
    const start = performance.now()
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      frame++
      if (reduce.matches && frame % 8 !== 0) return
      const t = (now - start) / 1000
      const { speaking: s, muted: m, getLevel: g } = live.current
      const level = Math.min(1, Math.max(0, g ? g() : simulatedLevel(t, s, m)))
      setAll((i) => {
        const wobble = reduce.matches ? 1 : 0.7 + 0.3 * Math.sin(t * (5 + i * 1.7) + i * 1.3)
        const target = 0.12 + 0.88 * level * BAR_SHAPE[i] * wobble
        smooth[i] += (target - smooth[i]) * (target > smooth[i] ? 0.5 : 0.18)
        return smooth[i]
      })
    }
    const run = () => {
      cancelAnimationFrame(raf)
      if (visible && document.visibilityState === "visible") raf = requestAnimationFrame(loop)
    }
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([e]) => ((visible = e.isIntersecting), run())) : null
    io?.observe(wrap)
    document.addEventListener("visibilitychange", run)
    run()
    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
      document.removeEventListener("visibilitychange", run)
    }
  }, [active])

  return (
    <div ref={wrapRef} role="img" aria-label={label} className="flex h-6 items-center gap-[3px]">
      {BAR_SHAPE.map((_, i) => (
        <span
          key={i}
          ref={(el) => {
            barRefs.current[i] = el
          }}
          className={cn(
            "h-full w-[3px] origin-center scale-y-[0.12] rounded-full transition-colors duration-200",
            active ? (muted && !speaking ? "bg-muted-foreground/50" : "bg-brand") : "bg-muted-foreground/30"
          )}
        />
      ))}
    </div>
  )
}

/* ───────────────── Barra ───────────────── */

const roundBtn =
  "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-[background-color,box-shadow,transform,color] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:active:scale-[0.94] focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[18px]"

export function ConversationBar({
  agentName = "Agente",
  status: statusProp,
  defaultStatus = "disconnected",
  onStatusChange,
  muted: mutedProp,
  defaultMuted = false,
  onMutedChange,
  agentSpeaking = false,
  onSendMessage,
  getLevel,
  connectDelay = 900,
  labels: labelsProp,
  className,
  ...props
}: ConversationBarProps) {
  const l = { ...conversationBarLabelsIt, ...labelsProp }
  const [statusInner, setStatusInner] = React.useState(defaultStatus)
  const status = statusProp ?? statusInner
  const [mutedInner, setMutedInner] = React.useState(defaultMuted)
  const muted = mutedProp ?? mutedInner
  const [typing, setTyping] = React.useState(false)
  const [draft, setDraft] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const kbRef = React.useRef<HTMLButtonElement>(null)
  const timer = React.useRef<number | undefined>(undefined)
  const inputId = React.useId()

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const setStatus = (s: ConversationStatus) => {
    if (statusProp === undefined) setStatusInner(s)
    onStatusChange?.(s)
  }
  const setMuted = (m: boolean) => {
    if (mutedProp === undefined) setMutedInner(m)
    onMutedChange?.(m)
  }

  const toggleCall = () => {
    window.clearTimeout(timer.current)
    if (status === "disconnected") {
      setStatus("connecting")
      // In modalità non controllata la connessione viene simulata
      if (statusProp === undefined) timer.current = window.setTimeout(() => setStatus("connected"), connectDelay)
    } else {
      setStatus("disconnected")
    }
  }

  React.useEffect(() => {
    if (typing) inputRef.current?.focus()
  }, [typing])

  const send = () => {
    const text = draft.trim()
    if (!text) return
    onSendMessage?.(text)
    setDraft("")
  }

  const connected = status === "connected"
  const statusText = connected ? (agentSpeaking ? l.speaking : muted ? l.muted : l.status.connected) : l.status[status]

  return (
    <div
      role="region"
      aria-label={l.region}
      data-status={status}
      className={cn(
        "w-full overflow-hidden rounded-2xl bg-card text-card-foreground",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.14)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        className
      )}
      {...props}
    >
      <style href="prompto-conversation-bar" precedence="prompto">{`@keyframes prompto-cb-ping{0%{transform:scale(1);opacity:.6}100%{transform:scale(2.4);opacity:0}}`}</style>
      <div className="flex items-center gap-2 p-2 pl-3">
        {/* Identità dell'agente */}
        <div className="relative size-8 shrink-0" aria-hidden="true">
          <span
            className={cn(
              "absolute inset-0 rounded-full bg-[radial-gradient(circle_at_32%_28%,oklch(0.93_0.06_300),var(--brand)_55%,oklch(0.34_0.14_285))]",
              "shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_4px_12px_-4px_var(--brand)] transition-[filter] duration-300",
              status === "disconnected" && "grayscale-[0.85] opacity-70"
            )}
          />
          {status === "connecting" && (
            <span className="absolute inset-0 rounded-full bg-brand/40 motion-safe:animate-[prompto-cb-ping_1.2s_ease-out_infinite]" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm leading-tight font-semibold tracking-[-0.01em]">{agentName}</p>
          <p
            aria-live="polite"
            className={cn("truncate text-xs leading-tight", connected && !muted ? "text-brand" : "text-muted-foreground")}
          >
            {statusText}
          </p>
        </div>

        <MiniBars active={connected} speaking={agentSpeaking} muted={muted} getLevel={getLevel} label={l.levels} />

        <div className="ml-1 flex items-center gap-1">
          <button
            type="button"
            aria-pressed={muted}
            aria-label={muted ? l.unmute : l.mute}
            title={muted ? l.unmute : l.mute}
            disabled={!connected}
            onClick={() => setMuted(!muted)}
            className={cn(
              roundBtn,
              muted ? "bg-destructive/10 text-destructive hover:bg-destructive/15" : "text-foreground/80 hover:bg-accent hover:text-foreground"
            )}
          >
            {muted ? <MicOff aria-hidden="true" /> : <Mic aria-hidden="true" />}
          </button>
          <button
            ref={kbRef}
            type="button"
            aria-expanded={typing}
            aria-controls={inputId}
            aria-label={typing ? l.closeKeyboard : l.keyboard}
            title={typing ? l.closeKeyboard : l.keyboard}
            onClick={() => setTyping((v) => !v)}
            className={cn(roundBtn, typing ? "bg-brand/10 text-brand" : "text-foreground/80 hover:bg-accent hover:text-foreground")}
          >
            <Keyboard aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={status === "disconnected" ? l.start : l.end}
            title={status === "disconnected" ? l.start : l.end}
            onClick={toggleCall}
            className={cn(
              roundBtn,
              "text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15)] bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)]",
              status === "disconnected"
                ? "bg-brand text-brand-foreground hover:bg-brand/90 shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_6px_18px_-6px_var(--brand)]"
                : "bg-destructive hover:bg-destructive/90"
            )}
          >
            {status === "disconnected" ? <Phone aria-hidden="true" /> : <PhoneOff aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Campo di testo inline */}
      <div
        id={inputId}
        hidden={!typing}
        className="border-t border-border/70 p-2"
      >
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
        >
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault()
                setTyping(false)
                kbRef.current?.focus()
              }
            }}
            placeholder={l.placeholder}
            aria-label={l.placeholder}
            className={cn(
              "h-10 min-w-0 flex-1 rounded-[10px] border-0 bg-muted/55 px-3.5 text-base outline-none md:text-sm",
              "shadow-[inset_0_0_0_1px_var(--border)] transition-[background-color,box-shadow] duration-150 hover:bg-muted/80 dark:bg-input/25",
              "placeholder:text-muted-foreground/80 focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:focus-visible:bg-input/15"
            )}
          />
          <button
            type="submit"
            aria-label={l.send}
            title={l.send}
            disabled={!draft.trim()}
            className={cn(roundBtn, "rounded-[10px] bg-primary text-primary-foreground hover:bg-primary/90 shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.18)]")}
          >
            <SendHorizontal aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  )
}
