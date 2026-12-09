import * as React from "react"
import { AlertTriangle, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export type ContextMeterVariant = "ring" | "bar"
export type ContextBreakdownKey = "system" | "messages" | "files" | "tools"

export interface ContextSegment {
  id: string
  label: string
  tokens: number
  /** Colore CSS del segmento (default: scala violet chart-1…5) */
  color?: string
}

export interface ContextMeterPricing {
  /** € per milione di token in ingresso */
  input: number
  /** € per milione di token in uscita */
  output?: number
  /** Token di risposta previsti (per la stima) */
  outputTokens?: number
}

export interface ContextMeterLabels {
  title: string
  /** aria-label del trigger: "Contesto: 34% usato" */
  trigger: (percent: string) => string
  breakdown: Record<ContextBreakdownKey, string>
  free: string
  used: string
  cost: string
  costHint: (input: string, output?: string) => string
  warning: string
  danger: string
  formatTokens: (n: number) => string
  formatExact: (n: number) => string
  formatPercent: (ratio: number) => string
  formatCurrency: (n: number) => string
}

export const contextMeterLabelsIt: ContextMeterLabels = {
  title: "Finestra di contesto",
  trigger: (p) => `Contesto: ${p} usato`,
  breakdown: { system: "Prompt di sistema", messages: "Messaggi", files: "File", tools: "Strumenti" },
  free: "Libero",
  used: "token usati",
  cost: "Costo stimato",
  costHint: (i, o) => (o ? `${i}/M in ingresso · ${o}/M in uscita` : `${i}/M token in ingresso`),
  warning: "Il contesto si sta riempiendo: i messaggi più vecchi verranno riassunti.",
  danger: "Contesto quasi esaurito. Avvia una nuova chat per risultati migliori.",
  formatTokens: (n) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(".", ",")}M` : n >= 1000 ? `${(n / 1000).toFixed(n >= 100_000 ? 0 : 1).replace(".", ",")}k` : String(n)),
  formatExact: (n) => n.toLocaleString("it-IT"),
  formatPercent: (r) => `${Math.round(r * 100)}%`,
  formatCurrency: (n) => n.toLocaleString("it-IT", { style: "currency", currency: "EUR", minimumFractionDigits: n < 0.1 ? 3 : 2, maximumFractionDigits: n < 0.1 ? 4 : 2 }),
}

const PALETTE = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"]

export interface ContextMeterProps extends Omit<React.ComponentProps<"button">, "children"> {
  /** Capienza massima in token */
  max: number
  /** Ripartizione rapida per le quattro voci standard */
  breakdown?: Partial<Record<ContextBreakdownKey, number>>
  /** Ripartizione personalizzata (ha la precedenza su breakdown) */
  segments?: ContextSegment[]
  variant?: ContextMeterVariant
  pricing?: ContextMeterPricing
  /** Costo già calcolato in € (sostituisce la stima) */
  cost?: number
  /** Soglie (0–1) per avviso e pericolo. Default 0.75 e 0.9 */
  warnAt?: number
  dangerAt?: number
  /** Mostra il testo accanto all'indicatore. Default true */
  showValue?: boolean
  labels?: Partial<ContextMeterLabels>
}

export function ContextMeter({
  max,
  breakdown,
  segments: segmentsProp,
  variant = "ring",
  pricing,
  cost: costProp,
  warnAt = 0.75,
  dangerAt = 0.9,
  showValue = true,
  labels: labelsProp,
  className,
  ...props
}: ContextMeterProps) {
  const labels = { ...contextMeterLabelsIt, ...labelsProp }
  const segments: ContextSegment[] = (
    segmentsProp ??
    (["system", "messages", "files", "tools"] as const)
      .filter((k) => breakdown?.[k] !== undefined)
      .map((k): ContextSegment => ({ id: k, label: labels.breakdown[k], tokens: breakdown![k]! }))
  ).map((s, i) => ({ ...s, color: s.color ?? PALETTE[i % PALETTE.length] }))
  const used = segments.reduce((a, s) => a + s.tokens, 0)
  const ratio = max > 0 ? Math.min(1, used / max) : 0
  const level = ratio >= dangerAt ? "danger" : ratio >= warnAt ? "warning" : "ok"
  const tone = level === "danger" ? "var(--destructive)" : level === "warning" ? "var(--warning)" : "var(--brand)"
  const cost =
    costProp ?? (pricing ? (used / 1_000_000) * pricing.input + ((pricing.outputTokens ?? 0) / 1_000_000) * (pricing.output ?? 0) : undefined)
  const pct = labels.formatPercent(ratio)

  return (
    <Popover>
      <PopoverTrigger
        data-slot="context-meter"
        aria-label={labels.trigger(pct)}
        className={cn(
          "group/cm inline-flex h-8 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-muted/50 pr-2 pl-2 text-xs font-semibold text-muted-foreground tabular-nums outline-none select-none",
          "shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25",
          "transition-[background-color,color,box-shadow,transform] duration-150 ease-out hover:bg-muted/80 hover:text-foreground motion-safe:active:scale-[0.97] dark:hover:bg-input/40",
          "focus-visible:ring-4 focus-visible:ring-brand/20 data-[state=open]:bg-background data-[state=open]:text-foreground data-[state=open]:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_45%,var(--border))] dark:data-[state=open]:bg-input/15",
          className
        )}
        {...props}
      >
        {variant === "ring" ? (
          <Ring ratio={ratio} color={tone} />
        ) : (
          <span aria-hidden className="relative flex h-1.5 w-12 gap-px overflow-hidden rounded-full bg-foreground/10 sm:w-20 shadow-[inset_0_1px_1px_rgb(0_0_0/0.06)]">
            {segments.map((s) => (
              <span key={s.id} className="h-full transition-[width] duration-500 ease-out" style={{ width: `${(s.tokens / max) * 100}%`, background: level === "ok" ? s.color : tone }} />
            ))}
          </span>
        )}
        {showValue && <span className={cn(level === "danger" && "text-destructive", level === "warning" && "text-[color-mix(in_oklch,var(--warning)_70%,var(--foreground))]")}>{variant === "ring" ? pct : `${labels.formatTokens(used)} / ${labels.formatTokens(max)}`}</span>}
        <ChevronDown aria-hidden className="size-3 opacity-60 transition-transform duration-150 group-data-[state=open]/cm:rotate-180" />
      </PopoverTrigger>
      <PopoverContent side="top" align="end" className="w-80 p-0" aria-label={labels.title}>
        <div className="flex flex-col gap-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-xs font-medium text-muted-foreground">{labels.title}</span>
              <span
                className={cn(
                  "mt-0.5 font-display text-[28px] leading-none font-semibold tracking-[-0.03em] tabular-nums",
                  level === "danger" && "text-destructive",
                  level === "warning" && "text-[color-mix(in_oklch,var(--warning)_70%,var(--foreground))]"
                )}
              >
                {pct}
              </span>
            </div>
            <span className="mt-1 text-right text-xs text-muted-foreground tabular-nums">
              <span className="font-semibold text-foreground">{labels.formatExact(used)}</span> / {labels.formatExact(max)}
              <br />
              {labels.used}
            </span>
          </div>

          {/* Barra a segmenti */}
          <div
            role="meter"
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={used}
            aria-valuetext={`${pct} · ${labels.formatExact(used)} / ${labels.formatExact(max)}`}
            aria-label={labels.title}
            className="flex h-2.5 gap-[2px] overflow-hidden rounded-full bg-foreground/8 shadow-[inset_0_1px_2px_rgb(0_0_0/0.08)] dark:bg-input/40"
          >
            {segments.map((s) =>
              s.tokens > 0 ? (
                <span
                  key={s.id}
                  className="h-full shadow-[inset_0_1px_0_rgb(255_255_255/0.25)] transition-[width] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] first:rounded-l-full motion-reduce:transition-none"
                  style={{ width: `${(s.tokens / max) * 100}%`, background: s.color }}
                />
              ) : null
            )}
          </div>

          <ul className="flex flex-col gap-2 text-[13px]">
            {segments.map((s) => (
              <li key={s.id} className="flex items-center gap-2">
                <span aria-hidden className="size-2.5 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08),inset_0_1px_0_rgb(255_255_255/0.3)]" style={{ background: s.color }} />
                <span className="flex-1 text-foreground/85">{s.label}</span>
                <span className="font-medium tabular-nums">{labels.formatTokens(s.tokens)}</span>
                <span className="w-10 text-right text-xs text-muted-foreground tabular-nums">{labels.formatPercent(max ? s.tokens / max : 0)}</span>
              </li>
            ))}
            <li className="flex items-center gap-2 border-t border-dashed border-border/70 pt-2 text-muted-foreground">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-foreground/10 shadow-[inset_0_0_0_1px_var(--border)]" />
              <span className="flex-1">{labels.free}</span>
              <span className="tabular-nums">{labels.formatTokens(Math.max(0, max - used))}</span>
              <span className="w-10 text-right text-xs tabular-nums">{labels.formatPercent(1 - ratio)}</span>
            </li>
          </ul>

          {level !== "ok" && (
            <p
              className={cn(
                "flex gap-2 rounded-xl px-3 py-2 text-xs leading-relaxed ring-1 ring-inset",
                level === "danger" ? "bg-destructive/10 text-destructive ring-destructive/20" : "bg-warning/12 text-[color-mix(in_oklch,var(--warning)_65%,var(--foreground))] ring-warning/30"
              )}
            >
              <AlertTriangle aria-hidden className="mt-px size-3.5 shrink-0" />
              {level === "danger" ? labels.danger : labels.warning}
            </p>
          )}
        </div>

        {cost !== undefined && (
          <div className="flex items-center justify-between gap-3 rounded-b-xl border-t border-border/70 bg-muted/40 px-4 py-3 dark:bg-input/10">
            <span className="flex flex-col">
              <span className="text-xs font-semibold">{labels.cost}</span>
              {pricing && (
                <span className="text-[11px] text-muted-foreground">
                  {labels.costHint(labels.formatCurrency(pricing.input), pricing.output !== undefined ? labels.formatCurrency(pricing.output) : undefined)}
                </span>
              )}
            </span>
            <span className="font-display text-base font-semibold tracking-[-0.02em] tabular-nums">≈ {labels.formatCurrency(cost)}</span>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

function Ring({ ratio, color }: { ratio: number; color: string }) {
  const r = 7
  const c = 2 * Math.PI * r
  return (
    <svg aria-hidden viewBox="0 0 18 18" className="size-[18px] -rotate-90">
      <circle cx="9" cy="9" r={r} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="2.5" />
      <circle
        cx="9"
        cy="9"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - ratio)}
        className="transition-[stroke-dashoffset,stroke] duration-500 ease-out motion-reduce:transition-none"
      />
    </svg>
  )
}
