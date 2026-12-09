import * as React from "react"
import { CircleAlert, CircleCheck } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Algoritmo (DPR 633/72, art. 35) ───────────────────────── */

/** Rimuove l'eventuale prefisso "IT", spazi e caratteri non numerici; massimo 11 cifre */
export function cleanPartitaIva(input: string) {
  return input.toUpperCase().replace(/^\s*IT/, "").replace(/\D/g, "").slice(0, 11)
}

/** Cifra di controllo calcolata sulle prime 10 cifre (formula di Luhn) */
export function checkDigitPartitaIva(first10: string) {
  let sum = 0
  for (let i = 0; i < 10; i++) {
    let n = Number(first10[i])
    if (i % 2 === 1) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
  }
  return (10 - (sum % 10)) % 10
}

export type PartitaIvaInfo = {
  valid: boolean
  error?: string
  incomplete?: boolean
  /** Numero con prefisso, per VIES e fatture: "IT01234567897" */
  vat?: string
  /** Codice dell'ufficio provinciale (8ª-10ª cifra) */
  ufficio?: string
}

export function parsePartitaIva(value: string): PartitaIvaInfo {
  const piva = cleanPartitaIva(value)
  if (piva.length < 11) return { valid: false, incomplete: true, error: `La partita IVA ha 11 cifre (ne mancano ${11 - piva.length})` }
  if (/^0{7}/.test(piva)) return { valid: false, error: "Il numero di matricola non può essere composto da soli zeri" }
  if (checkDigitPartitaIva(piva) !== Number(piva[10])) {
    return { valid: false, error: "La cifra di controllo non corrisponde: controlla di aver digitato bene" }
  }
  return { valid: true, vat: `IT${piva}`, ufficio: piva.slice(7, 10) }
}

export function isValidPartitaIva(value: string) {
  return parsePartitaIva(value).valid
}

/* ───────────────────────── Componente ───────────────────────── */

export interface InputPartitaIvaProps
  extends Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "maxLength"> {
  /** Solo le 11 cifre (un eventuale "IT" viene rimosso) */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, info: PartitaIvaInfo) => void
  /** Mostra il prefisso "IT" fisso a sinistra del campo */
  showPrefix?: boolean
  hideMessage?: boolean
  invalid?: boolean
}

export function InputPartitaIva({
  value,
  defaultValue = "",
  onValueChange,
  showPrefix = true,
  hideMessage = false,
  invalid,
  className,
  id,
  onBlur,
  disabled,
  ...props
}: InputPartitaIvaProps) {
  const [internal, setInternal] = React.useState(() => cleanPartitaIva(defaultValue))
  const [touched, setTouched] = React.useState(false)
  const autoId = React.useId()
  const inputId = id ?? autoId
  const msgId = `${inputId}-messaggio`
  const current = value !== undefined ? cleanPartitaIva(value) : internal
  const info = React.useMemo(() => parsePartitaIva(current), [current])

  const showError = invalid || (!!current && !info.valid && (!info.incomplete || touched))
  const status: "idle" | "valid" | "error" = showError ? "error" : info.valid ? "valid" : "idle"

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = e.target
    const caret = el.selectionStart ?? el.value.length
    const raw = el.value.toUpperCase()
    const hasPrefix = /^\s*IT/.test(raw)
    const digitsOnly = raw.replace(/^\s*IT/, "").replace(/\D/g, "")
    if (digitsOnly.length > 11 && current.length === 11) {
      el.value = current
      el.setSelectionRange(Math.max(0, caret - 1), Math.max(0, caret - 1))
      return
    }
    const next = digitsOnly.slice(0, 11)
    const prefixLen = hasPrefix ? raw.indexOf("IT") + 2 : 0
    const before = Math.min(next.length, raw.slice(prefixLen, Math.max(prefixLen, caret)).replace(/\D/g, "").length)
    el.value = next
    el.setSelectionRange(before, before)
    if (value === undefined) setInternal(next)
    if (next.length === 11) setTouched(true)
    onValueChange?.(next, parsePartitaIva(next))
  }

  let message: React.ReactNode = null
  if (status === "error") message = info.error ?? "Partita IVA non valida"
  else if (status === "valid") message = "Partita IVA valida"
  else if (current) message = `${current.length}/11 cifre`

  return (
    <div data-slot="input-partita-iva" className={cn("grid w-full gap-2", className)}>
      <div
        data-status={status}
        className={cn(
          "relative flex h-9 w-full items-center rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow,border-color] dark:bg-input/30",
          "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50",
          "data-[status=valid]:border-success/60 data-[status=valid]:focus-within:border-success data-[status=valid]:focus-within:ring-success/20",
          "data-[status=error]:border-destructive data-[status=error]:ring-[3px] data-[status=error]:ring-destructive/20 dark:data-[status=error]:ring-destructive/40",
          disabled && "pointer-events-none opacity-50"
        )}
      >
        {showPrefix && (
          <span
            aria-hidden="true"
            className="ml-1 flex h-7 shrink-0 select-none items-center rounded-[calc(var(--radius)-5px)] bg-muted px-2 font-mono text-xs font-medium text-muted-foreground"
          >
            IT
          </span>
        )}
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          maxLength={20}
          placeholder="01234567897"
          aria-invalid={status === "error" || undefined}
          aria-describedby={hideMessage ? undefined : msgId}
          disabled={disabled}
          value={current}
          onChange={handleChange}
          onBlur={(e) => {
            if (current) setTouched(true)
            onBlur?.(e)
          }}
          className={cn(
            "h-full w-full min-w-0 bg-transparent pr-9 font-mono text-base tracking-[0.08em] tabular-nums outline-none placeholder:text-muted-foreground/60 md:text-sm",
            showPrefix ? "pl-2" : "pl-3"
          )}
          {...props}
        />
        {status !== "idle" &&
          (status === "valid" ? (
            <CircleCheck aria-hidden="true" className="pointer-events-none absolute right-2.5 size-4 text-success motion-safe:animate-in" />
          ) : (
            <CircleAlert aria-hidden="true" className="pointer-events-none absolute right-2.5 size-4 text-destructive motion-safe:animate-in" />
          ))}
      </div>
      {!hideMessage && (
        <p
          id={msgId}
          aria-live="polite"
          className={cn(
            "min-h-4 text-xs leading-4",
            status === "error" ? "text-destructive" : status === "valid" ? "text-success" : "text-muted-foreground tabular-nums"
          )}
        >
          {message}
        </p>
      )}
    </div>
  )
}
