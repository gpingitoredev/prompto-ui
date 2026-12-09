import * as React from "react"
import { Check, ChevronDown, CircleAlert, CircleCheck, Search } from "lucide-react"
import { cn } from "@/lib/utils"

const fieldKeyframes = `@keyframes prompto-field-in{from{opacity:0;transform:translateY(-2px) scale(.96)}to{opacity:1;transform:none}}`

/* ───────────────────────── Paesi ───────────────────────── */

export type Paese = {
  code: string
  name: string
  dial: string
  /** Lunghezza minima e massima del numero nazionale (senza prefisso internazionale né 0 iniziale) */
  len: [number, number]
}

export const PAESI: Paese[] = [
  { code: "IT", name: "Italia", dial: "39", len: [6, 11] },
  { code: "SM", name: "San Marino", dial: "378", len: [6, 10] },
  { code: "CH", name: "Svizzera", dial: "41", len: [9, 9] },
  { code: "FR", name: "Francia", dial: "33", len: [9, 9] },
  { code: "DE", name: "Germania", dial: "49", len: [6, 13] },
  { code: "ES", name: "Spagna", dial: "34", len: [9, 9] },
  { code: "AT", name: "Austria", dial: "43", len: [4, 13] },
  { code: "BE", name: "Belgio", dial: "32", len: [8, 9] },
  { code: "NL", name: "Paesi Bassi", dial: "31", len: [9, 9] },
  { code: "LU", name: "Lussemburgo", dial: "352", len: [4, 11] },
  { code: "PT", name: "Portogallo", dial: "351", len: [9, 9] },
  { code: "IE", name: "Irlanda", dial: "353", len: [7, 9] },
  { code: "GR", name: "Grecia", dial: "30", len: [10, 10] },
  { code: "MT", name: "Malta", dial: "356", len: [8, 8] },
  { code: "CY", name: "Cipro", dial: "357", len: [8, 8] },
  { code: "SI", name: "Slovenia", dial: "386", len: [8, 8] },
  { code: "HR", name: "Croazia", dial: "385", len: [8, 9] },
  { code: "PL", name: "Polonia", dial: "48", len: [9, 9] },
  { code: "CZ", name: "Repubblica Ceca", dial: "420", len: [9, 9] },
  { code: "SK", name: "Slovacchia", dial: "421", len: [9, 9] },
  { code: "HU", name: "Ungheria", dial: "36", len: [8, 9] },
  { code: "RO", name: "Romania", dial: "40", len: [9, 9] },
  { code: "BG", name: "Bulgaria", dial: "359", len: [8, 9] },
  { code: "SE", name: "Svezia", dial: "46", len: [7, 9] },
  { code: "DK", name: "Danimarca", dial: "45", len: [8, 8] },
  { code: "FI", name: "Finlandia", dial: "358", len: [5, 12] },
  { code: "EE", name: "Estonia", dial: "372", len: [7, 8] },
  { code: "LV", name: "Lettonia", dial: "371", len: [8, 8] },
  { code: "LT", name: "Lituania", dial: "370", len: [8, 8] },
  { code: "GB", name: "Regno Unito", dial: "44", len: [10, 10] },
]

const flagOf = (cc: string) => String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))
const byCode = (code: string) => PAESI.find((p) => p.code === code) ?? PAESI[0]
/** Italia e San Marino mantengono lo 0 iniziale nei numeri fissi */
const keepsZero = (code: string) => code === "IT" || code === "SM"

/** Trova il paese dal prefisso internazionale (corrispondenza più lunga) */
function detectCountry(digits: string): { paese: Paese; rest: string } | null {
  const sorted = [...PAESI].sort((a, b) => b.dial.length - a.dial.length)
  const p = sorted.find((q) => digits.startsWith(q.dial))
  return p ? { paese: p, rest: digits.slice(p.dial.length) } : null
}

/* ───────────────────────── Formattazione e validazione ───────────────────────── */

export type TipoNumero = "cellulare" | "fisso" | "numero-verde"

function italianPrefixLength(n: string) {
  if (n[0] !== "0") return 3
  if (n[1] === "2" || n[1] === "6") return 2
  return "0159".includes(n[2] ?? "") ? 3 : 4
}

function splitRest(rest: string) {
  if (rest.length <= 4) return [rest]
  if (rest.length === 6) return [rest.slice(0, 3), rest.slice(3)]
  if (rest.length === 7) return [rest.slice(0, 3), rest.slice(3)]
  return [rest.slice(0, 4), rest.slice(4)]
}

export function formatTelefono(national: string, code = "IT") {
  if (!national) return ""
  if (code === "IT" || code === "SM") {
    if (national[0] === "3" || national[0] === "8") {
      return [national.slice(0, 3), national.slice(3, 6), national.slice(6)].filter(Boolean).join(" ")
    }
    if (national[0] === "0") {
      const p = italianPrefixLength(national)
      return [national.slice(0, p), ...splitRest(national.slice(p))].filter(Boolean).join(" ")
    }
    return national
  }
  if (code === "FR") {
    return national[0] === "0"
      ? (national.match(/.{1,2}/g) ?? []).join(" ")
      : [national.slice(0, 1), ...(national.slice(1).match(/.{1,2}/g) ?? [])].join(" ")
  }
  return (national.match(/.{1,3}/g) ?? []).reduce<string[]>((acc, g, i, all) => {
    // Evita un'ultima cifra isolata: "123 456 7" → "123 4567"
    if (i === all.length - 1 && g.length === 1 && acc.length) acc[acc.length - 1] += g
    else acc.push(g)
    return acc
  }, []).join(" ")
}

export type TelefonoInfo = {
  valid: boolean
  error?: string
  incomplete?: boolean
  /** Numero in formato E.164, es. "+393331234567" */
  e164?: string
  country: string
  national: string
  tipo?: TipoNumero
}

export function parseTelefono(national: string, code = "IT"): TelefonoInfo {
  const paese = byCode(code)
  const base = { country: paese.code, national }
  if (!national) return { ...base, valid: false, incomplete: true, error: "Inserisci il numero di telefono" }
  if (paese.code === "IT") {
    const c = national[0]
    const tipo: TipoNumero | undefined = c === "3" ? "cellulare" : c === "0" ? "fisso" : c === "8" ? "numero-verde" : undefined
    if (!tipo) return { ...base, valid: false, error: "I numeri italiani iniziano con 3 (cellulare), 0 (fisso) o 8 (numero verde)" }
    const [min, max] = tipo === "cellulare" ? [9, 10] : tipo === "fisso" ? [6, 11] : [6, 10]
    if (national.length < min) return { ...base, tipo, valid: false, incomplete: true, error: `Numero troppo corto (${national.length} cifre su almeno ${min})` }
    if (national.length > max) return { ...base, tipo, valid: false, error: `Numero troppo lungo: massimo ${max} cifre` }
    return { ...base, tipo, valid: true, e164: `+39${national}` }
  }
  const nsn = keepsZero(paese.code) ? national : national.replace(/^0/, "")
  const [min, max] = paese.len
  if (nsn.length < min) return { ...base, valid: false, incomplete: true, error: `Numero troppo corto per ${paese.name}` }
  if (nsn.length > max) return { ...base, valid: false, error: `Numero troppo lungo per ${paese.name}` }
  return { ...base, valid: true, e164: `+${paese.dial}${nsn}` }
}

function fromE164(value: string, fallback: string) {
  const digits = value.replace(/\D/g, "")
  if (/^\s*(\+|00)/.test(value)) {
    const d = detectCountry(value.trim().startsWith("00") ? digits.slice(2) : digits)
    if (d) return { code: d.paese.code, national: d.rest }
  }
  return { code: fallback, national: digits }
}

/* ───────────────────────── Componente ───────────────────────── */

export interface InputTelefonoProps
  extends Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type"> {
  /** Numero in formato E.164 ("+393331234567") */
  value?: string
  defaultValue?: string
  defaultCountry?: string
  onValueChange?: (e164: string, info: TelefonoInfo) => void
  onCountryChange?: (code: string) => void
  hideMessage?: boolean
  invalid?: boolean
}

export function InputTelefono({
  value,
  defaultValue = "",
  defaultCountry = "IT",
  onValueChange,
  onCountryChange,
  hideMessage = false,
  invalid,
  className,
  id,
  onBlur,
  disabled,
  placeholder,
  ...props
}: InputTelefonoProps) {
  const [state, setState] = React.useState(() => fromE164(value ?? defaultValue, defaultCountry))
  const [touched, setTouched] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const autoId = React.useId()
  const inputId = id ?? autoId
  const msgId = `${inputId}-messaggio`
  const paese = byCode(state.code)
  const info = React.useMemo(() => parseTelefono(state.national, state.code), [state])
  const formatted = formatTelefono(state.national, state.code)

  // Valore controllato: riallinea se cambia dall'esterno
  React.useEffect(() => {
    if (value === undefined) return
    const cur = info.e164 ?? ""
    if (value !== cur) setState(fromE164(value, state.code))
  }, [value])

  const showError = invalid || (!!state.national && !info.valid && (!info.incomplete || touched))
  const status: "idle" | "valid" | "error" = showError ? "error" : info.valid ? "valid" : "idle"

  const commit = (code: string, national: string) => {
    setState({ code, national })
    const nextInfo = parseTelefono(national, code)
    onValueChange?.(nextInfo.e164 ?? "", nextInfo)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = e.target
    let raw = el.value
    let caret = el.selectionStart ?? raw.length
    // Prefisso internazionale digitato o incollato: cambia paese in automatico
    if (/^\s*(\+|00)/.test(raw)) {
      const digits = raw.replace(/\D/g, "")
      const d = detectCountry(raw.trim().startsWith("00") ? digits.slice(2) : digits)
      if (d) {
        if (d.paese.code !== state.code) onCountryChange?.(d.paese.code)
        const next = d.rest.slice(0, 15)
        const f = formatTelefono(next, d.paese.code)
        el.value = f
        el.setSelectionRange(f.length, f.length)
        commit(d.paese.code, next)
        return
      }
      el.value = raw.replace(/[^\d+]/g, "")
      return
    }
    if ((e.nativeEvent as InputEvent).inputType === "deleteContentBackward" && raw.length === formatted.length - 1 && raw.replace(/\D/g, "") === state.national && caret > 0) {
      raw = raw.slice(0, caret - 1) + raw.slice(caret)
      caret -= 1
    }
    const count = raw.slice(0, caret).replace(/\D/g, "").length
    const next = raw.replace(/\D/g, "").slice(0, 15)
    const f = formatTelefono(next, state.code)
    let pos = 0
    for (let seen = 0; pos < f.length && seen < count; pos++) if (/\d/.test(f[pos])) seen++
    el.value = f
    el.setSelectionRange(pos, pos)
    commit(state.code, next)
  }

  let message: React.ReactNode = null
  if (status === "error") message = info.error ?? "Numero non valido"
  else if (status === "valid") {
    message = info.tipo ? `Numero ${info.tipo === "numero-verde" ? "verde" : info.tipo} valido` : `Numero valido · ${paese.name}`
  }

  return (
    <div data-slot="input-telefono" className={cn("grid w-full gap-2", className)}>
      <style href="prompto-field-in" precedence="prompto">
        {fieldKeyframes}
      </style>
      <div
        data-status={status}
        className={cn(
          "relative flex h-10 w-full items-center rounded-[10px] bg-muted/55 shadow-[inset_0_0_0_1px_var(--border)] transition-[background-color,box-shadow] duration-150 hover:bg-muted/80 dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35",
          "focus-within:bg-background focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:focus-within:bg-input/15 dark:focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
          "data-[status=valid]:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--success)_65%,transparent)] dark:data-[status=valid]:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--success)_65%,transparent)] data-[status=valid]:focus-within:shadow-[inset_0_0_0_1px_var(--success),0_0_0_4px_color-mix(in_oklch,var(--success)_16%,transparent)] dark:data-[status=valid]:focus-within:shadow-[inset_0_0_0_1px_var(--success),0_0_0_4px_color-mix(in_oklch,var(--success)_16%,transparent)]",
          "data-[status=error]:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)] dark:data-[status=error]:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)]",
          disabled && "pointer-events-none opacity-50"
        )}
      >
        <CountryPicker
          value={paese}
          open={open}
          onOpenChange={setOpen}
          disabled={disabled}
          onSelect={(p) => {
            setOpen(false)
            if (p.code !== state.code) onCountryChange?.(p.code)
            commit(p.code, state.national)
            requestAnimationFrame(() => inputRef.current?.focus())
          }}
        />
        <span aria-hidden="true" className="h-5 w-px shrink-0 bg-border dark:bg-input" />
        <input
          ref={inputRef}
          id={inputId}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={placeholder ?? (paese.code === "IT" ? "333 123 4567" : "Numero di telefono")}
          aria-invalid={status === "error" || undefined}
          aria-describedby={hideMessage ? undefined : msgId}
          disabled={disabled}
          value={formatted}
          onChange={handleChange}
          onBlur={(e) => {
            if (state.national) setTouched(true)
            onBlur?.(e)
          }}
          className="h-full w-full min-w-0 bg-transparent pr-9 pl-3 text-base font-medium tracking-[0.01em] tabular-nums outline-none placeholder:font-normal placeholder:text-muted-foreground/50 disabled:cursor-not-allowed md:text-sm"
          {...props}
        />
        {status !== "idle" &&
          (status === "valid" ? (
            <CircleCheck aria-hidden="true" className="pointer-events-none absolute right-3 size-4 text-success motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]" />
          ) : (
            <CircleAlert aria-hidden="true" className="pointer-events-none absolute right-3 size-4 text-destructive motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]" />
          ))}
      </div>
      {!hideMessage && (
        <p
          id={msgId}
          aria-live="polite"
          className={cn("min-h-4 text-xs leading-4", status === "error" ? "font-medium text-destructive" : status === "valid" ? "font-medium text-[color-mix(in_oklch,var(--success)_80%,var(--foreground))] dark:text-success" : "text-muted-foreground")}
        >
          {message}
        </p>
      )}
    </div>
  )
}

/* ───────────────────────── Selettore del prefisso ───────────────────────── */

function normalize(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
}

function CountryPicker({
  value,
  open,
  onOpenChange,
  onSelect,
  disabled,
}: {
  value: Paese
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (p: Paese) => void
  disabled?: boolean
}) {
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const searchRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const baseId = React.useId()

  const q = normalize(query.trim().replace(/^\+/, ""))
  const items = q ? PAESI.filter((p) => normalize(p.name).includes(q) || p.dial.startsWith(q) || p.code.toLowerCase() === q) : PAESI

  React.useEffect(() => {
    if (!open) return
    setQuery("")
    setActive(Math.max(0, PAESI.findIndex((p) => p.code === value.code)))
    requestAnimationFrame(() => searchRef.current?.focus())
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) onOpenChange(false)
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open])

  React.useEffect(() => {
    if (!open) return
    scrollIntoContainer(listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`) ?? null)
  }, [active, open])

  const close = () => {
    onOpenChange(false)
    triggerRef.current?.focus()
  }

  return (
    <div ref={rootRef} className="relative h-full shrink-0">
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Prefisso: ${value.name} +${value.dial}`}
        onClick={() => onOpenChange(!open)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault()
            onOpenChange(true)
          }
        }}
        className={cn(
          "group/trigger flex h-full cursor-pointer items-center gap-1.5 rounded-l-[10px] pr-2 pl-3 text-sm font-semibold outline-none transition-[background-color,box-shadow] duration-150",
          "hover:bg-foreground/[0.04] focus-visible:bg-brand/10 focus-visible:shadow-[inset_0_0_0_2px_color-mix(in_oklch,var(--brand)_45%,transparent)] aria-expanded:bg-brand/[0.07] disabled:cursor-not-allowed"
        )}
      >
        <span aria-hidden="true" className="text-base leading-none">{flagOf(value.code)}</span>
        <span className="tabular-nums text-foreground">+{value.dial}</span>
        <ChevronDown aria-hidden="true" className={cn("size-3.5 text-muted-foreground transition-[transform,color] duration-200 motion-reduce:transition-none", open && "rotate-180 text-brand")} />
      </button>

      {open && (
        <div
          className="absolute top-[calc(100%+8px)] left-0 z-50 w-64 overflow-hidden rounded-xl bg-popover text-popover-foreground shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_16px_40px_-12px_rgb(0_0_0/0.6)] motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault()
              e.stopPropagation()
              close()
            } else if (e.key === "Tab") {
              onOpenChange(false)
            }
          }}
        >
          <div className="flex items-center gap-2 border-b border-border/70 px-3.5">
            <Search aria-hidden="true" className="size-4 shrink-0 text-brand/70" />
            <input
              ref={searchRef}
              role="combobox"
              aria-expanded="true"
              aria-controls={`${baseId}-list`}
              aria-activedescendant={items[active] ? `${baseId}-${items[active].code}` : undefined}
              aria-label="Cerca paese o prefisso"
              placeholder="Cerca paese o prefisso…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(0)
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault()
                  setActive((a) => Math.min(items.length - 1, a + 1))
                } else if (e.key === "ArrowUp") {
                  e.preventDefault()
                  setActive((a) => Math.max(0, a - 1))
                } else if (e.key === "Home") {
                  e.preventDefault()
                  setActive(0)
                } else if (e.key === "End") {
                  e.preventDefault()
                  setActive(items.length - 1)
                } else if (e.key === "Enter") {
                  e.preventDefault()
                  if (items[active]) onSelect(items[active])
                }
              }}
              className="h-10 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div ref={listRef} id={`${baseId}-list`} role="listbox" aria-label="Paesi" className="max-h-64 overflow-y-auto overscroll-contain p-1.5">
            {items.length === 0 && <p className="px-2 py-6 text-center text-sm text-muted-foreground">Nessun paese trovato</p>}
            {items.map((p, i) => {
              const selected = p.code === value.code
              return (
                <div
                  key={p.code}
                  id={`${baseId}-${p.code}`}
                  role="option"
                  aria-selected={selected}
                  data-index={i}
                  data-active={i === active || undefined}
                  onPointerMove={() => setActive(i)}
                  onClick={() => onSelect(p)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm select-none transition-colors duration-150 data-[active]:bg-accent data-[active]:text-accent-foreground aria-selected:font-semibold aria-selected:text-brand"
                >
                  <span aria-hidden="true" className="text-base leading-none">{flagOf(p.code)}</span>
                  <span className="flex-1 truncate">{p.name}</span>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">+{p.dial}</span>
                  <Check aria-hidden="true" className={cn("size-4 text-brand", !selected && "invisible")} />
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

/** Porta in vista un elemento scorrendo SOLO il suo contenitore scorrevole (mai la pagina). */
function scrollIntoContainer(el: HTMLElement | null) {
  if (!el) return
  let box = el.parentElement
  while (box && box !== document.body) {
    const { overflowY } = getComputedStyle(box)
    if ((overflowY === "auto" || overflowY === "scroll") && box.scrollHeight > box.clientHeight) break
    box = box.parentElement
  }
  if (!box || box === document.body) return
  const r = el.getBoundingClientRect()
  const b = box.getBoundingClientRect()
  if (r.top < b.top) box.scrollTop -= b.top - r.top
  else if (r.bottom > b.bottom) box.scrollTop += r.bottom - b.bottom
}
