import * as React from "react"
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

/* ───────────────────────── Utilità sulle date ───────────────────────── */

export type DateRange = { from?: Date; to?: Date }

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1)
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export function addMonths(d: Date, n: number) {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1)
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last))
}
export const isSameDay = (a?: Date | null, b?: Date | null) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
export const isSameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
export const compareDay = (a: Date, b: Date) => startOfDay(a).getTime() - startOfDay(b).getTime()
const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth()
/** Indice del giorno della settimana con lunedì = 0 … domenica = 6 */
export const weekdayIndex = (d: Date) => (d.getDay() + 6) % 7
const pad = (n: number) => String(n).padStart(2, "0")
export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const LOCALE = "it-IT"
const monthFmt = new Intl.DateTimeFormat(LOCALE, { month: "long" })
const weekdayLongFmt = new Intl.DateTimeFormat(LOCALE, { weekday: "long" })
const weekdayShortFmt = new Intl.DateTimeFormat(LOCALE, { weekday: "short" })
const fullFmt = new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long", year: "numeric" })

/** Nomi dei mesi in italiano, con l'iniziale maiuscola */
export const MONTHS_IT = Array.from({ length: 12 }, (_, i) => capitalize(monthFmt.format(new Date(2026, i, 1))))
// 5 gennaio 2026 è un lunedì
const WEEKDAYS = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(2026, 0, 5 + i)
  return { short: capitalize(weekdayShortFmt.format(d).replace(".", "")), long: capitalize(weekdayLongFmt.format(d)) }
})

/* ───────────────────────── Festività italiane ───────────────────────── */

/** Domenica di Pasqua (calendario gregoriano, algoritmo di Meeus/Jones/Butcher) */
export function getEaster(year: number) {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(year, month - 1, day)
}

const holidayCache = new Map<number, Map<string, string>>()

/** Festività nazionali italiane dell'anno, indicizzate per "aaaa-mm-gg" */
export function getItalianHolidays(year: number) {
  const cached = holidayCache.get(year)
  if (cached) return cached
  const easter = getEaster(year)
  const list: [Date, string][] = [
    [new Date(year, 0, 1), "Capodanno"],
    [new Date(year, 0, 6), "Epifania"],
    [easter, "Pasqua"],
    [addDays(easter, 1), "Lunedì dell'Angelo (Pasquetta)"],
    [new Date(year, 3, 25), "Festa della Liberazione"],
    [new Date(year, 4, 1), "Festa dei Lavoratori"],
    [new Date(year, 5, 2), "Festa della Repubblica"],
    [new Date(year, 7, 15), "Ferragosto"],
    [new Date(year, 10, 1), "Ognissanti"],
    [new Date(year, 11, 8), "Immacolata Concezione"],
    [new Date(year, 11, 25), "Natale"],
    [new Date(year, 11, 26), "Santo Stefano"],
  ]
  const map = new Map(list.map(([d, name]) => [dateKey(d), name]))
  holidayCache.set(year, map)
  return map
}

export const getItalianHoliday = (d: Date) => getItalianHolidays(d.getFullYear()).get(dateKey(d))

/* ───────────────────────── Tipi ───────────────────────── */

interface CalendarBaseProps extends Omit<React.ComponentProps<"div">, "onSelect" | "defaultValue"> {
  /** Mese visualizzato (controllato) */
  month?: Date
  defaultMonth?: Date
  onMonthChange?: (month: Date) => void
  /** Numero di mesi affiancati (default 1) */
  numberOfMonths?: number
  /** Prima data selezionabile */
  minDate?: Date
  /** Ultima data selezionabile */
  maxDate?: Date
  /** Date da disabilitare: elenco o funzione */
  disabled?: Date[] | ((date: Date) => boolean)
  /** "label" mostra il titolo del mese, "dropdown" i selettori mese/anno */
  captionLayout?: "label" | "dropdown"
  /** Primo e ultimo anno del selettore (default: da minDate/maxDate o ±100/+10 anni) */
  fromYear?: number
  toYear?: number
  /** Mostra i giorni dei mesi adiacenti (default true) */
  showOutsideDays?: boolean
  /** Evidenzia le festività (default: festività nazionali italiane). false per disattivare */
  holidays?: boolean | ((date: Date) => string | undefined)
  /** Data considerata "oggi" (utile nei test) */
  today?: Date
  /** Porta il focus sul giorno attivo al montaggio (es. dentro un popover) */
  autoFocus?: boolean
  /** Contenuto sotto la griglia (es. azioni rapide) */
  footer?: React.ReactNode
}

export interface CalendarSingleProps extends CalendarBaseProps {
  mode?: "single"
  selected?: Date
  defaultSelected?: Date
  onSelect?: (date: Date | undefined) => void
  /** Impedisce di deselezionare cliccando di nuovo la data scelta */
  required?: boolean
}
export interface CalendarRangeProps extends CalendarBaseProps {
  mode: "range"
  selected?: DateRange
  defaultSelected?: DateRange
  onSelect?: (range: DateRange | undefined) => void
  required?: boolean
}
export interface CalendarMultipleProps extends CalendarBaseProps {
  mode: "multiple"
  selected?: Date[]
  defaultSelected?: Date[]
  onSelect?: (dates: Date[]) => void
  /** Numero massimo di date selezionabili */
  maxSelected?: number
  required?: boolean
}
export type CalendarProps = CalendarSingleProps | CalendarRangeProps | CalendarMultipleProps

type Selection = Date | DateRange | Date[] | undefined

/* ───────────────────────── Calendar ───────────────────────── */

export function Calendar(props: CalendarProps) {
  const {
    mode = "single",
    selected: selectedProp,
    defaultSelected,
    onSelect,
    required = false,
    month: monthProp,
    defaultMonth,
    onMonthChange,
    numberOfMonths = 1,
    minDate,
    maxDate,
    disabled,
    captionLayout = "label",
    fromYear,
    toYear,
    showOutsideDays = true,
    holidays = true,
    today: todayProp,
    autoFocus = false,
    footer,
    className,
    ...rest
  } = props as CalendarBaseProps & {
    mode?: "single" | "range" | "multiple"
    selected?: Selection
    defaultSelected?: Selection
    onSelect?: (value: never) => void
    required?: boolean
  }
  const maxSelected = mode === "multiple" ? (props as CalendarMultipleProps).maxSelected : undefined
  // Rimuove le prop specifiche della modalità multipla prima di passarle al div
  delete (rest as Record<string, unknown>).maxSelected

  const today = React.useMemo(() => startOfDay(todayProp ?? new Date()), [todayProp])
  const isControlled = "selected" in props
  const [internal, setInternal] = React.useState<Selection>(defaultSelected)
  const selected = isControlled ? selectedProp : internal

  const commit = (next: Selection) => {
    if (!isControlled) setInternal(next)
    ;(onSelect as ((v: Selection) => void) | undefined)?.(next)
  }

  /* ── mese visualizzato ── */
  const initialMonth = () => {
    const anchor =
      defaultMonth ??
      (selected instanceof Date ? selected : Array.isArray(selected) ? selected[0] : (selected as DateRange | undefined)?.from) ??
      today
    return startOfMonth(anchor)
  }
  const [internalMonth, setInternalMonth] = React.useState<Date>(initialMonth)
  const month = startOfMonth(monthProp ?? internalMonth)
  const [direction, setDirection] = React.useState<1 | -1>(1)

  const setMonth = (next: Date) => {
    const m = startOfMonth(next)
    if (monthIndex(m) === monthIndex(month)) return
    setDirection(monthIndex(m) > monthIndex(month) ? 1 : -1)
    if (monthProp === undefined) setInternalMonth(m)
    onMonthChange?.(m)
  }

  const months = Array.from({ length: Math.max(1, numberOfMonths) }, (_, i) => addMonths(month, i))
  const lastMonth = months[months.length - 1]

  const minMonth = minDate ? startOfMonth(minDate) : undefined
  const maxMonth = maxDate ? startOfMonth(maxDate) : undefined
  const canPrev = !minMonth || monthIndex(month) > monthIndex(minMonth)
  const canNext = !maxMonth || monthIndex(lastMonth) < monthIndex(maxMonth)

  /* ── regole sui giorni ── */
  const isDisabled = (d: Date) => {
    if (minDate && compareDay(d, minDate) < 0) return true
    if (maxDate && compareDay(d, maxDate) > 0) return true
    if (Array.isArray(disabled)) return disabled.some((x) => isSameDay(x, d))
    return disabled?.(d) ?? false
  }
  const holidayOf = (d: Date) => {
    if (holidays === false) return undefined
    if (typeof holidays === "function") return holidays(d)
    return getItalianHoliday(d)
  }

  const range = mode === "range" ? ((selected as DateRange | undefined) ?? {}) : {}
  const list = mode === "multiple" ? ((selected as Date[] | undefined) ?? []) : []
  const isSelected = (d: Date) => {
    if (mode === "single") return isSameDay(selected as Date | undefined, d)
    if (mode === "multiple") return list.some((x) => isSameDay(x, d))
    return isSameDay(range.from, d) || isSameDay(range.to, d)
  }

  /* ── anteprima dell'intervallo al passaggio del mouse ── */
  const [hovered, setHovered] = React.useState<Date | null>(null)
  const previewing = mode === "range" && !!range.from && !range.to && !!hovered && !isSameDay(hovered, range.from)
  const previewFrom = previewing ? (compareDay(hovered!, range.from!) < 0 ? hovered! : range.from!) : undefined
  const previewTo = previewing ? (compareDay(hovered!, range.from!) < 0 ? range.from! : hovered!) : undefined

  /* ── selezione ── */
  const handleSelect = (d: Date) => {
    if (isDisabled(d)) return
    if (mode === "single") {
      commit(isSameDay(selected as Date | undefined, d) && !required ? undefined : d)
    } else if (mode === "multiple") {
      const exists = list.some((x) => isSameDay(x, d))
      if (exists) {
        if (required && list.length === 1) return
        commit(list.filter((x) => !isSameDay(x, d)))
      } else {
        if (maxSelected !== undefined && list.length >= maxSelected) return
        commit([...list, d].sort(compareDay))
      }
    } else {
      const { from, to } = range
      if (!from || to) commit({ from: d, to: undefined })
      else if (compareDay(d, from) < 0) commit({ from: d, to: from })
      else commit({ from, to: d })
      setHovered(null)
    }
    // Se il giorno appartiene a un mese non visibile (giorno "esterno"), ci si sposta lì
    if (monthIndex(d) < monthIndex(month)) setMonth(d)
    else if (monthIndex(d) > monthIndex(lastMonth)) setMonth(addMonths(startOfMonth(d), -(months.length - 1)))
  }

  /* ── focus e tastiera (roving tabindex) ── */
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [focused, setFocused] = React.useState<Date | null>(null)
  const focusRequest = React.useRef(false)
  const inView = (d: Date) => monthIndex(d) >= monthIndex(month) && monthIndex(d) <= monthIndex(lastMonth)

  const firstSelected =
    selected instanceof Date ? selected : Array.isArray(selected) ? selected[0] : (selected as DateRange | undefined)?.from
  const tabbable =
    (focused && inView(focused) && focused) ||
    (firstSelected && inView(firstSelected) && firstSelected) ||
    (inView(today) && today) ||
    month

  const moveFocus = (d: Date) => {
    let next = d
    if (minDate && compareDay(next, minDate) < 0) next = startOfDay(minDate)
    if (maxDate && compareDay(next, maxDate) > 0) next = startOfDay(maxDate)
    focusRequest.current = true
    setFocused(next)
    if (mode === "range" && range.from && !range.to) setHovered(next)
    if (monthIndex(next) < monthIndex(month)) setMonth(next)
    else if (monthIndex(next) > monthIndex(lastMonth)) setMonth(addMonths(startOfMonth(next), -(months.length - 1)))
  }

  React.useEffect(() => {
    if (!focusRequest.current) return
    focusRequest.current = false
    rootRef.current?.querySelector<HTMLButtonElement>(`[data-day="${dateKey(tabbable)}"]:not([data-outside])`)?.focus()
  })

  React.useEffect(() => {
    if (!autoFocus) return
    rootRef.current?.querySelector<HTMLButtonElement>('[data-day][tabindex="0"]')?.focus({ preventScroll: true })
  }, [])

  const onDayKeyDown = (e: React.KeyboardEvent, d: Date) => {
    const map: Record<string, () => Date> = {
      ArrowLeft: () => addDays(d, -1),
      ArrowRight: () => addDays(d, 1),
      ArrowUp: () => addDays(d, -7),
      ArrowDown: () => addDays(d, 7),
      Home: () => addDays(d, -weekdayIndex(d)),
      End: () => addDays(d, 6 - weekdayIndex(d)),
      PageUp: () => addMonths(d, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(d, e.shiftKey ? 12 : 1),
    }
    const fn = map[e.key]
    if (!fn) return
    e.preventDefault()
    moveFocus(fn())
  }

  /* ── selettori mese/anno ── */
  const yearFrom = fromYear ?? minDate?.getFullYear() ?? today.getFullYear() - 100
  const yearTo = toYear ?? maxDate?.getFullYear() ?? today.getFullYear() + 10
  const years = Array.from({ length: Math.max(0, yearTo - yearFrom + 1) }, (_, i) => yearFrom + i)

  const navButton = cn(
    buttonVariants({ variant: "ghost", size: "icon-sm" }),
    "size-8 rounded-[9px] text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] hover:text-foreground disabled:opacity-30 disabled:shadow-none dark:shadow-[inset_0_0_0_1px_var(--input)]"
  )

  return (
    <div
      data-slot="calendar"
      ref={rootRef}
      className={cn("relative w-fit rounded-xl p-3 text-sm select-none", className)}
      onMouseLeave={() => setHovered(null)}
      {...rest}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:gap-6">
        {months.map((m, mi) => {
          const captionId = `cal-${dateKey(m)}-${mi}`
          const first = mi === 0
          const last = mi === months.length - 1
          const gridStart = addDays(m, -weekdayIndex(m))
          const weeks = Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, i) => addDays(gridStart, w * 7 + i)))
          return (
            <div key={mi} className="flex flex-col gap-3">
              {/* intestazione */}
              <div className="flex h-8 items-center justify-between gap-1">
                <button
                  type="button"
                  aria-label="Mese precedente"
                  disabled={!canPrev}
                  onClick={() => setMonth(addMonths(month, -1))}
                  className={cn(navButton, !first && "invisible sm:invisible")}
                  tabIndex={first ? 0 : -1}
                  aria-hidden={!first || undefined}
                >
                  <ChevronLeftIcon />
                </button>

                {captionLayout === "dropdown" && first ? (
                  <div className="flex items-center gap-0.5">
                    <CaptionSelect
                      aria-label="Mese"
                      value={m.getMonth()}
                      onChange={(v) => setMonth(new Date(m.getFullYear(), v, 1))}
                      options={MONTHS_IT.map((label, i) => ({
                        value: i,
                        label,
                        disabled:
                          (!!minMonth && monthIndex(new Date(m.getFullYear(), i, 1)) < monthIndex(minMonth)) ||
                          (!!maxMonth && monthIndex(new Date(m.getFullYear(), i, 1)) > monthIndex(maxMonth)),
                      }))}
                    />
                    <CaptionSelect
                      aria-label="Anno"
                      value={m.getFullYear()}
                      onChange={(v) => {
                        let next = new Date(v, m.getMonth(), 1)
                        if (minMonth && monthIndex(next) < monthIndex(minMonth)) next = minMonth
                        if (maxMonth && monthIndex(next) > monthIndex(maxMonth)) next = maxMonth
                        setMonth(next)
                      }}
                      options={years.map((y) => ({ value: y, label: String(y) }))}
                    />
                  </div>
                ) : (
                  <div id={captionId} aria-live="polite" className="font-display text-[15px] font-semibold tracking-[-0.02em] tabular-nums">
                    {MONTHS_IT[m.getMonth()]} <span className="text-muted-foreground">{m.getFullYear()}</span>
                  </div>
                )}
                {captionLayout === "dropdown" && first && (
                  <span id={captionId} className="sr-only" aria-live="polite">
                    {MONTHS_IT[m.getMonth()]} {m.getFullYear()}
                  </span>
                )}

                <button
                  type="button"
                  aria-label="Mese successivo"
                  disabled={!canNext}
                  onClick={() => setMonth(addMonths(month, 1))}
                  className={cn(navButton, !last && "invisible")}
                  tabIndex={last ? 0 : -1}
                  aria-hidden={!last || undefined}
                >
                  <ChevronRightIcon />
                </button>
              </div>

              {/* griglia */}
              <div role="grid" aria-labelledby={captionId} aria-multiselectable={mode !== "single" || undefined}>
                <div role="row" className="mb-1 grid grid-cols-7">
                  {WEEKDAYS.map((w, i) => (
                    <div
                      key={w.long}
                      role="columnheader"
                      aria-label={w.long}
                      className={cn(
                        "flex h-8 w-10 items-center justify-center text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase",
                        i >= 5 && "text-muted-foreground/70"
                      )}
                    >
                      {w.short}
                    </div>
                  ))}
                </div>
                <div
                  key={dateKey(m)}
                  className={cn(
                    "flex flex-col gap-y-1 transition-[opacity,translate] duration-300 ease-out starting:opacity-0",
                    direction === 1 ? "motion-safe:starting:translate-x-3" : "motion-safe:starting:-translate-x-3"
                  )}
                >
                  {weeks.map((week, wi) => (
                    <div key={wi} role="row" className="grid grid-cols-7">
                      {week.map((d, col) => {
                        const outside = !isSameMonth(d, m)
                        const key = dateKey(d)
                        if (outside && !showOutsideDays) return <div key={key} role="gridcell" className="size-10" />

                        const dis = isDisabled(d)
                        const sel = !outside && isSelected(d)
                        const isToday = isSameDay(d, today)
                        const holiday = holidayOf(d)
                        const firstOfMonth = d.getDate() === 1
                        const lastOfMonth = isSameDay(addDays(d, 1), startOfMonth(addMonths(d, 1)))

                        // fascia dell'intervallo
                        const from = range.from
                        const to = range.to
                        const hasRange = mode === "range" && !!from && !!to && !isSameDay(from, to)
                        const isStart = mode === "range" && isSameDay(from, d)
                        const isEnd = mode === "range" && isSameDay(to, d)
                        const inBand = !outside && hasRange && compareDay(d, from!) >= 0 && compareDay(d, to!) <= 0
                        const inPreview =
                          !outside && previewing && compareDay(d, previewFrom!) >= 0 && compareDay(d, previewTo!) <= 0
                        const bandStart = isSameDay(d, hasRange ? from : previewFrom) || col === 0 || firstOfMonth
                        const bandEnd = isSameDay(d, hasRange ? to : previewTo) || col === 6 || lastOfMonth
                        const middle = (inBand && !isStart && !isEnd) || (inPreview && !sel)
                        const previewEnd = previewing && isSameDay(d, hovered) && !outside

                        const label = [
                          capitalize(fullFmt.format(d)),
                          isToday ? "oggi" : null,
                          holiday ?? null,
                          isStart && mode === "range" ? "inizio intervallo" : null,
                          isEnd && mode === "range" ? "fine intervallo" : null,
                        ]
                          .filter(Boolean)
                          .join(", ")

                        return (
                          <div
                            key={key}
                            role="gridcell"
                            aria-selected={sel || inBand || undefined}
                            className={cn(
                              "group/day relative flex justify-center",
                              (inBand || inPreview) && "bg-brand/10 dark:bg-brand/20",
                              inPreview && !inBand && "bg-brand/[0.06] dark:bg-brand/10",
                              (inBand || inPreview) && bandStart && "rounded-l-lg",
                              (inBand || inPreview) && bandEnd && "rounded-r-lg"
                            )}
                          >
                            <button
                              type="button"
                              data-day={key}
                              data-outside={outside || undefined}
                              data-today={isToday || undefined}
                              data-selected={sel || undefined}
                              tabIndex={!outside && isSameDay(d, tabbable) ? 0 : -1}
                              aria-label={label}
                              aria-current={isToday ? "date" : undefined}
                              aria-disabled={dis || undefined}
                              aria-pressed={mode !== "single" ? sel : undefined}
                              onClick={() => handleSelect(d)}
                              onKeyDown={(e) => onDayKeyDown(e, d)}
                              onFocus={() => {
                                if (!outside) setFocused(d)
                              }}
                              onMouseEnter={() => mode === "range" && !dis && setHovered(d)}
                              className={cn(
                                "relative flex size-10 cursor-pointer flex-col items-center justify-center rounded-lg text-sm tabular-nums outline-none",
                                "transition-[background-color,color,box-shadow,transform] duration-150 ease-out motion-safe:active:scale-[0.94]",
                                "focus-visible:z-10 focus-visible:ring-4 focus-visible:ring-brand/25",
                                !sel && !middle && "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/70",
                                middle && "text-foreground hover:bg-brand/15 dark:hover:bg-brand/25",
                                outside && "text-muted-foreground/45",
                                isToday && !sel && "bg-brand/[0.07] font-semibold text-brand ring-1 ring-brand/35 ring-inset dark:bg-brand/15",
                                sel &&
                                  "bg-brand bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] font-semibold text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.12),0_6px_16px_-6px_var(--brand)] hover:bg-brand/92",
                                outside && sel && "bg-brand/15 text-brand shadow-none hover:bg-brand/20",
                                previewEnd && "bg-brand/10 text-foreground outline-1 -outline-offset-2 outline-brand/70 outline-dashed",
                                dis &&
                                  "cursor-not-allowed text-muted-foreground/40 line-through decoration-muted-foreground/40 hover:bg-transparent hover:text-muted-foreground/40 dark:hover:bg-transparent"
                              )}
                            >
                              <span className="leading-none">{d.getDate()}</span>
                              {holiday && (
                                <span
                                  aria-hidden
                                  className={cn(
                                    "absolute bottom-1.5 size-1 rounded-full",
                                    sel && !outside ? "bg-brand-foreground/85" : "bg-brand",
                                    outside && "opacity-50"
                                  )}
                                />
                              )}
                            </button>
                            {holiday && (
                              <span
                                role="tooltip"
                                aria-hidden
                                className={cn(
                                  "pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 translate-y-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-primary-foreground opacity-0 shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_4px_12px_-4px_rgb(0_0_0/0.3)]",
                                  "after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-4 after:border-transparent after:border-t-primary",
                                  "transition-[opacity,translate] duration-150 ease-out motion-reduce:transition-none",
                                  "group-hover/day:translate-y-0 group-hover/day:opacity-100 group-has-[button:focus-visible]/day:translate-y-0 group-has-[button:focus-visible]/day:opacity-100"
                                )}
                              >
                                {holiday}
                              </span>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {footer && <div className="mt-3 border-t border-border/70 pt-3">{footer}</div>}
    </div>
  )
}

/* ───────────────────────── Selettore nativo per mese/anno ───────────────────────── */

function CaptionSelect({
  value,
  onChange,
  options,
  ...props
}: {
  value: number
  onChange: (v: number) => void
  options: { value: number; label: string; disabled?: boolean }[]
  "aria-label": string
}) {
  return (
    <span className="relative inline-flex items-center">
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={cn(
          "h-8 cursor-pointer appearance-none rounded-lg bg-transparent py-1 pr-7 pl-2.5 font-display text-sm font-semibold tracking-[-0.01em] tabular-nums outline-none",
          "transition-colors duration-150 hover:bg-accent focus-visible:ring-4 focus-visible:ring-brand/25 dark:hover:bg-accent/70",
          "[&>option]:bg-popover [&>option]:text-popover-foreground"
        )}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon aria-hidden className="pointer-events-none absolute right-2 size-3.5 text-muted-foreground" />
    </span>
  )
}
