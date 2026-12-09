import * as React from "react"
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

const keyframes = `@keyframes prompto-spark-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}@keyframes prompto-spark-fill{from{opacity:0}to{opacity:1}}@keyframes prompto-stat-shimmer{from{background-position:150% 0}to{background-position:-50% 0}}`

/* ───────────────── Sparkline ───────────────── */

export interface SparklineProps extends Omit<React.ComponentProps<"svg">, "children"> {
  data: number[]
  /** Riempimento sfumato sotto la linea. */
  area?: boolean
  /** Evidenzia l'ultimo punto. */
  dot?: boolean
  strokeWidth?: number
}

function buildPath(points: [number, number][]) {
  if (points.length < 2) return ""
  // Curva Catmull-Rom convertita in Bézier per una linea morbida.
  let d = `M${points[0][0]},${points[0][1]}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = points[i + 2] ?? p2
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`
  }
  return d
}

/** Mini grafico a linea in SVG. Il colore segue `currentColor` (usa le classi text-*). */
export function Sparkline({ data, area = true, dot = true, strokeWidth = 1.75, className, ...props }: SparklineProps) {
  const id = React.useId().replace(/:/g, "")
  const W = 120
  const H = 40
  const pad = 3
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const points = data.map((v, i): [number, number] => [
    (i / Math.max(data.length - 1, 1)) * W,
    pad + (1 - (v - min) / range) * (H - pad * 2),
  ])
  const line = buildPath(points)
  const last = points[points.length - 1]

  return (
    <>
    <style href="prompto-sparkline" precedence="prompto">
      {keyframes}
    </style>
    <svg
      data-slot="sparkline"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden
      className={cn("h-10 w-full overflow-visible text-brand", className)}
      {...props}
    >
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity={0.22} />
          <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
      </defs>
      {area && line && (
        <path
          d={`${line} L${W},${H} L0,${H} Z`}
          fill={`url(#spark-${id})`}
          className="motion-safe:animate-[prompto-spark-fill_600ms_ease-out_200ms_both]"
        />
      )}
      {line && (
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          strokeDasharray={1}
          className="motion-safe:animate-[prompto-spark-draw_900ms_cubic-bezier(0.65,0,0.35,1)_both]"
        />
      )}
      {dot && last && (
        <circle
          cx={last[0]}
          cy={last[1]}
          r={5}
          fill="currentColor"
          fillOpacity={0.18}
          className="motion-safe:animate-[prompto-spark-fill_300ms_ease-out_800ms_both]"
        />
      )}
      {dot && last && (
        <circle
          cx={last[0]}
          cy={last[1]}
          r={2.5}
          fill="currentColor"
          vectorEffect="non-scaling-stroke"
          className="motion-safe:animate-[prompto-spark-fill_300ms_ease-out_800ms_both]"
        />
      )}
    </svg>
    </>
  )
}

/* ───────────────── Stat card ───────────────── */

const variants = {
  default: "bg-card text-card-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
  muted: "bg-muted/55 text-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20",
  brand:
    "bg-gradient-to-b from-brand/[0.08] to-card text-card-foreground shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_22%,var(--border)),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_color-mix(in_oklch,var(--brand)_35%,transparent)] dark:from-brand/15 dark:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_30%,var(--border)),inset_0_1px_0_rgb(255_255_255/0.06)]",
} as const

export interface StatCardLabels {
  /** Confronto di default dopo la variazione */
  comparison: string
  /** Testo per screen reader prima della variazione */
  increase: string
  decrease: string
  noChange: string
  /** Formatta la variazione percentuale (valore con segno) */
  formatDelta: (delta: number) => string
}

export const statCardLabelsIt: StatCardLabels = {
  comparison: "rispetto al mese scorso",
  increase: "Aumento del",
  decrease: "Calo del",
  noChange: "Variazione",
  formatDelta: (delta) =>
    `${delta > 0 ? "+" : delta < 0 ? "−" : ""}${new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 }).format(Math.abs(delta))}%`,
}

export interface StatCardProps extends Omit<React.ComponentProps<"div">, "children"> {
  label: React.ReactNode
  value: React.ReactNode
  /** Variazione percentuale (es. 12.5 = +12,5%). */
  delta?: number
  /** Testo di confronto dopo la variazione. */
  comparison?: React.ReactNode
  /** Se true, una diminuzione è positiva (es. tasso di abbandono, tempo di risposta). */
  invertDelta?: boolean
  /** Dati per la sparkline. */
  data?: number[]
  icon?: React.ReactNode
  /** Azione o menu in alto a destra. */
  action?: React.ReactNode
  variant?: keyof typeof variants
  /** Testi dell'interfaccia (default: italiano). `comparison` ha la precedenza su `labels.comparison`. */
  labels?: Partial<StatCardLabels>
  /** Mostra uno scheletro animato al posto di valore, variazione e grafico. */
  loading?: boolean
}

const shimmer =
  "rounded-md bg-[linear-gradient(90deg,var(--muted)_0%,color-mix(in_oklch,var(--muted)_40%,var(--background))_50%,var(--muted)_100%)] bg-[length:200%_100%] motion-safe:animate-[prompto-stat-shimmer_1.4s_ease-in-out_infinite] dark:bg-[linear-gradient(90deg,var(--muted)_0%,color-mix(in_oklch,var(--muted)_60%,var(--foreground)_6%)_50%,var(--muted)_100%)]"

export function StatCard({
  label,
  value,
  delta,
  comparison: comparisonProp,
  invertDelta = false,
  data,
  icon,
  action,
  variant = "default",
  labels,
  loading = false,
  className,
  ...props
}: StatCardProps) {
  const l = { ...statCardLabelsIt, ...labels }
  const comparison = comparisonProp === undefined ? l.comparison : comparisonProp
  const direction = delta == null || delta === 0 ? "flat" : delta > 0 ? "up" : "down"
  const good = direction === "flat" ? null : (direction === "up") !== invertDelta
  const DeltaIcon = direction === "up" ? ArrowUpRight : direction === "down" ? ArrowDownRight : Minus
  const formatted = delta == null ? null : l.formatDelta(delta)

  return (
    <div
      data-slot="stat-card"
      data-variant={variant}
      aria-busy={loading || undefined}
      className={cn("relative flex flex-col gap-4 overflow-hidden rounded-2xl p-5", variants[variant], className)}
      {...props}
    >
      {variant === "brand" && (
        <span
          aria-hidden
          className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-brand/15 blur-3xl dark:bg-brand/20"
        />
      )}
      {loading && (
        <style href="prompto-sparkline" precedence="prompto">
          {keyframes}
        </style>
      )}
      <div className="relative flex items-center gap-2.5">
        {icon && (
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-background text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.03),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-input/30 dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.05)] [&_svg]:size-4",
              variant === "brand" && "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent)] dark:bg-brand/15"
            )}
          >
            {icon}
          </span>
        )}
        <span className="text-sm font-semibold text-muted-foreground">{label}</span>
        {action && <span className="ml-auto">{action}</span>}
      </div>

      {loading ? (
        <div className="relative flex items-end justify-between gap-4">
          <div className="grid gap-2.5">
            <span className={cn(shimmer, "h-8 w-32")} />
            <span className={cn(shimmer, "h-5 w-40 rounded-full")} />
          </div>
          <span className={cn(shimmer, "h-11 w-24 rounded-lg")} />
        </div>
      ) : (
      <div className="relative flex items-end justify-between gap-4">
        <div className="grid min-w-0 gap-2">
          <span className="truncate font-display text-3xl leading-none font-semibold tracking-[-0.035em] tabular-nums">{value}</span>
          {formatted && (
            <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-semibold tabular-nums ring-1 ring-inset",
                  good === true && "bg-success/10 text-[color-mix(in_oklch,var(--success)_85%,var(--foreground))] ring-success/20 dark:text-success",
                  good === false && "bg-destructive/10 text-destructive ring-destructive/20",
                  good === null && "bg-muted text-muted-foreground ring-border"
                )}
              >
                <DeltaIcon className="size-3.5" strokeWidth={2.25} aria-hidden />
                <span className="sr-only">{direction === "up" ? l.increase : direction === "down" ? l.decrease : l.noChange}</span>
                {formatted}
              </span>
              {comparison && <span className="text-muted-foreground">{comparison}</span>}
            </span>
          )}
        </div>
        {data && data.length > 1 && (
          <Sparkline
            data={data}
            className={cn(
              "h-11 w-24 shrink-0",
              good === false ? "text-destructive" : "text-brand"
            )}
          />
        )}
      </div>
      )}
    </div>
  )
}
