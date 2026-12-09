import * as React from "react"
import { createPortal } from "react-dom"
import { ClockIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/* ───────────────────────── Utilità ───────────────────────── */

const pad = (n: number) => String(n).padStart(2, "0")
export const formatTime = (h: number, m: number) => `${pad(h)}:${pad(m)}`

/** Legge "9", "930", "0930", "9:30", "9.30", "14 30". Restituisce "HH:mm" o undefined. */
export function parseTime(text: string): string | undefined {
  const t = text.trim()
  if (!t) return undefined
  let h: number
  let m: number
  const sep = t.match(/^(\d{1,2})\s*[:.,h\s]\s*(\d{1,2})$/i)
  if (sep) {
    h = Number(sep[1])
    m = Number(sep[2])
  } else if (/^\d{1,4}$/.test(t)) {
    if (t.length <= 2) {
      h = Number(t)
      m = 0
    } else {
      h = Number(t.slice(0, t.length - 2))
      m = Number(t.slice(-2))
    }
  } else return undefined
  if (h > 23 || m > 59) return undefined
  return formatTime(h, m)
}

const split = (v?: string) => {
  const p = v ? parseTime(v) : undefined
  if (!p) return { h: undefined, m: undefined }
  const [h, m] = p.split(":").map(Number)
  return { h, m }
}

/* ───────────────────────── Colonna scorrevole ───────────────────────── */

interface ColumnProps {
  label: string
  values: number[]
  value: number | undefined
  onChange: (v: number) => void
  onConfirm?: () => void
  onSideKey?: (dir: -1 | 1) => void
  columnRef?: React.Ref<HTMLDivElement>
}

function TimeColumn({ label, values, value, onChange, onConfirm, onSideKey, columnRef }: ColumnProps) {
  const id = React.useId()
  const listRef = React.useRef<HTMLDivElement>(null)
  const first = React.useRef(true)

  // centra la voce selezionata
  React.useEffect(() => {
    const list = listRef.current
    if (!list || value === undefined) return
    const el = list.querySelector<HTMLElement>(`[data-value="${value}"]`)
    if (!el) return
    const top = el.offsetTop - list.clientHeight / 2 + el.offsetHeight / 2
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    list.scrollTo({ top, behavior: first.current || reduce ? "auto" : "smooth" })
    first.current = false
  }, [value])

  const index = value === undefined ? -1 : values.indexOf(value)
  const go = (i: number) => onChange(values[Math.max(0, Math.min(values.length - 1, i))])

  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, () => void> = {
      ArrowDown: () => go(index < 0 ? 0 : index + 1),
      ArrowUp: () => go(index < 0 ? 0 : index - 1),
      PageDown: () => go(index + 4),
      PageUp: () => go(index - 4),
      Home: () => go(0),
      End: () => go(values.length - 1),
      ArrowLeft: () => onSideKey?.(-1),
      ArrowRight: () => onSideKey?.(1),
      Enter: () => onConfirm?.(),
    }
    const fn = map[e.key]
    if (!fn) return
    e.preventDefault()
    fn()
  }

  const setRefs = (node: HTMLDivElement | null) => {
    listRef.current = node
    if (typeof columnRef === "function") columnRef(node)
    else if (columnRef) (columnRef as React.RefObject<HTMLDivElement | null>).current = node
  }

  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">{label}</span>
      <div
        ref={setRefs}
        role="listbox"
        aria-label={label}
        tabIndex={0}
        aria-activedescendant={value !== undefined ? `${id}-${value}` : undefined}
        onKeyDown={onKeyDown}
        className={cn(
          "relative h-56 w-16 snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-lg py-24 outline-none",
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "[mask-image:linear-gradient(to_bottom,transparent,black_28%,black_72%,transparent)]",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50"
        )}
      >
        {values.map((v) => {
          const sel = v === value
          return (
            <div
              key={v}
              id={`${id}-${v}`}
              role="option"
              aria-selected={sel}
              data-value={v}
              onClick={() => onChange(v)}
              className={cn(
                "mx-1 flex h-8 cursor-pointer snap-center items-center justify-center rounded-md font-mono text-sm tabular-nums transition-colors duration-150",
                sel ? "bg-brand font-medium text-brand-foreground shadow-[0_6px_16px_-6px] shadow-brand/70" : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {pad(v)}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ───────────────────────── TimeSelector (in linea) ───────────────────────── */

export interface TimeSelectorProps {
  value?: string
  onValueChange?: (value: string) => void
  /** Intervallo dei minuti (default 5) */
  minuteStep?: number
  /** Chiamata con Invio */
  onConfirm?: () => void
  /** Porta il focus sulla colonna delle ore al montaggio */
  autoFocus?: boolean
  className?: string
}

export function TimeSelector({ value, onValueChange, minuteStep = 5, onConfirm, autoFocus, className }: TimeSelectorProps) {
  const { h, m } = split(value)
  const hourRef = React.useRef<HTMLDivElement>(null)
  const minuteRef = React.useRef<HTMLDivElement>(null)
  const hours = Array.from({ length: 24 }, (_, i) => i)
  const step = Math.max(1, Math.min(30, Math.floor(minuteStep)))
  const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step)
  if (m !== undefined && !minutes.includes(m)) {
    minutes.push(m)
    minutes.sort((a, b) => a - b)
  }

  React.useEffect(() => {
    if (autoFocus) hourRef.current?.focus({ preventScroll: true })
  }, [autoFocus])

  return (
    <div data-slot="time-selector" className={cn("relative flex items-start gap-1 p-2", className)}>
      <TimeColumn
        label="Ore"
        values={hours}
        value={h}
        onChange={(nh) => onValueChange?.(formatTime(nh, m ?? 0))}
        onConfirm={onConfirm}
        onSideKey={(d) => d === 1 && minuteRef.current?.focus()}
        columnRef={hourRef}
      />
      <span aria-hidden className="mt-[7.6rem] font-mono text-lg font-medium text-muted-foreground">
        :
      </span>
      <TimeColumn
        label="Minuti"
        values={minutes}
        value={m}
        onChange={(nm) => onValueChange?.(formatTime(h ?? 0, nm))}
        onConfirm={onConfirm}
        onSideKey={(d) => d === -1 && hourRef.current?.focus()}
        columnRef={minuteRef}
      />
    </div>
  )
}

/* ───────────────────────── TimePicker (campo + popover) ───────────────────────── */

export interface TimePickerProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string | undefined) => void
  minuteStep?: number
  /** "popover": campo digitabile + colonne; "input": solo campo digitabile */
  variant?: "popover" | "input"
  placeholder?: string
  disabled?: boolean
  id?: string
  name?: string
  className?: string
  "aria-label"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

export function TimePicker({
  value,
  defaultValue,
  onValueChange,
  minuteStep = 5,
  variant = "popover",
  placeholder = "hh:mm",
  disabled = false,
  id,
  name,
  className,
  "aria-invalid": ariaInvalid,
  ...aria
}: TimePickerProps) {
  const [internal, setInternal] = React.useState(defaultValue ? parseTime(defaultValue) : undefined)
  const current = value !== undefined ? parseTime(value) : internal
  const [text, setText] = React.useState(current ?? "")
  const [editing, setEditing] = React.useState(false)
  const [invalid, setInvalid] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const anchorRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [pos, setPos] = React.useState<{ top: number; left: number } | null>(null)

  const commit = (v: string | undefined) => {
    if (value === undefined) setInternal(v)
    onValueChange?.(v)
  }

  const applyText = () => {
    if (!text.trim()) {
      setInvalid(false)
      commit(undefined)
      return
    }
    const p = parseTime(text)
    if (!p) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    setText(p)
    commit(p)
  }

  const close = React.useCallback((focus: boolean) => {
    setOpen(false)
    if (focus) inputRef.current?.focus()
    else setEditing(false)
  }, [])

  /* ── posizionamento del popover ── */
  React.useLayoutEffect(() => {
    if (!open) {
      setPos(null)
      return
    }
    const update = () => {
      const a = anchorRef.current
      const c = contentRef.current
      if (!a || !c) return
      const r = a.getBoundingClientRect()
      const h = c.offsetHeight
      const w = c.offsetWidth
      const below = window.innerHeight - r.bottom
      const top = below < h + 14 && r.top > below ? r.top - h - 6 : r.bottom + 6
      const left = Math.min(Math.max(8, r.left), Math.max(8, window.innerWidth - w - 8))
      setPos({ top, left })
    }
    update()
    window.addEventListener("resize", update)
    window.addEventListener("scroll", update, true)
    return () => {
      window.removeEventListener("resize", update)
      window.removeEventListener("scroll", update, true)
    }
  }, [open])

  React.useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (anchorRef.current?.contains(t) || contentRef.current?.contains(t)) return
      close(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        close(true)
      }
    }
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open, close])

  const now = () => {
    const d = new Date()
    const step = Math.max(1, minuteStep)
    let mins = d.getHours() * 60 + Math.round(d.getMinutes() / step) * step
    mins = Math.min(mins, 23 * 60 + 59)
    return formatTime(Math.floor(mins / 60), mins % 60)
  }

  return (
    <>
      <div
        ref={anchorRef}
        data-slot="time-picker"
        className={cn(
          "group/field relative flex h-9 w-full min-w-0 items-center rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow] dark:bg-input/30",
          "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50",
          (ariaInvalid || invalid) && "border-destructive ring-destructive/20 dark:ring-destructive/40",
          disabled && "pointer-events-none opacity-50",
          className
        )}
      >
        {variant === "input" && <ClockIcon aria-hidden className="ml-3 size-4 shrink-0 text-muted-foreground" />}
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={ariaInvalid || invalid || undefined}
          value={editing ? text : (current ?? "")}
          onFocus={() => {
            setEditing(true)
            setText(current ?? "")
          }}
          onBlur={(e) => {
            if (contentRef.current?.contains(e.relatedTarget as Node)) return
            applyText()
            setEditing(false)
          }}
          onChange={(e) => {
            let next = e.target.value.replace(/[^\d:.\s]/g, "")
            if ((e.nativeEvent as InputEvent).inputType === "insertText" && /^\d{2}$/.test(next)) next += ":"
            setText(next.slice(0, 5))
            setInvalid(false)
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              applyText()
            } else if (e.key === "ArrowDown" && variant === "popover") {
              e.preventDefault()
              setOpen(true)
            }
          }}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent font-mono text-base tabular-nums outline-none placeholder:font-sans placeholder:text-muted-foreground md:text-sm",
            variant === "input" ? "px-2.5" : "pr-1 pl-3"
          )}
          {...aria}
        />
        {variant === "popover" && (
          <button
            type="button"
            aria-label={open ? "Chiudi selettore orario" : "Apri selettore orario"}
            aria-haspopup="dialog"
            aria-expanded={open}
            disabled={disabled}
            onClick={() => setOpen((o) => !o)}
            className={cn(
              "mr-1 flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
              open && "bg-brand/10 text-brand hover:bg-brand/15 hover:text-brand"
            )}
          >
            <ClockIcon className="size-4" />
          </button>
        )}
      </div>

      {open &&
        createPortal(
          <div
            ref={contentRef}
            role="dialog"
            aria-label="Scegli un orario"
            style={{ position: "fixed", top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
            className={cn(
              "z-50 rounded-xl border bg-popover text-popover-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-8px_rgb(0_0_0/0.18)] dark:shadow-[0_12px_40px_-8px_rgb(0_0_0/0.6)]",
              pos ? "motion-safe:animate-in" : "invisible"
            )}
          >
            <div className="flex items-baseline justify-center gap-1 border-b px-4 pt-3 pb-2.5">
              <span className="font-mono text-2xl font-medium tracking-tight tabular-nums">{current ?? "--:--"}</span>
            </div>
            <TimeSelector
              value={current}
              minuteStep={minuteStep}
              autoFocus
              onValueChange={(v) => {
                commit(v)
                setText(v)
                setInvalid(false)
              }}
              onConfirm={() => close(true)}
              className="justify-center px-3"
            />
            <div className="flex items-center justify-between gap-2 border-t p-2">
              <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-muted-foreground" onClick={() => {
                  const v = now()
                  commit(v)
                  setText(v)
                  setInvalid(false)
                }}>
                Adesso
              </Button>
              <Button size="sm" className="h-7 px-3 text-xs" onClick={() => close(true)}>
                Fatto
              </Button>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}
