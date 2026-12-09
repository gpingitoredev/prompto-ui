import * as React from "react"
import { Ban, CheckCheck, ChevronDown, CircleCheck, ShieldAlert, ShieldCheck, ShieldQuestion, Terminal } from "lucide-react"
import { cn } from "@/lib/utils"

export type ApprovalRisk = "low" | "medium" | "high"
export type ApprovalDecision = "allow-once" | "allow-always" | "deny"
export type ApprovalStatus = "pending" | ApprovalDecision

export interface ApprovalParam {
  label: string
  value: React.ReactNode
  /** Mostra il valore in carattere monospaziato */
  mono?: boolean
}

export interface ApprovalCardLabels {
  risk: Record<ApprovalRisk, string>
  /** Intestazione piccola sopra il titolo */
  request: string
  showDetails: string
  hideDetails: string
  command: string
  allowOnce: string
  allowAlways: string
  deny: string
  /** Messaggi di stato dopo la scelta */
  status: Record<ApprovalDecision, string>
  /** Spiegazione quando "Consenti sempre" non è disponibile (rischio alto) */
  alwaysUnavailable: string
  /** Annuncio per screen reader delle scorciatoie */
  shortcutsHint: string
  /** Suffisso "per <strumento>" nello stato "sempre" */
  forTool: (tool: string) => string
}

export const approvalCardLabelsIt: ApprovalCardLabels = {
  risk: { low: "Rischio basso", medium: "Rischio medio", high: "Rischio alto" },
  request: "L'agente chiede il permesso",
  showDetails: "Mostra dettagli",
  hideDetails: "Nascondi dettagli",
  command: "Comando",
  allowOnce: "Consenti una volta",
  allowAlways: "Consenti sempre",
  deny: "Nega",
  status: { "allow-once": "Consentito una volta", "allow-always": "Consentito sempre", deny: "Negato: l'agente non eseguirà l'azione" },
  alwaysUnavailable: "Le azioni ad alto rischio richiedono sempre una conferma.",
  shortcutsHint: "Scorciatoie: Y consenti una volta, A consenti sempre, N nega.",
  forTool: (t) => `per ${t}`,
}

const RISK: Record<ApprovalRisk, { icon: typeof ShieldCheck; tile: string; badge: string; stripe: string }> = {
  low: {
    icon: ShieldCheck,
    tile: "bg-success/10 text-success shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--success)_25%,transparent)]",
    badge: "bg-success/10 text-success ring-success/25",
    stripe: "from-success/70",
  },
  medium: {
    icon: ShieldQuestion,
    tile: "bg-warning/12 text-[color-mix(in_oklch,var(--warning)_70%,var(--foreground))] shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--warning)_35%,transparent)]",
    badge: "bg-warning/12 text-[color-mix(in_oklch,var(--warning)_70%,var(--foreground))] ring-warning/30",
    stripe: "from-warning/80",
  },
  high: {
    icon: ShieldAlert,
    tile: "bg-destructive/10 text-destructive shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--destructive)_25%,transparent)]",
    badge: "bg-destructive/10 text-destructive ring-destructive/25",
    stripe: "from-destructive/80",
  },
}

export interface ApprovalCardProps extends Omit<React.ComponentProps<"div">, "title"> {
  title: React.ReactNode
  description?: React.ReactNode
  risk?: ApprovalRisk
  /** Icona dell'azione (sostituisce lo scudo di rischio nel riquadro) */
  icon?: React.ReactNode
  /** Nome dello strumento (es. "gmail.send") */
  tool?: string
  /** Parametri mostrati nei dettagli */
  params?: ApprovalParam[]
  /** Comando shell mostrato nei dettagli */
  command?: string
  /** Stato controllato */
  status?: ApprovalStatus
  defaultStatus?: ApprovalStatus
  onDecision?: (decision: ApprovalDecision) => void
  /** Mostra "Consenti sempre". Default: true tranne per rischio alto */
  allowAlways?: boolean
  /** Dettagli aperti all'avvio */
  defaultExpanded?: boolean
  /** Abilita Y / A / N quando la scheda ha il focus. Default true */
  shortcuts?: boolean
  /** Porta il focus sulla scheda al montaggio (per reagire subito alle scorciatoie) */
  autoFocus?: boolean
  labels?: Partial<ApprovalCardLabels>
}

export function ApprovalCard({
  title,
  description,
  risk = "medium",
  icon,
  tool,
  params,
  command,
  status: statusProp,
  defaultStatus = "pending",
  onDecision,
  allowAlways: allowAlwaysProp,
  defaultExpanded = false,
  shortcuts = true,
  autoFocus,
  labels: labelsProp,
  className,
  onKeyDown,
  ...props
}: ApprovalCardProps) {
  const labels = { ...approvalCardLabelsIt, ...labelsProp }
  const [inner, setInner] = React.useState<ApprovalStatus>(defaultStatus)
  const status = statusProp ?? inner
  const [expanded, setExpanded] = React.useState(defaultExpanded)
  const allowAlways = allowAlwaysProp ?? risk !== "high"
  const id = React.useId()
  const ref = React.useRef<HTMLDivElement>(null)
  const r = RISK[risk]
  const RiskIcon = r.icon
  const pending = status === "pending"
  const hasDetails = !!(params?.length || command)

  React.useEffect(() => {
    if (autoFocus) ref.current?.focus({ preventScroll: true })
  }, [autoFocus])

  const decide = (d: ApprovalDecision) => {
    if (!pending) return
    if (statusProp === undefined) setInner(d)
    onDecision?.(d)
  }

  const handleKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented || !shortcuts || !pending || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.target instanceof HTMLElement && e.target.closest("input,textarea,[contenteditable=true]")) return
    const k = e.key.toLowerCase()
    if (k === "y") decide("allow-once")
    else if (k === "a" && allowAlways) decide("allow-always")
    else if (k === "n") decide("deny")
    else return
    e.preventDefault()
  }

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={`${id}-title`}
      aria-describedby={shortcuts && pending ? `${id}-keys` : undefined}
      tabIndex={-1}
      data-slot="approval-card"
      data-risk={risk}
      data-status={status}
      onKeyDown={handleKey}
      className={cn(
        "relative w-full max-w-lg overflow-hidden rounded-2xl bg-card text-card-foreground outline-none",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.14)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]",
        "transition-shadow duration-200 focus-visible:shadow-[0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent),0_12px_32px_-16px_rgb(0_0_0/0.14)]",
        "dark:focus-visible:shadow-[0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_24%,transparent),inset_0_1px_0_rgb(255_255_255/0.04)]",
        className
      )}
      {...props}
    >
      {/* Filo colorato in alto che segnala il rischio */}
      <span aria-hidden className={cn("absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r to-transparent transition-opacity duration-300", r.stripe, !pending && "opacity-0")} />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute -top-16 -left-10 size-44 rounded-full bg-gradient-to-br to-transparent opacity-[0.10] blur-2xl transition-opacity duration-300 dark:opacity-[0.14]",
          r.stripe,
          !pending && "opacity-0 dark:opacity-0"
        )}
      />

      <div className="relative flex gap-3.5 p-4 pb-3">
        <span aria-hidden className={cn("relative flex size-10 shrink-0 items-center justify-center rounded-xl before:absolute before:inset-0 before:rounded-[inherit] before:shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] dark:before:shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] [&_svg]:size-5", r.tile)}>
          {icon ?? <RiskIcon />}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[11px] font-medium text-muted-foreground">{labels.request}</span>
            <span className={cn("inline-flex h-5 items-center gap-1 rounded-full px-2 text-[11px] font-semibold ring-1 ring-inset", r.badge)}>
              <RiskIcon aria-hidden className="size-3" />
              {labels.risk[risk]}
            </span>
          </div>
          <h3 id={`${id}-title`} className="font-display text-[15px] leading-snug font-semibold tracking-[-0.02em]">
            {title}
          </h3>
          {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
          {tool && (
            <code className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full bg-muted/70 py-0.5 pr-2 pl-1.5 font-mono text-[11px] text-foreground/75 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30">
              <span aria-hidden className="size-1.5 rounded-full bg-brand/70" />
              {tool}
            </code>
          )}
        </div>
      </div>

      {hasDetails && (
        <div className="px-4">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={`${id}-details`}
            onClick={() => setExpanded((x) => !x)}
            className="-mx-1.5 inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-1.5 text-xs font-semibold text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/20 motion-safe:active:scale-[0.97] aria-expanded:text-foreground"
          >
            <ChevronDown aria-hidden className={cn("size-3.5 transition-transform duration-200 motion-reduce:transition-none", expanded && "rotate-180")} />
            {expanded ? labels.hideDetails : labels.showDetails}
          </button>
          <div
            id={`${id}-details`}
            className={cn("grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none", expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
            inert={!expanded}
          >
            <div className="overflow-hidden">
              <div className="mt-2 mb-1 flex flex-col gap-2 rounded-xl bg-muted/50 p-3 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/15">
                {params && params.length > 0 && (
                  <dl className="grid grid-cols-[minmax(0,auto)_1fr] gap-x-4 gap-y-1.5 text-[13px]">
                    {params.map((p) => (
                      <React.Fragment key={p.label}>
                        <dt className="text-[12px] font-medium text-muted-foreground">{p.label}</dt>
                        <dd className={cn("min-w-0 break-words text-foreground", p.mono && "font-mono text-xs leading-5")}>{p.value}</dd>
                      </React.Fragment>
                    ))}
                  </dl>
                )}
                {command && (
                  <div className="flex flex-col gap-1">
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                      <Terminal aria-hidden className="size-3" />
                      {labels.command}
                    </span>
                    <pre className="overflow-x-auto rounded-[10px] bg-[oklch(0.17_0.014_285)] px-3 py-2 font-mono text-xs leading-5 text-[oklch(0.93_0.01_285)] shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_1px_2px_rgb(0_0_0/0.2)] dark:bg-black/40">
                      <span className="text-[oklch(0.72_0.14_287)] select-none">$ </span>
                      {command}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 pt-2 pb-4" aria-live="polite">
        {pending ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <DecisionButton tone={risk === "high" ? "destructive" : "brand"} onClick={() => decide("allow-once")} kbd={shortcuts ? "Y" : undefined}>
                {labels.allowOnce}
              </DecisionButton>
              {allowAlways && (
                <DecisionButton tone="outline" onClick={() => decide("allow-always")} kbd={shortcuts ? "A" : undefined}>
                  {labels.allowAlways}
                </DecisionButton>
              )}
              <DecisionButton tone="ghost" onClick={() => decide("deny")} kbd={shortcuts ? "N" : undefined} className="sm:ml-auto">
                {labels.deny}
              </DecisionButton>
            </div>
            {!allowAlways && risk === "high" && <p className="mt-2 text-[11px] text-muted-foreground">{labels.alwaysUnavailable}</p>}
            {shortcuts && (
              <span id={`${id}-keys`} className="sr-only">
                {labels.shortcutsHint}
              </span>
            )}
          </>
        ) : (
          <div
            className={cn(
              "flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium ring-1 ring-inset motion-safe:animate-in [&>svg]:motion-safe:animate-[prompto-approval-pop_320ms_cubic-bezier(.3,1.5,.6,1)]",
              status === "deny" ? "bg-muted text-muted-foreground ring-border dark:bg-input/25" : "bg-success/10 text-success ring-success/20 dark:bg-success/15"
            )}
          >
            {status === "deny" ? <Ban aria-hidden className="size-4" /> : status === "allow-always" ? <CheckCheck aria-hidden className="size-4" /> : <CircleCheck aria-hidden className="size-4" />}
            <span>
              {labels.status[status]}
              {status === "allow-always" && tool && <span className="font-normal opacity-80"> {labels.forTool(tool)}</span>}
            </span>
          </div>
        )}
      </div>
      <style href="prompto-approval-card" precedence="prompto">{`@keyframes prompto-approval-pop{0%{transform:scale(.5);opacity:0}100%{transform:scale(1);opacity:1}}`}</style>
    </div>
  )
}

const lift = "bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)]"
const TONES = {
  brand: `bg-brand text-brand-foreground hover:bg-brand/92 ${lift} shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_6px_18px_-8px_var(--brand)]`,
  destructive: `bg-destructive text-white hover:bg-destructive/92 ${lift} shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.15)]`,
  outline:
    "bg-card text-foreground hover:bg-accent shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-input/20 dark:shadow-[inset_0_0_0_1px_var(--input)]",
  ghost: "text-foreground/80 hover:bg-accent hover:text-foreground",
}

function DecisionButton({ tone, kbd, className, children, ...props }: React.ComponentProps<"button"> & { tone: keyof typeof TONES; kbd?: string }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-8 cursor-pointer items-center gap-2 rounded-[9px] px-3 text-[13px] font-semibold outline-none select-none",
        "transition-[background-color,box-shadow,transform] duration-150 motion-safe:active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-brand/25",
        TONES[tone],
        className
      )}
      {...props}
    >
      {children}
      {kbd && (
        <kbd
          aria-hidden
          className={cn(
            "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] px-1 font-sans text-[10px] font-bold",
            tone === "brand" || tone === "destructive" ? "bg-white/20 text-current" : "bg-background text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_var(--border)] dark:bg-input/40"
          )}
        >
          {kbd}
        </kbd>
      )}
    </button>
  )
}
