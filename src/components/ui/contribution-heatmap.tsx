import * as React from "react"
import { cn } from "@/lib/utils"

export interface ContributionDay {
  /** Data in formato ISO "AAAA-MM-GG". */
  date: string
  count: number
}

export interface ContributionHeatmapProps extends Omit<React.ComponentProps<"div">, "children"> {
  data: ContributionDay[]
  /** Ultimo giorno visualizzato (default: oggi). */
  endDate?: Date | string
  /** Numero di settimane (default 53, circa un anno). */
  weeks?: number
  /** Livello 0–4 per un conteggio. Di default è proporzionale al massimo. */
  getLevel?: (count: number, max: number) => 0 | 1 | 2 | 3 | 4
  /** Testo del conteggio (default "n contributi"). */
  formatCount?: (count: number) => string
  /** Mostra il totale sopra la griglia. */
  showTotal?: boolean
  showLegend?: boolean
  onDayClick?: (day: ContributionDay) => void
}

const MONTHS = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"]
const DAYS = ["lun", "", "mer", "", "ven", "", ""]

const levelClass = [
  "bg-muted/80 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.035)] dark:bg-input/35 dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.03)]",
  "bg-brand/20 shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_14%,transparent)] dark:bg-brand/25",
  "bg-brand/45 shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_20%,transparent)] dark:bg-brand/50",
  "bg-brand/75 shadow-[inset_0_1px_0_rgb(255_255_255/0.18)] dark:bg-brand/75",
  "bg-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_0_8px_-1px_color-mix(in_oklch,var(--brand)_55%,transparent)]",
] as const

const keyframes = `@keyframes prompto-heatmap-in{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}@keyframes prompto-heatmap-tip{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}`

const dateFmt = new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
const numFmt = new Intl.NumberFormat("it-IT")

function toKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}
function parseDate(v: Date | string) {
  if (v instanceof Date) return new Date(v.getFullYear(), v.getMonth(), v.getDate())
  const [y, m, d] = v.split("-").map(Number)
  return new Date(y, m - 1, d)
}
function addDays(d: Date, n: number) {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

const defaultLevel = (count: number, max: number) => {
  if (count <= 0 || max <= 0) return 0
  return Math.min(4, Math.max(1, Math.ceil((count / max) * 4))) as 1 | 2 | 3 | 4
}
const defaultFormat = (n: number) => (n === 0 ? "Nessun contributo" : n === 1 ? "1 contributo" : `${numFmt.format(n)} contributi`)

const CELL = 10
const GAP = 3

export function ContributionHeatmap({
  data,
  endDate,
  weeks = 53,
  getLevel = defaultLevel,
  formatCount = defaultFormat,
  showTotal = true,
  showLegend = true,
  onDayClick,
  className,
  ...props
}: ContributionHeatmapProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const gridRef = React.useRef<HTMLDivElement>(null)
  const [active, setActive] = React.useState<string | null>(null)
  const [tip, setTip] = React.useState<{ key: string; x: number; y: number } | null>(null)

  const { days, columns, max, total, monthLabels, lastKey } = React.useMemo(() => {
    const end = parseDate(endDate ?? new Date())
    const endDow = (end.getDay() + 6) % 7 // lunedì = 0
    const start = addDays(end, -((weeks - 1) * 7 + endDow))
    const counts = new Map(data.map((d) => [d.date, d.count]))
    const days: { key: string; date: Date; count: number; future: boolean }[] = []
    let max = 0
    let total = 0
    for (let i = 0; i < weeks * 7; i++) {
      const date = addDays(start, i)
      const key = toKey(date)
      const future = date > end
      const count = future ? 0 : (counts.get(key) ?? 0)
      if (!future) {
        max = Math.max(max, count)
        total += count
      }
      days.push({ key, date, count, future })
    }
    const monthLabels: { col: number; label: string }[] = []
    let prevMonth = -1
    for (let w = 0; w < weeks; w++) {
      const first = days[w * 7].date
      const m = first.getMonth()
      if (m !== prevMonth) {
        // Evita etichette sovrapposte nella prima colonna parziale
        if (!(w === 0 && addDays(first, 13).getMonth() !== m)) monthLabels.push({ col: w, label: MONTHS[m] })
        prevMonth = m
      }
    }
    return { days, columns: weeks, max, total, monthLabels, lastKey: toKey(end) }
  }, [data, endDate, weeks])

  const tabKey = active ?? lastKey
  const byKey = React.useMemo(() => new Map(days.map((d, i) => [d.key, i])), [days])

  const showTip = (key: string, el: HTMLElement) => {
    const wrap = wrapRef.current
    if (!wrap) return
    const a = wrap.getBoundingClientRect()
    const b = el.getBoundingClientRect()
    setTip({ key, x: b.left - a.left + b.width / 2, y: b.top - a.top })
  }

  const move = (from: string, delta: number) => {
    const i = byKey.get(from)
    if (i == null) return
    const target = days[i + delta]
    if (!target || target.future) return
    setActive(target.key)
    const el = gridRef.current?.querySelector<HTMLElement>(`[data-day="${target.key}"]`)
    if (el) {
      el.focus()
      showTip(target.key, el)
    }
  }

  const tipDay = tip ? days[byKey.get(tip.key) ?? -1] : null

  return (
    <div ref={wrapRef} data-slot="contribution-heatmap" className={cn("relative w-full min-w-0", className)} {...props}>
      <style href="prompto-contribution-heatmap" precedence="prompto">
        {keyframes}
      </style>
      {showTotal && (
        <p className="mb-4 flex items-baseline gap-1.5 text-sm text-muted-foreground">
          <span className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">{numFmt.format(total)}</span>
          {total === 1 ? "contributo" : "contributi"} nell'ultimo anno
        </p>
      )}

      <div className="w-full min-w-0 overflow-x-auto pb-1" onScroll={() => setTip(null)}>
        <div className="inline-grid grid-cols-[auto_1fr] gap-x-2">
          <span />
          <div className="relative h-5 text-[11px] text-muted-foreground" style={{ width: columns * (CELL + GAP) - GAP }} aria-hidden>
            {monthLabels.map((m) => (
              <span key={`${m.col}-${m.label}`} className="absolute top-0" style={{ left: m.col * (CELL + GAP) }}>
                {m.label}
              </span>
            ))}
          </div>

          <div className="grid text-[11px] leading-none text-muted-foreground" style={{ gridTemplateRows: `repeat(7, ${CELL}px)`, rowGap: GAP }} aria-hidden>
            {DAYS.map((d, i) => (
              <span key={i} className="flex items-center">
                {d}
              </span>
            ))}
          </div>

          <div
            ref={gridRef}
            role="group"
            aria-label="Attività giornaliera dell'ultimo anno. Usa le frecce per spostarti tra i giorni."
            className="grid grid-flow-col"
            style={{ gridTemplateRows: `repeat(7, ${CELL}px)`, gridAutoColumns: `${CELL}px`, gap: GAP }}
            onMouseLeave={() => setTip(null)}
          >
            {days.map((d, i) => {
              if (d.future) return <span key={d.key} aria-hidden />
              const level = getLevel(d.count, max)
              const label = `${formatCount(d.count)}, ${dateFmt.format(d.date)}`
              return (
                <button
                  key={d.key}
                  type="button"
                  data-day={d.key}
                  data-level={level}
                  tabIndex={d.key === tabKey ? 0 : -1}
                  aria-label={label}
                  onClick={() => onDayClick?.({ date: d.key, count: d.count })}
                  onMouseEnter={(e) => showTip(d.key, e.currentTarget)}
                  onFocus={(e) => {
                    setActive(d.key)
                    showTip(d.key, e.currentTarget)
                  }}
                  onBlur={() => setTip(null)}
                  style={{ animationDelay: `${Math.floor(i / 7) * 9}ms` }}
                  onKeyDown={(e) => {
                    const map: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }
                    if (e.key in map) {
                      e.preventDefault()
                      move(d.key, map[e.key])
                    } else if (e.key === "Home" || e.key === "End") {
                      e.preventDefault()
                      const target = e.key === "Home" ? days[0].key : lastKey
                      const i = byKey.get(d.key) ?? 0
                      move(d.key, (byKey.get(target) ?? i) - i)
                    }
                  }}
                  className={cn(
                    "cursor-pointer rounded-[3px] outline-none transition-[transform,box-shadow] duration-150 ease-out motion-reduce:transition-none",
                    "motion-safe:animate-[prompto-heatmap-in_320ms_cubic-bezier(0.2,0.8,0.2,1)_both]",
                    "hover:ring-2 hover:ring-brand/35 motion-safe:hover:scale-125",
                    "focus-visible:z-10 focus-visible:ring-4 focus-visible:ring-brand/35 motion-safe:focus-visible:scale-125",
                    levelClass[level]
                  )}
                />
              )
            })}
          </div>
        </div>
      </div>

      {showLegend && (
        <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] text-muted-foreground" aria-hidden>
          <span className="mr-1">Meno</span>
          {levelClass.map((c, i) => (
            <span key={i} className={cn("size-2.5 rounded-[3px]", c, i === 4 && "shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]")} />
          ))}
          <span className="ml-1">Più</span>
        </div>
      )}

      {tip && tipDay && (
        <div
          role="presentation"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full pb-2 motion-safe:animate-[prompto-heatmap-tip_140ms_ease-out]"
          style={{ left: tip.x, top: tip.y }}
        >
          <div className="relative rounded-lg bg-primary px-2.5 py-1.5 text-center text-xs whitespace-nowrap after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-4 after:border-transparent after:border-t-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(0_0_0/0.18),0_6px_16px_-6px_rgb(0_0_0/0.3)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_6px_16px_-6px_rgb(0_0_0/0.5)]">
            <span className="font-semibold tabular-nums">{formatCount(tipDay.count)}</span>
            <span className="block text-[11px] opacity-70 first-letter:uppercase">{dateFmt.format(tipDay.date)}</span>
          </div>
        </div>
      )}
    </div>
  )
}
