import * as React from "react"
import { Check, CheckCircle2, ChevronDown, CircleDashed, Copy, Loader2, Wrench, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"

export type ToolCallStatus = "pending" | "running" | "completed" | "error"

export interface ToolCallLabels {
  /** Etichette di stato */
  status: Record<ToolCallStatus, string>
  /** Etichetta della sezione parametri */
  input: string
  /** Etichetta della sezione risultato */
  output: string
  /** Messaggio mostrato finché non c'è un risultato */
  outputPlaceholder: string
  /** aria-label del pulsante copia (label = etichetta della sezione) */
  copy: (label: string) => string
  /** aria-label dopo la copia */
  copied: (label: string) => string
  /** Annuncio live: "nome: stato" */
  announce: (name: string, status: string) => string
  /** Formatta la durata (ms) */
  duration: (ms: number) => string
}

function formatMs(ms: number) {
  if (ms < 1000) return `${Math.round(ms)} ms`
  return `${(ms / 1000).toFixed(ms < 10000 ? 1 : 0).replace(".", ",")} s`
}

export const toolCallLabelsIt: ToolCallLabels = {
  status: { pending: "In attesa", running: "In esecuzione", completed: "Completato", error: "Errore" },
  input: "Parametri",
  output: "Risultato",
  outputPlaceholder: "Il risultato apparirà qui al termine dell'esecuzione.",
  copy: (label) => `Copia ${label.toLowerCase()}`,
  copied: (label) => `${label} copiato`,
  announce: (name, status) => `${name}: ${status}`,
  duration: formatMs,
}

const statusMeta: Record<ToolCallStatus, { icon: typeof Check; className: string; iconClass?: string }> = {
  pending: { icon: CircleDashed, className: "bg-muted text-muted-foreground ring-border" },
  running: { icon: Loader2, className: "bg-brand/10 text-brand ring-brand/20 dark:bg-brand/15", iconClass: "motion-safe:animate-spin" },
  completed: { icon: CheckCircle2, className: "bg-success/10 text-success ring-success/20 dark:bg-success/15" },
  error: { icon: XCircle, className: "bg-destructive/10 text-destructive ring-destructive/20 dark:bg-destructive/15" },
}

/* ───────────────── JSON evidenziato ───────────────── */

const JSON_TOKEN = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g

function highlightJson(json: string): React.ReactNode[] {
  const out: React.ReactNode[] = []
  let last = 0
  let k = 0
  for (const m of json.matchAll(JSON_TOKEN)) {
    const i = m.index ?? 0
    if (i > last) out.push(<span key={k++} className="text-muted-foreground">{json.slice(last, i)}</span>)
    if (m[1] && m[2]) {
      out.push(<span key={k++} className="text-brand">{m[1]}</span>, <span key={k++} className="text-muted-foreground">{m[2]}</span>)
    } else if (m[1]) {
      out.push(<span key={k++} className="text-success">{m[1]}</span>)
    } else if (m[3]) {
      out.push(<span key={k++} className="text-chart-3 italic dark:text-chart-2">{m[3]}</span>)
    } else {
      out.push(<span key={k++} className="text-chart-3 dark:text-chart-2">{m[4]}</span>)
    }
    last = i + m[0].length
  }
  if (last < json.length) out.push(<span key={k++} className="text-muted-foreground">{json.slice(last)}</span>)
  return out
}

function toJson(value: unknown) {
  if (typeof value === "string") {
    try {
      return JSON.stringify(JSON.parse(value), null, 2)
    } catch {
      return value
    }
  }
  return JSON.stringify(value, null, 2) ?? String(value)
}

export function JsonView({
  label,
  value,
  className,
  labels,
}: {
  label: string
  value: unknown
  className?: string
  labels?: Partial<Pick<ToolCallLabels, "copy" | "copied">>
}) {
  const l = { ...toolCallLabelsIt, ...labels }
  const json = React.useMemo(() => toJson(value), [value])
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1600)
    return () => window.clearTimeout(t)
  }, [copied])
  return (
    <div data-slot="json-view" className={cn("group/json relative min-w-0", className)}>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">{label}</span>
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(json).then(() => setCopied(true), () => {})}
          aria-label={copied ? l.copied(label) : l.copy(label)}
          className="inline-flex size-6 cursor-pointer items-center justify-center rounded-lg text-muted-foreground opacity-0 outline-none transition-[opacity,background-color,color,transform] duration-150 group-hover/json:opacity-100 hover:bg-accent hover:text-foreground focus-visible:opacity-100 focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.92] [@media(hover:none)]:opacity-100"
        >
          {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
        </button>
      </div>
      <pre className="max-h-72 max-w-full overflow-auto rounded-[10px] bg-background/70 p-3 font-mono text-[12.5px] leading-5 shadow-[inset_0_0_0_1px_var(--border)] [scrollbar-width:thin] dark:bg-black/25">
        <code>{highlightJson(json)}</code>
      </pre>
    </div>
  )
}

/* ───────────────── Card ───────────────── */

export interface ToolCallProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** Nome dello strumento, es. "cerca_web" */
  name: string
  /** Etichetta leggibile opzionale mostrata accanto al nome */
  title?: React.ReactNode
  status: ToolCallStatus
  input?: unknown
  output?: unknown
  /** Messaggio d'errore (status="error") */
  error?: string
  /** Durata in millisecondi */
  duration?: number
  icon?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Testi dell'interfaccia (default: italiano) */
  labels?: Partial<ToolCallLabels>
}

export function ToolCall({
  name,
  title,
  status,
  input,
  output,
  error,
  duration,
  icon,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  labels,
  className,
  ...props
}: ToolCallProps) {
  const l: ToolCallLabels = { ...toolCallLabelsIt, ...labels, status: { ...toolCallLabelsIt.status, ...labels?.status } }
  const [inner, setInner] = React.useState(defaultOpen)
  const open = openProp ?? inner
  const toggle = () => {
    setInner(!open)
    onOpenChange?.(!open)
  }
  const id = React.useId()
  const meta = statusMeta[status]
  const StatusIcon = meta.icon
  const hasBody = input !== undefined || output !== undefined || !!error

  return (
    <div
      data-slot="tool-call"
      data-status={status}
      className={cn(
        "w-full overflow-hidden rounded-2xl bg-card text-card-foreground transition-shadow duration-200",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-14px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        status === "running" && "shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_40%,var(--border)),0_0_0_4px_color-mix(in_oklch,var(--brand)_8%,transparent),0_8px_24px_-14px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_45%,var(--border)),inset_0_1px_0_rgb(255_255_255/0.05)]",
        status === "error" && "shadow-[0_0_0_1px_color-mix(in_oklch,var(--destructive)_35%,var(--border)),0_8px_24px_-14px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_color-mix(in_oklch,var(--destructive)_40%,var(--border)),inset_0_1px_0_rgb(255_255_255/0.05)]",
        className
      )}
      {...props}
    >
      <button
        type="button"
        onClick={toggle}
        disabled={!hasBody}
        aria-expanded={hasBody ? open : undefined}
        aria-controls={hasBody ? id : undefined}
        className="group/head flex w-full cursor-pointer items-center gap-3 px-3.5 py-3 text-left outline-none transition-colors duration-150 hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:ring-4 focus-visible:ring-brand/25 focus-visible:ring-inset disabled:cursor-default disabled:hover:bg-transparent"
      >
        <span
          aria-hidden
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-[10px] transition-[background-color,color,box-shadow] duration-200 [&_svg]:size-4",
            status === "running"
              ? "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_30%,transparent),0_6px_16px_-10px_var(--brand)] dark:bg-brand/20"
              : status === "error"
                ? "bg-destructive/10 text-destructive shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--destructive)_25%,transparent)] dark:bg-destructive/15"
                : "bg-card text-foreground/75 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-input/30 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]"
          )}
        >
          {icon ?? <Wrench />}
        </span>
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
          <span className="min-w-0 font-mono text-[13px] font-semibold tracking-[-0.01em] break-words">
            {name.split(/(?<=[_.\-/])/).map((part, i) => (
              <React.Fragment key={i}>
                {i > 0 && <wbr />}
                {part}
              </React.Fragment>
            ))}
          </span>
          {title && <span className="min-w-0 text-sm text-muted-foreground break-words">{title}</span>}
        </span>
        {duration !== undefined && status !== "running" && status !== "pending" && (
          <span className="hidden font-mono text-xs text-muted-foreground tabular-nums sm:inline">{l.duration(duration)}</span>
        )}
        <span className={cn("inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-semibold ring-1 ring-inset", meta.className)}>
          <StatusIcon className={cn("size-3.5", meta.iconClass)} />
          {l.status[status]}
        </span>
        {hasBody && <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-[transform,color] duration-200 group-hover/head:text-foreground", open && "rotate-180")} />}
      </button>
      {status === "running" && (
        <div aria-hidden className="relative h-px overflow-hidden bg-border">
          <span className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-brand to-transparent motion-safe:animate-[prompto-tool-scan_1.4s_ease-in-out_infinite]" />
          <style href="prompto-tool-scan" precedence="prompto">{`@keyframes prompto-tool-scan{from{left:-33%}to{left:100%}}`}</style>
        </div>
      )}
      {hasBody && (
        <div
          id={id}
          inert={!open}
          className={cn("grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
        >
          <div className="min-w-0 overflow-hidden">
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 border-t border-border/70 bg-muted/20 px-3.5 py-3.5 dark:bg-black/10">
              {input !== undefined && <JsonView label={l.input} value={input} labels={l} />}
              {status === "error" && error ? (
                <div role="alert" className="rounded-[10px] bg-destructive/[0.06] p-3 shadow-[inset_2px_0_0_var(--destructive),inset_0_0_0_1px_color-mix(in_oklch,var(--destructive)_25%,transparent)] font-mono text-[12.5px] leading-5 text-destructive">
                  {error}
                </div>
              ) : output !== undefined ? (
                <JsonView label={l.output} value={output} labels={l} />
              ) : (
                status !== "error" && <p className="text-xs text-muted-foreground">{l.outputPlaceholder}</p>
              )}
            </div>
          </div>
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {l.announce(name, l.status[status])}
      </span>
    </div>
  )
}
