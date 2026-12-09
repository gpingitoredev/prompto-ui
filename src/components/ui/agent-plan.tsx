import * as React from "react"
import { ChevronDown, ListChecks, X } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Tipi ───────────────── */

export type PlanStepStatus = "pending" | "running" | "done" | "error" | "skipped"

export interface PlanStep {
  id: string
  title: React.ReactNode
  /** Testo semplice per gli annunci (se title non è una stringa) */
  textValue?: string
  description?: React.ReactNode
  status: PlanStepStatus
  /** Durata in ms (passi conclusi) */
  duration?: number
  /** Timestamp (ms, Date.now()) di inizio: per i passi in corso mostra il tempo che scorre */
  startedAt?: number
  /** Messaggio per lo stato "error" */
  error?: React.ReactNode
  substeps?: PlanStep[]
}

export interface AgentPlanLabels {
  title: string
  status: Record<PlanStepStatus, string>
  /** "3 di 7 passi completati" */
  progress: (done: number, total: number) => string
  /** Formatta una durata in ms */
  duration: (ms: number) => string
  /** Annuncio live di un cambio di stato */
  announce: (step: string, status: string) => string
  /** Riepilogo a piano concluso */
  finished: (ms: number) => string
  /** Nome accessibile della barra di avanzamento */
  progressLabel: string
}

function formatDuration(ms: number) {
  if (ms < 1000) return `${(ms / 1000).toFixed(1).replace(".", ",")} s`
  const s = Math.floor(ms / 1000)
  if (s < 60) return ms < 10000 ? `${(ms / 1000).toFixed(1).replace(".", ",")} s` : `${s} s`
  const m = Math.floor(s / 60)
  return `${m} min ${s % 60} s`
}

export const agentPlanLabelsIt: AgentPlanLabels = {
  title: "Piano",
  status: { pending: "In attesa", running: "In corso", done: "Fatto", error: "Errore", skipped: "Saltato" },
  progress: (done, total) => `${done} di ${total} ${total === 1 ? "passo completato" : "passi completati"}`,
  duration: formatDuration,
  announce: (step, status) => `${step}: ${status.toLowerCase()}`,
  finished: (ms) => `Completato in ${formatDuration(ms)}`,
  progressLabel: "Avanzamento del piano",
}

/* ───────────────── Icone di stato ───────────────── */

function StatusIcon({ status, animate, small }: { status: PlanStepStatus; animate: boolean; small?: boolean }) {
  const size = small ? "size-4" : "size-5"
  if (status === "running")
    return (
      <span className={cn("relative flex shrink-0 items-center justify-center rounded-full bg-card shadow-[0_0_0_4px_color-mix(in_oklch,var(--brand)_12%,transparent)]", size)} aria-hidden="true">
        <svg viewBox="0 0 20 20" className="absolute inset-0 size-full motion-safe:animate-spin motion-reduce:animate-[spin_2s_linear_infinite]">
          <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2" className="text-brand/20" />
          <path d="M10 2a8 8 0 0 1 8 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-brand" />
        </svg>
        <span className="size-1.5 rounded-full bg-brand motion-safe:animate-pulse" />
      </span>
    )
  if (status === "done")
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full bg-success text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_1px_2px_rgb(0_0_0/0.12)]",
          size,
          animate && "motion-safe:animate-[prompto-plan-pop_320ms_cubic-bezier(.3,1.5,.6,1)]"
        )}
      >
        <svg viewBox="0 0 16 16" className={small ? "size-2.5" : "size-3"}>
          <path
            d="M3.5 8.5l3 3 6-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            className={cn(animate && "motion-safe:[stroke-dasharray:1] motion-safe:animate-[prompto-plan-check_360ms_120ms_ease-out_both]")}
          />
        </svg>
      </span>
    )
  if (status === "error")
    return (
      <span aria-hidden="true" className={cn("flex shrink-0 items-center justify-center rounded-full bg-destructive text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]", size, animate && "motion-safe:animate-[prompto-plan-shake_380ms_ease-out]")}>
        <X className={small ? "size-2.5" : "size-3"} strokeWidth={3} />
      </span>
    )
  if (status === "skipped")
    return (
      <span aria-hidden="true" className={cn("flex shrink-0 items-center justify-center rounded-full bg-muted shadow-[inset_0_0_0_1px_var(--border)]", size)}>
        <span className="h-[1.5px] w-2 rounded-full bg-muted-foreground/70" />
      </span>
    )
  return <span aria-hidden="true" className={cn("shrink-0 rounded-full border-[1.5px] border-dashed border-muted-foreground/40 bg-card", size)} />
}

/* ───────────────── Tempo che scorre ───────────────── */

function useNow(active: boolean) {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 100)
    return () => window.clearInterval(id)
  }, [active])
  return now
}

function hasRunning(steps: PlanStep[]): boolean {
  return steps.some((s) => s.status === "running" || (s.substeps ? hasRunning(s.substeps) : false))
}

/* ───────────────── Passo ───────────────── */

function PlanStepItem({ step, now, labels, depth, isLast }: { step: PlanStep; now: number; labels: AgentPlanLabels; depth: number; isLast: boolean }) {
  const initial = React.useRef(step.status)
  const animate = initial.current !== step.status
  const small = depth > 0
  const time =
    step.status === "running" && step.startedAt ? Math.max(0, now - step.startedAt) : step.status === "done" || step.status === "error" ? step.duration : undefined

  return (
    <li data-status={step.status} className="relative grid grid-cols-[auto_1fr] gap-x-3">
      {/* Linea di collegamento */}
      {!isLast && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-6 bottom-0 w-px transition-colors duration-300",
            small ? "left-[7.5px] top-5" : "left-[9.5px]",
            step.status === "done" ? "bg-[linear-gradient(to_bottom,color-mix(in_oklch,var(--success)_55%,transparent),color-mix(in_oklch,var(--success)_20%,transparent))]" : step.status === "running" ? "bg-[linear-gradient(to_bottom,color-mix(in_oklch,var(--brand)_45%,transparent),var(--border))]" : "bg-border"
          )}
        />
      )}
      <div className={cn("relative z-[1] pt-0.5", small && "pt-[3px]")}>
        <StatusIcon status={step.status} animate={animate} small={small} />
      </div>
      <div className={cn("min-w-0", isLast ? "pb-0" : small ? "pb-2" : "pb-4")}>
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              "min-w-0 flex-1 leading-6 transition-colors duration-200",
              small ? "text-[13px]" : "text-sm font-medium",
              step.status === "pending" && "text-muted-foreground",
              step.status === "running" && "font-semibold text-foreground",
              step.status === "done" && "text-foreground/85",
              step.status === "error" && "text-destructive",
              step.status === "skipped" && "text-muted-foreground line-through decoration-muted-foreground/50"
            )}
          >
            {step.title}
            <span className="sr-only"> — {labels.status[step.status]}</span>
          </span>
          {step.status === "skipped" && (
            <span className="shrink-0 rounded-full bg-muted px-2 py-px text-[10.5px] font-semibold text-muted-foreground ring-1 ring-border ring-inset">{labels.status.skipped}</span>
          )}
          {time !== undefined && (
            <span
              className={cn(
                "shrink-0 font-mono text-[11px] tabular-nums",
                step.status === "running" ? "rounded-full bg-brand/10 px-1.5 py-px text-brand ring-1 ring-brand/20 ring-inset" : "text-muted-foreground/80"
              )}
            >
              {labels.duration(time)}
            </span>
          )}
        </div>
        {step.description && <div className="mt-0.5 text-[13px] leading-5 text-muted-foreground">{step.description}</div>}
        {step.status === "error" && step.error && (
          <div className="mt-1.5 rounded-[10px] bg-destructive/[0.07] px-2.5 py-1.5 text-[12.5px] leading-5 text-destructive shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--destructive)_20%,transparent)]">
            {step.error}
          </div>
        )}
        {step.substeps && step.substeps.length > 0 && (
          <ol className="mt-2">
            {step.substeps.map((s, i) => (
              <PlanStepItem key={s.id} step={s} now={now} labels={labels} depth={depth + 1} isLast={i === step.substeps!.length - 1} />
            ))}
          </ol>
        )}
      </div>
    </li>
  )
}

/* ───────────────── Annunci ───────────────── */

function textOf(step: PlanStep) {
  return step.textValue ?? (typeof step.title === "string" ? step.title : step.id)
}

function useAnnouncements(steps: PlanStep[], labels: AgentPlanLabels) {
  const prev = React.useRef<Map<string, PlanStepStatus> | null>(null)
  const [message, setMessage] = React.useState("")
  React.useEffect(() => {
    const map = new Map<string, PlanStepStatus>()
    const flat: PlanStep[] = []
    const walk = (list: PlanStep[]) => list.forEach((s) => (flat.push(s), map.set(s.id, s.status), s.substeps && walk(s.substeps)))
    walk(steps)
    if (prev.current) {
      const changed = flat.filter((s) => prev.current!.get(s.id) !== s.status && s.status !== "pending")
      if (changed.length) setMessage(changed.map((s) => labels.announce(textOf(s), labels.status[s.status])).join(". "))
    }
    prev.current = map
  }, [steps, labels])
  return message
}

/* ───────────────── Piano ───────────────── */

export interface AgentPlanProps extends Omit<React.ComponentProps<"div">, "title"> {
  steps: PlanStep[]
  /** Titolo (default "Piano") */
  title?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Si chiude automaticamente quando tutti i passi sono conclusi (default false) */
  collapseOnComplete?: boolean
  labels?: Partial<AgentPlanLabels>
}

export function AgentPlan({
  steps,
  title,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  collapseOnComplete = false,
  labels,
  className,
  ...props
}: AgentPlanProps) {
  const l = React.useMemo(() => ({ ...agentPlanLabelsIt, ...labels }), [labels])
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen)
  const open = openProp ?? internalOpen
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInternalOpen(next)
    onOpenChange?.(next)
  }
  const running = hasRunning(steps)
  const now = useNow(running)
  const message = useAnnouncements(steps, l)
  const id = React.useId()

  const total = steps.length
  const completed = steps.filter((s) => s.status === "done" || s.status === "skipped").length
  // Il piano è "fallito" solo se l'ultimo passo eseguito è in errore (un errore poi recuperato non lo è)
  const failed = [...steps].reverse().find((s) => s.status !== "pending")?.status === "error"
  const finished = steps.every((s) => s.status === "done" || s.status === "skipped" || s.status === "error")
  const pct = total ? Math.round((completed / total) * 100) : 0
  const totalMs = steps.reduce((acc, s) => acc + (s.duration ?? 0), 0)
  const current = steps.find((s) => s.status === "running")

  const wasFinished = React.useRef(finished)
  React.useEffect(() => {
    if (collapseOnComplete && finished && !wasFinished.current && !failed) {
      const t = window.setTimeout(() => {
        if (openProp === undefined) setInternalOpen(false)
        onOpenChange?.(false)
      }, 900)
      wasFinished.current = finished
      return () => window.clearTimeout(t)
    }
    wasFinished.current = finished
  }, [finished, failed, collapseOnComplete, openProp, onOpenChange])

  return (
    <div
      data-slot="agent-plan"
      data-state={open ? "open" : "closed"}
      className={cn(
        "w-full overflow-hidden rounded-2xl bg-card text-card-foreground",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]",
        className
      )}
      {...props}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-steps`}
        onClick={() => setOpen(!open)}
        className="group/plan flex w-full cursor-pointer items-center gap-3 px-4 pt-3.5 pb-3 text-left outline-none transition-colors duration-150 hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:shadow-[inset_0_0_0_2px_color-mix(in_oklch,var(--brand)_45%,transparent)]"
      >
        <span
          className={cn(
            "relative flex size-9 shrink-0 items-center justify-center rounded-[11px] ring-1 ring-inset transition-colors duration-300 shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]",
            failed ? "bg-destructive/10 text-destructive ring-destructive/20" : finished ? "bg-success/10 text-success ring-success/20" : "bg-brand/10 text-brand ring-brand/20"
          )}
        >
          <ListChecks aria-hidden="true" className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 font-display text-[15px] leading-tight font-semibold tracking-[-0.02em]">{title ?? l.title}</span>
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
            {finished && !failed ? l.finished(totalMs) : current && !open ? current.title : l.progress(completed, total)}
          </span>
        </span>
        <span
          className={cn(
            "shrink-0 font-display text-[15px] font-semibold tracking-[-0.02em] tabular-nums transition-colors duration-300",
            failed ? "text-destructive" : finished ? "text-success" : "text-foreground"
          )}
        >
          {pct}
          <span className="ml-px text-[11px] text-muted-foreground">%</span>
        </span>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 group-hover/plan:bg-muted group-hover/plan:text-foreground">
          <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform duration-200 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none", open && "rotate-180")} />
        </span>
      </button>

      <div className="px-4 pb-1">
        <div
          role="progressbar"
          aria-label={l.progressLabel}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={completed}
          aria-valuetext={l.progress(completed, total)}
          className="h-1.5 overflow-hidden rounded-full bg-muted shadow-[inset_0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/40"
        >
          <div
            className={cn(
              "relative h-full rounded-full transition-[width,background-color] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none",
              failed ? "bg-destructive" : finished ? "bg-success" : "bg-brand shadow-[0_0_10px_-1px_var(--brand)]"
            )}
            style={{ width: `${pct}%` }}
          >
            {running && (
              <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.45),transparent)] bg-[length:50%_100%] bg-no-repeat motion-safe:animate-[prompto-plan-sheen_1.4s_linear_infinite]" />
            )}
          </div>
        </div>
      </div>

      <div
        id={`${id}-steps`}
        inert={!open}
        className={cn("grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
      >
        <div className="overflow-hidden">
          <ol className="mx-4 mt-3 mb-4 border-t border-dashed border-border/70 pt-4">
            {steps.map((s, i) => (
              <PlanStepItem key={s.id} step={s} now={now} labels={l} depth={0} isLast={i === steps.length - 1} />
            ))}
          </ol>
        </div>
      </div>
      <div className="h-2" aria-hidden="true" hidden={open} />
      <span className="sr-only" role="status" aria-live="polite">
        {message}
      </span>
      <style href="prompto-agent-plan" precedence="prompto">{`@keyframes prompto-plan-check{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes prompto-plan-pop{0%{transform:scale(.6);opacity:.4}100%{transform:scale(1);opacity:1}}@keyframes prompto-plan-shake{0%,100%{transform:none}25%{transform:translateX(-2px)}75%{transform:translateX(2px)}}@keyframes prompto-plan-sheen{from{background-position:-100% 0}to{background-position:200% 0}}`}</style>
    </div>
  )
}
