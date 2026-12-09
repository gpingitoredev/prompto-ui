import * as React from "react"
import { createPortal } from "react-dom"
import { CalendarDaysIcon, CalendarRangeIcon, ChevronDownIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Calendar,
  addDays,
  addMonths,
  compareDay,
  isSameDay,
  startOfDay,
  startOfMonth,
  type DateRange,
} from "@/components/ui/calendar"

/* ───────────────────────── Formattazione e parsing ───────────────────────── */

const shortFmt = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short", year: "numeric" })
const dayMonthFmt = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short" })
const pad = (n: number) => String(n).padStart(2, "0")

/** "9 dic 2026" */
export const formatDate = (d: Date) => shortFmt.format(d).replace(".", "")
/** "09/12/2026" */
export const formatNumeric = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`

/** "1 – 9 dic 2026", "28 nov – 3 dic 2026", "28 dic 2025 – 3 gen 2026" */
export function formatRange(r?: DateRange) {
  if (!r?.from) return ""
  if (!r.to || isSameDay(r.from, r.to)) return formatDate(r.from)
  const { from, to } = r
  if (from.getFullYear() !== to.getFullYear()) return `${formatDate(from)} – ${formatDate(to)}`
  if (from.getMonth() === to.getMonth()) return `${from.getDate()} – ${formatDate(to)}`
  return `${dayMonthFmt.format(from).replace(".", "")} – ${formatDate(to)}`
}

/** Interpreta "9/12/2026", "09-12-26", "9.12.2026" o "09122026". Restituisce undefined se non valida. */
export function parseDate(text: string): Date | undefined {
  const t = text.trim()
  let m = t.match(/^(\d{1,2})[/.\-\s](\d{1,2})[/.\-\s](\d{2}|\d{4})$/)
  if (!m) {
    const compact = t.match(/^(\d{2})(\d{2})(\d{4})$/)
    if (compact) m = compact
  }
  if (!m) return undefined
  const day = Number(m[1])
  const month = Number(m[2]) - 1
  let year = Number(m[3])
  if (m[3].length === 2) year += 2000
  const d = new Date(year, month, day)
  return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day ? d : undefined
}

const dayCount = (r: DateRange) => (r.from && r.to ? Math.round((compareDay(r.to, r.from) / 864e5) + 1) : r.from ? 1 : 0)

/* ───────────────────────── Popover interno ───────────────────────── */

function useMediaQuery(query: string) {
  const get = () => (typeof window !== "undefined" ? window.matchMedia(query).matches : true)
  const [matches, setMatches] = React.useState(get)
  React.useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    onChange()
    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
  }, [query])
  return matches
}

interface PickerPopoverProps {
  open: boolean
  onClose: (reason: "escape" | "outside") => void
  anchorRef: React.RefObject<HTMLElement | null>
  align?: "start" | "end"
  className?: string
  children: React.ReactNode
  "aria-label"?: string
}

function PickerPopover({ open, onClose, anchorRef, align = "start", className, children, ...props }: PickerPopoverProps) {
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [pos, setPos] = React.useState<{ top: number; left: number; side: "top" | "bottom" } | null>(null)

  React.useLayoutEffect(() => {
    if (!open) {
      setPos(null)
      return
    }
    const update = () => {
      const anchor = anchorRef.current
      const content = contentRef.current
      if (!anchor || !content) return
      const r = anchor.getBoundingClientRect()
      const w = content.offsetWidth
      const h = content.offsetHeight
      const gap = 6
      const vw = window.innerWidth
      const vh = window.innerHeight
      const below = vh - r.bottom - gap
      const above = r.top - gap
      const side = below < h + 8 && above > below ? "top" : "bottom"
      const top = side === "bottom" ? r.bottom + gap : r.top - gap - h
      let left = align === "end" ? r.right - w : r.left
      left = Math.min(Math.max(8, left), Math.max(8, vw - w - 8))
      setPos({ top: Math.max(8, top), left, side })
    }
    update()
    const ro = new ResizeObserver(update)
    if (contentRef.current) ro.observe(contentRef.current)
    window.addEventListener("resize", update)
    window.addEventListener("scroll", update, true)
    return () => {
      ro.disconnect()
      window.removeEventListener("resize", update)
      window.removeEventListener("scroll", update, true)
    }
  }, [open, align, anchorRef])

  React.useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node
      if (contentRef.current?.contains(t) || anchorRef.current?.contains(t)) return
      onClose("outside")
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose("escape")
      }
    }
    document.addEventListener("pointerdown", onPointer)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onPointer)
      document.removeEventListener("keydown", onKey)
    }
  }, [open, onClose, anchorRef])

  if (!open || typeof document === "undefined") return null
  return createPortal(
    <div
      ref={contentRef}
      role="dialog"
      data-slot="date-picker-content"
      data-side={pos?.side}
      style={{ position: "fixed", top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
      className={cn(
        "z-50 rounded-2xl bg-popover text-popover-foreground outline-none shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_16px_40px_-12px_rgb(0_0_0/0.6)]",
        pos && "motion-safe:animate-in",
        !pos && "invisible",
        className
      )}
      {...props}
    >
      {children}
    </div>,
    document.body
  )
}

/* ───────────────────────── Stile del campo ───────────────────────── */

const fieldClass = cn(
  "group/field relative flex h-10 w-full min-w-0 items-center rounded-[10px] bg-muted/55 shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.03)] transition-[background-color,box-shadow,transform] duration-150 ease-out hover:bg-muted/80 dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35",
  "focus-within:bg-background focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:focus-within:bg-input/15 dark:focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]",
  "has-[[aria-invalid=true]]:bg-destructive/[0.03] has-[[aria-invalid=true]]:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)] dark:has-[[aria-invalid=true]]:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)]",
  "aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)] dark:aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)]"
)

/* ───────────────────────── DatePicker ───────────────────────── */

export interface DatePickerProps {
  value?: Date
  defaultValue?: Date
  onValueChange?: (date: Date | undefined) => void
  /** Consente di digitare la data nel formato gg/mm/aaaa (default true) */
  editable?: boolean
  placeholder?: string
  minDate?: Date
  maxDate?: Date
  /** Date non selezionabili */
  disabledDates?: Date[] | ((date: Date) => boolean)
  /** Disabilita l'intero campo */
  disabled?: boolean
  /** Mostra il pulsante per svuotare il campo (default true) */
  clearable?: boolean
  captionLayout?: "label" | "dropdown"
  fromYear?: number
  toYear?: number
  id?: string
  name?: string
  className?: string
  "aria-invalid"?: boolean
  "aria-label"?: string
  "aria-describedby"?: string
}

export function DatePicker({
  value,
  defaultValue,
  onValueChange,
  editable = true,
  placeholder,
  minDate,
  maxDate,
  disabledDates,
  disabled = false,
  clearable = true,
  captionLayout = "label",
  fromYear,
  toYear,
  id,
  name,
  className,
  "aria-invalid": ariaInvalid,
  ...aria
}: DatePickerProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const current = value !== undefined ? value : internal
  const [open, setOpen] = React.useState(false)
  const [editing, setEditing] = React.useState(false)
  const [text, setText] = React.useState("")
  const [invalid, setInvalid] = React.useState(false)
  const anchorRef = React.useRef<HTMLDivElement>(null)
  const toggleRef = React.useRef<HTMLButtonElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const autoId = React.useId()
  const inputId = id ?? autoId

  const commit = (d: Date | undefined) => {
    if (value === undefined) setInternal(d)
    onValueChange?.(d)
  }

  const isBlocked = (d: Date) =>
    (minDate && compareDay(d, minDate) < 0) ||
    (maxDate && compareDay(d, maxDate) > 0) ||
    (Array.isArray(disabledDates) ? disabledDates.some((x) => isSameDay(x, d)) : disabledDates?.(d))

  const applyText = () => {
    const t = text.trim()
    if (!t) {
      setInvalid(false)
      commit(undefined)
      return
    }
    const d = parseDate(t)
    if (!d || isBlocked(d)) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    commit(d)
  }

  const onChangeText = (e: React.ChangeEvent<HTMLInputElement>) => {
    let next = e.target.value.replace(/[^\d/.\-\s]/g, "")
    // Inserisce automaticamente la barra dopo giorno e mese mentre si digita
    const native = e.nativeEvent as InputEvent
    if (native.inputType === "insertText" && /^\d{2}$|^\d{1,2}\/\d{2}$/.test(next)) next += "/"
    setText(next.slice(0, 10))
    setInvalid(false)
  }

  const close = React.useCallback((reason: "escape" | "outside" | "select") => {
    setOpen(false)
    if (reason !== "outside") (editable ? inputRef : toggleRef).current?.focus()
  }, [editable])

  const shown = editing ? text : current ? formatDate(current) : ""
  const invalidState = ariaInvalid || invalid

  const calendar = (
    <Calendar
      mode="single"
      required
      selected={current}
      onSelect={(d) => {
        commit(d)
        setInvalid(false)
        close("select")
      }}
      minDate={minDate}
      maxDate={maxDate}
      disabled={disabledDates}
      captionLayout={captionLayout}
      fromYear={fromYear}
      toYear={toYear}
      autoFocus
      footer={
        <div className="flex items-center justify-between gap-2">
          <Button
            size="sm"
            variant="ghost"
            className="h-7 rounded-lg px-2.5 text-xs text-muted-foreground"
            onClick={() => {
              commit(undefined)
              close("select")
            }}
          >
            Cancella
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-7 rounded-lg px-2.5 text-xs"
            disabled={!!isBlocked(startOfDay(new Date()))}
            onClick={() => {
              commit(startOfDay(new Date()))
              close("select")
            }}
          >
            Oggi
          </Button>
        </div>
      }
    />
  )

  return (
    <>
      {editable ? (
        <div ref={anchorRef} data-slot="date-picker" className={cn(fieldClass, disabled && "pointer-events-none opacity-50", className)}>
          <input
            ref={inputRef}
            id={inputId}
            name={name}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            disabled={disabled}
            placeholder={placeholder ?? "gg/mm/aaaa"}
            value={shown}
            aria-invalid={invalidState || undefined}
            aria-haspopup="dialog"
            aria-expanded={open}
            onFocus={() => {
              setEditing(true)
              setText(current ? formatNumeric(current) : "")
            }}
            onBlur={() => {
              applyText()
              setEditing(false)
            }}
            onChange={onChangeText}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                applyText()
              } else if (e.key === "ArrowDown" && e.altKey) {
                e.preventDefault()
                setOpen(true)
              }
            }}
            className="h-full min-w-0 flex-1 bg-transparent pr-1 pl-3.5 text-base tabular-nums outline-none placeholder:text-muted-foreground/80 selection:bg-brand/25 md:text-sm"
            {...aria}
          />
          {clearable && current && !disabled && (
            <button
              type="button"
              aria-label="Svuota data"
              onClick={() => {
                commit(undefined)
                setText("")
                inputRef.current?.focus()
              }}
              className="flex size-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground opacity-0 transition-[opacity,background-color,color] duration-150 group-focus-within/field:opacity-100 group-hover/field:opacity-100 hover:bg-foreground/10 hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/25"
            >
              <XIcon aria-hidden className="size-3.5" />
            </button>
          )}
          <button
            ref={toggleRef}
            type="button"
            aria-label={open ? "Chiudi calendario" : "Apri calendario"}
            aria-expanded={open}
            aria-haspopup="dialog"
            disabled={disabled}
            onClick={() => setOpen((o) => !o)}
            className={cn(
              "mr-1.5 flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-[color,background-color,transform] duration-150 hover:bg-foreground/[0.06] hover:text-brand focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97] aria-expanded:bg-brand/10 aria-expanded:text-brand",
              open && "bg-brand/10 text-brand hover:bg-brand/15 hover:text-brand"
            )}
          >
            <CalendarDaysIcon aria-hidden className="size-4" />
          </button>
        </div>
      ) : (
        <div ref={anchorRef} className={cn("w-full", className)}>
          <button
            ref={toggleRef}
            id={inputId}
            type="button"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-invalid={invalidState || undefined}
            onClick={() => setOpen((o) => !o)}
            className={cn(
              fieldClass,
              "cursor-pointer gap-2.5 px-3.5 text-left text-sm outline-none motion-safe:active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50",
              open && "bg-background shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:bg-input/15 dark:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]"
            )}
            {...aria}
          >
            <CalendarDaysIcon aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-colors duration-150", current && "text-brand")} />
            <span className={cn("flex-1 truncate", !current && "text-muted-foreground/80")}>
              {current ? formatDate(current) : (placeholder ?? "Seleziona una data")}
            </span>
            <ChevronDownIcon
              aria-hidden
              className={cn("size-4 shrink-0 text-muted-foreground opacity-60 transition-transform duration-200 ease-out motion-reduce:transition-none", open && "rotate-180 text-brand opacity-100")}
            />
          </button>
          {name && <input type="hidden" name={name} value={current ? formatNumeric(current) : ""} />}
        </div>
      )}
      <PickerPopover open={open} onClose={close} anchorRef={anchorRef} aria-label="Scegli una data">
        {calendar}
      </PickerPopover>
    </>
  )
}

/* ───────────────────────── DateRangePicker ───────────────────────── */

export type DateRangePreset = { label: string; range: (today: Date) => Required<DateRange> }

export const DEFAULT_RANGE_PRESETS: DateRangePreset[] = [
  { label: "Oggi", range: (t) => ({ from: t, to: t }) },
  { label: "Ieri", range: (t) => ({ from: addDays(t, -1), to: addDays(t, -1) }) },
  { label: "Ultimi 7 giorni", range: (t) => ({ from: addDays(t, -6), to: t }) },
  { label: "Ultimi 30 giorni", range: (t) => ({ from: addDays(t, -29), to: t }) },
  { label: "Questo mese", range: (t) => ({ from: startOfMonth(t), to: t }) },
  {
    label: "Mese scorso",
    range: (t) => {
      const from = startOfMonth(addMonths(startOfMonth(t), -1))
      return { from, to: addDays(startOfMonth(t), -1) }
    },
  },
  { label: "Quest'anno", range: (t) => ({ from: new Date(t.getFullYear(), 0, 1), to: t }) },
]

export interface DateRangePickerProps {
  value?: DateRange
  defaultValue?: DateRange
  onValueChange?: (range: DateRange | undefined) => void
  placeholder?: string
  /** Scorciatoie a sinistra del calendario (default: preset italiani). false per nasconderle */
  presets?: boolean | DateRangePreset[]
  /** Mesi affiancati su schermi ampi (default 2, su mobile sempre 1) */
  numberOfMonths?: number
  minDate?: Date
  maxDate?: Date
  disabledDates?: Date[] | ((date: Date) => boolean)
  disabled?: boolean
  align?: "start" | "end"
  id?: string
  className?: string
  "aria-label"?: string
  "aria-invalid"?: boolean
}

export function DateRangePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder = "Seleziona un periodo",
  presets = true,
  numberOfMonths = 2,
  minDate,
  maxDate,
  disabledDates,
  disabled = false,
  align = "start",
  id,
  className,
  ...aria
}: DateRangePickerProps) {
  const [internal, setInternal] = React.useState<DateRange | undefined>(defaultValue)
  const current = value !== undefined ? value : internal
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<DateRange | undefined>(current)
  const [viewMonth, setViewMonth] = React.useState(() => startOfMonth(new Date()))
  const anchorRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const wide = useMediaQuery("(min-width: 640px)")
  const months = wide ? numberOfMonths : 1
  const today = startOfDay(new Date())
  const list = presets === true ? DEFAULT_RANGE_PRESETS : presets === false ? [] : presets

  // Mese da mostrare per un intervallo: con più mesi l'intervallo finisce nell'ultimo visibile
  const viewFor = (r: DateRange | undefined) => {
    const from = r?.from
    const to = r?.to ?? from
    if (!from || !to) return addMonths(startOfMonth(today), -(months - 1))
    if (months === 1) return startOfMonth(to)
    const sameMonth = from.getMonth() === to.getMonth() && from.getFullYear() === to.getFullYear()
    return sameMonth ? addMonths(startOfMonth(to), -(months - 1)) : startOfMonth(from)
  }

  const openPicker = () => {
    setDraft(current)
    setViewMonth(viewFor(current))
    setOpen(true)
  }

  const close = React.useCallback((reason: "escape" | "outside" | "apply") => {
    setOpen(false)
    if (reason !== "outside") triggerRef.current?.focus()
  }, [])

  const apply = () => {
    const next = draft?.from ? { from: draft.from, to: draft.to ?? draft.from } : undefined
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
    close("apply")
  }

  const activePreset = list.find((p) => {
    const r = p.range(today)
    return isSameDay(r.from, draft?.from) && isSameDay(r.to, draft?.to)
  })

  const count = draft ? dayCount(draft) : 0

  return (
    <>
      <div ref={anchorRef} className={cn("w-full", className)}>
        <button
          ref={triggerRef}
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => (open ? close("escape") : openPicker())}
          className={cn(
            fieldClass,
            "cursor-pointer gap-2.5 px-3.5 text-left text-sm outline-none motion-safe:active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50",
            open && "bg-background shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:bg-input/15 dark:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]"
          )}
          {...aria}
        >
          <CalendarRangeIcon aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-colors duration-150", current?.from && "text-brand")} />
          <span className={cn("flex-1 truncate tabular-nums", !current?.from && "text-muted-foreground/80")}>
            {current?.from ? formatRange(current) : placeholder}
          </span>
          {current?.from && current.to && (
            <span className="shrink-0 rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-brand ring-1 ring-inset ring-brand/20 dark:bg-brand/15">
              {dayCount(current)} gg
            </span>
          )}
        </button>
      </div>
      <PickerPopover open={open} onClose={close} anchorRef={anchorRef} align={align} aria-label="Scegli un periodo">
        <div className="flex flex-col sm:flex-row">
          {list.length > 0 && (
            <div
              role="group"
              aria-label="Periodi rapidi"
              className="flex gap-1 overflow-x-auto border-b border-border/70 bg-muted/30 p-2 rounded-t-2xl sm:w-44 sm:flex-col sm:overflow-visible sm:rounded-tr-none sm:rounded-l-2xl sm:border-r sm:border-b-0 sm:p-3 dark:bg-input/10"
            >
              <p className="hidden px-2.5 pt-1 pb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase sm:block">
                Periodi rapidi
              </p>
              {list.map((p) => {
                const active = activePreset === p
                return (
                  <button
                    key={p.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      const r = p.range(today)
                      setDraft(r)
                      setViewMonth(viewFor(r))
                    }}
                    className={cn(
                      "relative shrink-0 cursor-pointer rounded-lg px-2.5 py-1.5 text-left text-sm whitespace-nowrap outline-none transition-[color,background-color,transform] duration-150 motion-safe:active:scale-[0.97]",
                      "text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25",
                      active && "bg-brand/10 font-semibold text-brand hover:bg-brand/15 hover:text-brand dark:bg-brand/20"
                    )}
                  >
                    {p.label}
                  </button>
                )
              })}
            </div>
          )}
          <div className="flex flex-col">
            <Calendar
              mode="range"
              selected={draft}
              onSelect={setDraft}
              month={viewMonth}
              onMonthChange={setViewMonth}
              numberOfMonths={months}
              minDate={minDate}
              maxDate={maxDate}
              disabled={disabledDates}
              autoFocus
            />
            <div className="flex flex-col gap-3 border-t border-border/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm tabular-nums" aria-live="polite">
                {draft?.from ? (
                  <>
                    <span className="font-semibold">{formatRange(draft)}</span>
                    <span className="text-muted-foreground">
                      {" · "}
                      {draft.to ? `${count} ${count === 1 ? "giorno" : "giorni"}` : "scegli la data di fine"}
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground">Scegli la data di inizio</span>
                )}
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setDraft(undefined)
                  }}
                  disabled={!draft?.from}
                >
                  Azzera
                </Button>
                <Button size="sm" variant="outline" onClick={() => close("escape")}>
                  Annulla
                </Button>
                <Button size="sm" variant="brand" onClick={apply} disabled={!draft?.from && !current?.from}>
                  Applica
                </Button>
              </div>
            </div>
          </div>
        </div>
      </PickerPopover>
    </>
  )
}
