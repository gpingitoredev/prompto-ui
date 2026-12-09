import * as React from "react"
import { Legend, ResponsiveContainer, Tooltip } from "recharts"
import { cn } from "@/lib/utils"

/* ───────────────────────── Configurazione ───────────────────────── */

/** Tema: un colore unico oppure un colore per il tema chiaro e uno per lo scuro */
export type ChartSeriesConfig = {
  label?: React.ReactNode
  icon?: React.ComponentType<{ className?: string }>
} & ({ color?: string; theme?: never } | { color?: never; theme: { light: string; dark: string } })

/** Mappa serie → etichetta e colore. Ogni chiave diventa la variabile CSS `--color-<chiave>`. */
export type ChartConfig = Record<string, ChartSeriesConfig>

export interface ChartLabels {
  /** Riga del totale nel tooltip */
  total: string
  /** Annuncio quando una serie viene nascosta o mostrata dalla legenda */
  seriesToggled: (label: string, visible: boolean) => string
  /** Nome accessibile del gruppo della legenda */
  legend: string
}

export const chartLabelsIt: ChartLabels = {
  total: "Totale",
  seriesToggled: (label, visible) => (visible ? `${label} visibile` : `${label} nascosta`),
  legend: "Serie del grafico",
}

/** Palette violet di Prompto: --chart-1 … --chart-5 */
export const chartColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"] as const

/* ───────────────────────── Formattazione it-IT ───────────────────────── */

const numberFormat = new Intl.NumberFormat("it-IT", { useGrouping: "always", maximumFractionDigits: 2 })

/** Formatta un numero in italiano: 48.290,5 — accetta opzioni Intl (es. { style: "currency", currency: "EUR" }) */
export function formatChartNumber(value: unknown, options?: Intl.NumberFormatOptions) {
  const n = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(n)) return String(value ?? "")
  return options ? new Intl.NumberFormat("it-IT", { useGrouping: "always", ...options }).format(n) : numberFormat.format(n)
}

/** Formato compatto per gli assi: 12.400 → "12,4k", 1.200.000 → "1,2 Mln" */
export function formatChartCompact(value: unknown) {
  const n = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(n)) return String(value ?? "")
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return `${formatChartNumber(n / 1_000_000, { maximumFractionDigits: 1 })} Mln`
  if (abs >= 10_000) return `${formatChartNumber(n / 1_000, { maximumFractionDigits: 1 })}k`
  return formatChartNumber(n)
}

/* ───────────────────────── Contesto ───────────────────────── */

interface ChartContextValue {
  config: ChartConfig
  labels: ChartLabels
  hidden: ReadonlySet<string>
  isHidden: (key: string) => boolean
  toggleSeries: (key: string) => void
}

const ChartContext = React.createContext<ChartContextValue | null>(null)

/** Accede alla configurazione e allo stato delle serie (nascoste dalla legenda) */
export function useChart() {
  const ctx = React.useContext(ChartContext)
  if (!ctx) throw new Error("useChart deve essere usato dentro <ChartContainer>")
  return ctx
}

/* ───────────────────────── Container ───────────────────────── */

export interface ChartContainerProps extends Omit<React.ComponentProps<"div">, "children"> {
  config: ChartConfig
  /** Un grafico Recharts (AreaChart, BarChart, LineChart, PieChart…) */
  children: React.ComponentProps<typeof ResponsiveContainer>["children"]
  /** Serie nascoste (controllato) */
  hiddenSeries?: string[]
  defaultHiddenSeries?: string[]
  onHiddenSeriesChange?: (hidden: string[]) => void
  labels?: Partial<ChartLabels>
}

const sanitize = (key: string) => key.replace(/[^a-zA-Z0-9_-]/g, "_")

export function ChartContainer({
  id,
  config,
  children,
  hiddenSeries,
  defaultHiddenSeries,
  onHiddenSeriesChange,
  labels,
  className,
  style,
  ...props
}: ChartContainerProps) {
  const uid = React.useId()
  const chartId = `chart-${sanitize(id ?? uid)}`
  const l = React.useMemo(() => ({ ...chartLabelsIt, ...labels }), [labels])
  const [internal, setInternal] = React.useState<string[]>(defaultHiddenSeries ?? [])
  const hiddenList = hiddenSeries ?? internal
  const hidden = React.useMemo(() => new Set(hiddenList), [hiddenList])
  const [announcement, setAnnouncement] = React.useState("")

  const toggleSeries = React.useCallback(
    (key: string) => {
      const next = hidden.has(key) ? hiddenList.filter((k) => k !== key) : [...hiddenList, key]
      if (hiddenSeries === undefined) setInternal(next)
      onHiddenSeriesChange?.(next)
      const label = config[key]?.label
      setAnnouncement(l.seriesToggled(typeof label === "string" ? label : key, hidden.has(key)))
    },
    [hidden, hiddenList, hiddenSeries, onHiddenSeriesChange, config, l]
  )

  const ctx = React.useMemo<ChartContextValue>(
    () => ({ config, labels: l, hidden, isHidden: (k) => hidden.has(k), toggleSeries }),
    [config, l, hidden, toggleSeries]
  )

  // Variabili --color-<chiave>: inline per i colori semplici, <style> per i temi chiaro/scuro
  const vars: Record<string, string> = {}
  const themed: [string, { light: string; dark: string }][] = []
  for (const [key, item] of Object.entries(config)) {
    if (item.theme) themed.push([key, item.theme])
    else if (item.color) vars[`--color-${sanitize(key)}`] = item.color
  }
  const themeCss = themed.length
    ? `[data-chart="${chartId}"]{${themed.map(([k, t]) => `--color-${sanitize(k)}:${t.light};`).join("")}}` +
      `.dark [data-chart="${chartId}"]{${themed.map(([k, t]) => `--color-${sanitize(k)}:${t.dark};`).join("")}}`
    : ""

  return (
    <ChartContext.Provider value={ctx}>
      <div
        data-slot="chart"
        data-chart={chartId}
        role="figure"
        className={cn(
          "relative flex aspect-video w-full justify-center text-xs [font-variant-numeric:tabular-nums]",
          // Assi, griglia e cursori nei toni neutri di Prompto
          "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-axis-tick_text]:font-medium",
          "[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border [&_.recharts-cartesian-grid_line]:[stroke-dasharray:3_4]",
          "[&_.recharts-curve.recharts-tooltip-cursor]:stroke-brand/40 [&_.recharts-curve.recharts-tooltip-cursor]:[stroke-dasharray:4_4]",
          "[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-brand/[0.06]",
          "[&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted",
          "[&_.recharts-reference-line_[stroke='#ccc']]:stroke-border [&_.recharts-dot[stroke='#fff']]:stroke-background",
          "[&_.recharts-sector]:outline-none [&_.recharts-sector[stroke='#fff']]:stroke-card [&_.recharts-layer]:outline-none [&_.recharts-surface]:outline-none",
          // Transizioni morbide quando una serie viene nascosta
          "[&_.recharts-area-area]:transition-opacity [&_.recharts-bar-rectangle]:transition-[opacity] motion-reduce:[&_*]:!transition-none",
          className
        )}
        style={{ ...vars, ...style } as React.CSSProperties}
        {...props}
      >
        {themeCss && (
          <style href={`prompto-chart-${chartId}`} precedence="prompto">
            {themeCss}
          </style>
        )}
        <ResponsiveContainer width="100%" height="100%" minWidth={0} initialDimension={{ width: 320, height: 180 }}>
          {children}
        </ResponsiveContainer>
        <span className="sr-only" aria-live="polite">
          {announcement}
        </span>
      </div>
    </ChartContext.Provider>
  )
}

/* ───────────────────────── Tooltip ───────────────────────── */

/** Il Tooltip di Recharts, con cursore e animazioni già impostati per Prompto */
export function ChartTooltip(props: React.ComponentProps<typeof Tooltip>) {
  return <Tooltip isAnimationActive={false} wrapperStyle={{ outline: "none", zIndex: 20 }} {...props} />
}

type TooltipEntry = {
  dataKey?: unknown
  name?: unknown
  value?: unknown
  color?: string
  fill?: string
  payload?: Record<string, unknown>
  type?: string
}

export interface ChartTooltipContentProps extends Omit<React.ComponentProps<"div">, "content"> {
  /** Iniettati da Recharts */
  active?: boolean
  payload?: ReadonlyArray<TooltipEntry>
  label?: unknown
  /** Forma dell'indicatore di colore */
  indicator?: "dot" | "line" | "dashed"
  hideLabel?: boolean
  hideIndicator?: boolean
  /** Mostra la somma delle serie visibili in fondo */
  showTotal?: boolean
  /** Chiave del config da usare come nome (utile per i grafici a torta) */
  nameKey?: string
  /** Chiave del config da usare come etichetta */
  labelKey?: string
  labelFormatter?: (label: unknown, payload: ReadonlyArray<TooltipEntry>) => React.ReactNode
  /** Formattatore dei valori; predefinito: numeri it-IT */
  valueFormatter?: (value: unknown, key: string) => React.ReactNode
}

function configFor(config: ChartConfig, entry: TooltipEntry, key: string) {
  const inner = entry.payload
  let configKey = key
  if (key in config) configKey = key
  else if (inner && typeof inner[key] === "string" && (inner[key] as string) in config) configKey = inner[key] as string
  return config[configKey] ?? config[String(entry.dataKey ?? "")] ?? config[String(entry.name ?? "")]
}

export function ChartTooltipContent({
  active,
  payload,
  label,
  indicator = "dot",
  hideLabel = false,
  hideIndicator = false,
  showTotal = false,
  nameKey,
  labelKey,
  labelFormatter,
  valueFormatter,
  className,
  ...props
}: ChartTooltipContentProps) {
  const { config, labels } = useChart()
  if (!active || !payload?.length) return null

  const items = payload.filter((p) => p.type !== "none" && p.value !== undefined && p.value !== null)
  const fmt = valueFormatter ?? ((v: unknown) => formatChartNumber(v))

  let title: React.ReactNode = null
  if (!hideLabel) {
    const first = items[0]
    const key = labelKey ?? String(first?.dataKey ?? first?.name ?? "value")
    const cfg = first ? configFor(config, first, key) : undefined
    const raw = labelKey ? (cfg?.label ?? label) : typeof label === "string" && label in config ? config[label].label : label
    title = labelFormatter ? labelFormatter(label, items) : (raw as React.ReactNode)
  }

  const total = items.reduce((sum, p) => sum + (typeof p.value === "number" ? p.value : 0), 0)

  return (
    <div
      data-slot="chart-tooltip"
      className={cn(
        "grid min-w-36 gap-1.5 rounded-xl bg-popover/95 px-3 py-2.5 text-xs text-popover-foreground backdrop-blur-md",
        "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_12px_32px_-12px_rgb(0_0_0/0.22)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_12px_32px_-12px_rgb(0_0_0/0.6)]",
        "motion-safe:animate-[prompto-chart-in_140ms_cubic-bezier(0.2,0.8,0.2,1)]",
        className
      )}
      {...props}
    >
      <style href="prompto-chart" precedence="prompto">
        {`@keyframes prompto-chart-in{from{opacity:0;transform:translateY(3px) scale(.98)}to{opacity:1;transform:none}}`}
      </style>
      {title !== null && title !== undefined && title !== "" && (
        <div className="font-display text-[12.5px] font-semibold tracking-[-0.01em] text-foreground">{title}</div>
      )}
      <div className="grid gap-1">
        {items.map((item, i) => {
          const key = String(nameKey ? (item.payload?.[nameKey] ?? nameKey) : (item.dataKey ?? item.name ?? "value"))
          const cfg = configFor(config, item, key)
          const color = (item.payload?.fill as string | undefined) ?? item.color ?? item.fill ?? `var(--color-${sanitize(key)})`
          const Icon = cfg?.icon
          return (
            <div key={`${key}-${i}`} className="flex items-center gap-2">
              {Icon ? (
                <Icon className="size-3.5 text-muted-foreground" />
              ) : (
                !hideIndicator && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "shrink-0",
                      indicator === "dot" && "size-2 rounded-full shadow-[0_0_0_2px_color-mix(in_oklch,currentColor_22%,transparent)]",
                      indicator === "line" && "h-3 w-1 rounded-full",
                      indicator === "dashed" && "h-0 w-3 border-t-2 border-dashed bg-transparent"
                    )}
                    style={{ backgroundColor: indicator === "dashed" ? undefined : color, borderColor: color, color }}
                  />
                )
              )}
              <span className="flex-1 truncate text-muted-foreground">{(cfg?.label as React.ReactNode) ?? String(item.name ?? key)}</span>
              <span className="ml-3 font-mono text-[12px] font-medium text-foreground tabular-nums">{fmt(item.value, key)}</span>
            </div>
          )
        })}
      </div>
      {showTotal && items.length > 1 && (
        <div className="mt-0.5 flex items-center justify-between gap-3 border-t border-border/70 pt-1.5">
          <span className="font-medium text-muted-foreground">{labels.total}</span>
          <span className="font-mono text-[12px] font-semibold text-foreground tabular-nums">{fmt(total, "total")}</span>
        </div>
      )}
    </div>
  )
}

/* ───────────────────────── Legenda ───────────────────────── */

/** La Legend di Recharts; usala con content={<ChartLegendContent />} */
export function ChartLegend(props: React.ComponentProps<typeof Legend>) {
  return <Legend verticalAlign="bottom" {...props} />
}

type LegendEntry = { value?: unknown; dataKey?: unknown; color?: string; type?: string; payload?: unknown }

export interface ChartLegendContentProps extends React.ComponentProps<"div"> {
  payload?: ReadonlyArray<LegendEntry>
  verticalAlign?: "top" | "middle" | "bottom"
  nameKey?: string
  hideIcon?: boolean
  /** Le voci diventano pulsanti che nascondono/mostrano la serie (usa `hide={isHidden(key)}` sulla serie) */
  interactive?: boolean
}

export function ChartLegendContent({
  payload,
  verticalAlign = "bottom",
  nameKey,
  hideIcon = false,
  interactive = false,
  className,
  ...props
}: ChartLegendContentProps) {
  const { config, labels, isHidden, toggleSeries } = useChart()
  if (!payload?.length) return null

  return (
    <div
      data-slot="chart-legend"
      role={interactive ? "group" : undefined}
      aria-label={interactive ? labels.legend : undefined}
      className={cn("flex flex-wrap items-center justify-center gap-1", verticalAlign === "top" ? "pb-3" : "pt-3", className)}
      {...props}
    >
      {payload
        .filter((p) => p.type !== "none")
        .map((item, i) => {
          const inner = (item.payload ?? {}) as Record<string, unknown>
          const key = String(nameKey ? (inner[nameKey] ?? nameKey) : (item.dataKey ?? item.value ?? i))
          const cfg = config[key]
          const off = isHidden(key)
          const Icon = cfg?.icon
          const content = (
            <>
              {Icon && !hideIcon ? (
                <Icon className="size-3.5" />
              ) : (
                !hideIcon && (
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-[3px] transition-[transform,opacity] duration-200 ease-out"
                    style={{ backgroundColor: item.color ?? `var(--color-${sanitize(key)})` }}
                  />
                )
              )}
              <span>{(cfg?.label as React.ReactNode) ?? String(item.value ?? key)}</span>
            </>
          )
          const base = "inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium"
          return interactive ? (
            <button
              key={key}
              type="button"
              aria-pressed={!off}
              onClick={() => toggleSeries(key)}
              className={cn(
                base,
                "cursor-pointer text-foreground outline-none transition-[background-color,color,opacity,transform] duration-150 ease-out hover:bg-accent motion-safe:active:scale-[0.97]",
                "focus-visible:ring-4 focus-visible:ring-brand/25",
                off && "text-muted-foreground line-through decoration-muted-foreground/50 opacity-60 [&>span:first-child]:scale-75 [&>span:first-child]:opacity-40"
              )}
            >
              {content}
            </button>
          ) : (
            <span key={key} className={cn(base, "px-2 text-muted-foreground [&>span:last-child]:text-foreground/85")}>
              {content}
            </span>
          )
        })}
    </div>
  )
}

/* ───────────────────────── Intestazione ───────────────────────── */

export interface ChartHeaderProps extends Omit<React.ComponentProps<"div">, "title"> {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Valore principale in grande (es. totale del periodo) */
  value?: React.ReactNode
  /** Variazione percentuale: positiva in verde, negativa in rosso */
  delta?: number
  action?: React.ReactNode
}

/** Intestazione opzionale: titolo, valore in Montserrat e variazione */
export function ChartHeader({ title, description, value, delta, action, className, children, ...props }: ChartHeaderProps) {
  return (
    <div data-slot="chart-header" className={cn("flex items-start justify-between gap-4", className)} {...props}>
      <div className="grid min-w-0 gap-1">
        {title && <div className="text-[13px] font-medium text-muted-foreground">{title}</div>}
        {value !== undefined && (
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-display text-2xl font-semibold tracking-[-0.03em] tabular-nums">{value}</span>
            {delta !== undefined && (
              <span
                className={cn(
                  "inline-flex h-5 items-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums ring-1 ring-inset",
                  delta >= 0 ? "bg-success/10 text-success ring-success/20" : "bg-destructive/10 text-destructive ring-destructive/20"
                )}
              >
                {delta >= 0 ? "+" : "−"}
                {formatChartNumber(Math.abs(delta), { maximumFractionDigits: 1 })}%
              </span>
            )}
          </div>
        )}
        {description && <div className="text-xs text-muted-foreground">{description}</div>}
        {children}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
