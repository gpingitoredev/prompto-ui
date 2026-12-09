import * as React from "react"
import { Brain, Check, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Testo con shimmer ───────────────── */

export function TextShimmer({ className, children, ...props }: React.ComponentProps<"span">) {
  return (
    <>
      <span
        data-slot="text-shimmer"
        className={cn(
          "bg-[linear-gradient(90deg,var(--muted-foreground)_0%,var(--muted-foreground)_35%,var(--foreground)_50%,var(--muted-foreground)_65%,var(--muted-foreground)_100%)] bg-[length:250%_100%] bg-clip-text text-transparent",
          "motion-safe:animate-[prompto-shimmer_2.2s_linear_infinite] motion-reduce:bg-none motion-reduce:text-muted-foreground",
          className
        )}
        {...props}
      >
        {children}
      </span>
      <style href="prompto-shimmer" precedence="prompto">{`@keyframes prompto-shimmer{from{background-position:100% 0}to{background-position:-150% 0}}`}</style>
    </>
  )
}

/* ───────────────── Testi ───────────────── */

export interface ReasoningLabels {
  /** Testo del trigger durante il ragionamento */
  thinking: string
  /** Annuncio per screen reader durante il ragionamento */
  thinkingAnnounce: string
  /** Testo del trigger a ragionamento concluso, durata sconosciuta */
  thought: string
  /** Testo del trigger a ragionamento concluso, durata in secondi */
  thoughtFor: (seconds: number) => string
  /** aria-label della regione del contenuto */
  region: string
}

export const reasoningLabelsIt: ReasoningLabels = {
  thinking: "Sto pensando…",
  thinkingAnnounce: "Ragionamento in corso",
  thought: "Ha ragionato",
  thoughtFor: (s) => {
    if (s < 1) return "Ha ragionato per pochi istanti"
    if (s < 60) return `Ha ragionato per ${s} ${s === 1 ? "secondo" : "secondi"}`
    const m = Math.floor(s / 60)
    const r = s % 60
    return `Ha ragionato per ${m} min${r ? ` ${r} s` : ""}`
  },
  region: "Ragionamento",
}

/* ───────────────── Contesto ───────────────── */

interface ReasoningContextValue {
  labels: ReasoningLabels
  open: boolean
  setOpen: (open: boolean) => void
  isThinking: boolean
  duration?: number
  contentId: string
}

const ReasoningContext = React.createContext<ReasoningContextValue | null>(null)

function useReasoning() {
  const ctx = React.useContext(ReasoningContext)
  if (!ctx) throw new Error("I componenti Reasoning* vanno usati dentro <Reasoning>")
  return ctx
}

export interface ReasoningProps extends React.ComponentProps<"div"> {
  /** true mentre il modello sta ancora ragionando */
  isThinking?: boolean
  /** Durata in secondi; se omessa viene misurata automaticamente */
  duration?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Apre durante il ragionamento e richiude al termine (default true) */
  autoCollapse?: boolean
  /** Testi dell'interfaccia, condivisi con i sotto-componenti (default: italiano) */
  labels?: Partial<ReasoningLabels>
}

export function Reasoning({
  isThinking = false,
  duration: durationProp,
  open: openProp,
  defaultOpen,
  onOpenChange,
  autoCollapse = true,
  labels,
  className,
  children,
  ...props
}: ReasoningProps) {
  const [inner, setInner] = React.useState(defaultOpen ?? isThinking)
  const open = openProp ?? inner
  const setOpen = React.useCallback(
    (v: boolean) => {
      setInner(v)
      onOpenChange?.(v)
    },
    [onOpenChange]
  )
  const [measured, setMeasured] = React.useState<number>()
  const [prevThinking, setPrevThinking] = React.useState(isThinking)
  const [justFinished, setJustFinished] = React.useState(false)
  const contentId = React.useId()

  // Transizioni pensiero ↔ completato (calcolate in render, senza effetti a cascata)
  if (prevThinking !== isThinking) {
    setPrevThinking(isThinking)
    if (isThinking && autoCollapse) setInner(true)
    setJustFinished(!isThinking && autoCollapse)
  }

  // Misura la durata del ragionamento
  React.useEffect(() => {
    if (!isThinking) return
    const start = Date.now()
    return () => setMeasured(Math.max(1, Math.round((Date.now() - start) / 1000)))
  }, [isThinking])

  // Richiude poco dopo la fine
  React.useEffect(() => {
    if (!justFinished) return
    const t = window.setTimeout(() => {
      setOpen(false)
      setJustFinished(false)
    }, 1000)
    return () => window.clearTimeout(t)
  }, [justFinished, setOpen])

  return (
    <ReasoningContext.Provider value={{ labels: { ...reasoningLabelsIt, ...labels }, open, setOpen, isThinking, duration: durationProp ?? measured, contentId }}>
      <div data-slot="reasoning" data-state={open ? "open" : "closed"} data-thinking={isThinking || undefined} className={cn("w-full", className)} {...props}>
        {children}
      </div>
    </ReasoningContext.Provider>
  )
}

export function ReasoningTrigger({ className, children, ...props }: React.ComponentProps<"button">) {
  const { open, setOpen, isThinking, duration, contentId, labels } = useReasoning()
  const doneText = duration === undefined ? labels.thought : labels.thoughtFor(duration)
  const [elapsed, setElapsed] = React.useState(0)
  React.useEffect(() => {
    if (!isThinking) return
    const start = Date.now()
    setElapsed(0)
    const t = window.setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => window.clearInterval(t)
  }, [isThinking])
  return (
    <button
      type="button"
      data-slot="reasoning-trigger"
      aria-expanded={open}
      aria-controls={contentId}
      onClick={() => setOpen(!open)}
      className={cn(
        "group/trigger -mx-1.5 inline-flex cursor-pointer items-center gap-2 rounded-full py-1 pr-2.5 pl-1 text-sm text-muted-foreground outline-none transition-[color,background-color,transform] duration-150 motion-safe:active:scale-[0.97]",
        "hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25",
        className
      )}
      {...props}
    >
      <span
        className={cn(
          "relative flex size-6 items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-200",
          isThinking
            ? "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_28%,transparent)] dark:bg-brand/20"
            : "bg-muted/70 text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] group-hover/trigger:text-foreground dark:bg-input/30"
        )}
      >
        <Brain className="relative z-10 size-3.5" />
        {isThinking && <span aria-hidden className="absolute inset-0 rounded-full bg-brand/35 blur-[6px] motion-safe:animate-pulse" />}
      </span>
      {children ?? (isThinking ? <TextShimmer className="font-semibold">{labels.thinking}</TextShimmer> : <span className="font-semibold tracking-[-0.005em]">{doneText}</span>)}
      {isThinking && (
        <span aria-hidden className="rounded-full bg-muted px-1.5 font-mono text-[11px] leading-5 text-muted-foreground tabular-nums shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30">
          {elapsed}s
        </span>
      )}
      <ChevronDown className={cn("size-3.5 opacity-60 transition-transform duration-200 group-hover/trigger:opacity-100", open ? "rotate-0" : "-rotate-90")} />
      <span className="sr-only" aria-live="polite">
        {isThinking ? labels.thinkingAnnounce : doneText}
      </span>
    </button>
  )
}

export function ReasoningContent({ className, children, ...props }: React.ComponentProps<"div">) {
  const { open, contentId, labels } = useReasoning()
  return (
    <div
      id={contentId}
      data-slot="reasoning-content"
      role="region"
      aria-label={labels.region}
      inert={!open}
      className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
    >
      <div className="overflow-hidden">
        <div
          className={cn(
            "relative mt-2 ml-[11px] pl-5 text-sm leading-6 text-muted-foreground",
            "before:absolute before:top-1 before:bottom-1 before:left-0 before:w-px before:rounded-full before:bg-[linear-gradient(to_bottom,color-mix(in_oklch,var(--brand)_45%,transparent),var(--border)_70%,transparent)]",
            className
          )}
          {...props}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

export function ReasoningSteps({ className, ...props }: React.ComponentProps<"ol">) {
  return <ol data-slot="reasoning-steps" className={cn("relative flex flex-col gap-3 py-1", className)} {...props} />
}

export interface ReasoningStepProps extends Omit<React.ComponentProps<"li">, "title"> {
  status?: "done" | "active" | "pending"
  title?: React.ReactNode
}

export function ReasoningStep({ status = "done", title, className, children, ...props }: ReasoningStepProps) {
  return (
    <li data-slot="reasoning-step" data-status={status} className={cn("relative motion-safe:animate-in", status === "pending" && "opacity-50", className)} {...props}>
      <span
        aria-hidden
        className={cn(
          "absolute top-[5px] -left-[27px] flex size-3.5 items-center justify-center rounded-full bg-background shadow-[inset_0_0_0_1.5px_var(--input)] transition-[background-color,box-shadow] duration-300",
          status === "done" && "bg-brand text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_2px_6px_-2px_var(--brand)]",
          status === "active" && "shadow-[inset_0_0_0_1.5px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_16%,transparent)]"
        )}
      >
        {status === "done" && <Check className="size-2.5" strokeWidth={3} />}
        {status === "active" && <span className="size-1.5 rounded-full bg-brand motion-safe:animate-pulse" />}
      </span>
      {title && <p className="font-semibold tracking-[-0.005em] text-foreground">{status === "active" ? <TextShimmer>{title}</TextShimmer> : title}</p>}
      {children && <div className="text-muted-foreground">{children}</div>}
    </li>
  )
}
