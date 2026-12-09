import * as React from "react"
import { CircleAlert, CircleCheck } from "lucide-react"
import { cn } from "@/lib/utils"

const fieldKeyframes = `@keyframes prompto-field-in{from{opacity:0;transform:translateY(-2px) scale(.96)}to{opacity:1;transform:none}}`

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
      <style href="prompto-field-in" precedence="prompto">
        {fieldKeyframes}
      </style>
      <div
        data-status={status}
        className={cn(
          "group/piva relative flex h-10 w-full items-center rounded-[10px] bg-muted/55 shadow-[inset_0_0_0_1px_var(--border)] transition-[background-color,box-shadow] duration-150 hover:bg-muted/80 dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35",
          "focus-within:bg-background focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:focus-within:bg-input/15 dark:focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
          "data-[status=valid]:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--success)_65%,transparent)] dark:data-[status=valid]:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--success)_65%,transparent)] data-[status=valid]:focus-within:shadow-[inset_0_0_0_1px_var(--success),0_0_0_4px_color-mix(in_oklch,var(--success)_16%,transparent)] dark:data-[status=valid]:focus-within:shadow-[inset_0_0_0_1px_var(--success),0_0_0_4px_color-mix(in_oklch,var(--success)_16%,transparent)]",
          "data-[status=error]:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)] dark:data-[status=error]:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)]",
          disabled && "pointer-events-none opacity-50"
        )}
      >
        {showPrefix && (
          <span
            aria-hidden="true"
            className="ml-1.5 flex h-7 shrink-0 select-none items-center rounded-[7px] bg-background px-2 font-mono text-[11px] font-semibold tracking-wider text-foreground/70 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] transition-colors duration-150 group-focus-within/piva:text-brand dark:bg-input/40 dark:shadow-[0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.05)]"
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
            "h-full w-full min-w-0 bg-transparent pr-9 font-mono text-base tracking-[0.08em] tabular-nums outline-none placeholder:text-muted-foreground/50 disabled:cursor-not-allowed md:text-sm",
            showPrefix ? "pl-2" : "pl-3.5"
          )}
          {...props}
        />
        {status === "idle" && current.length > 0 && <ProgressRing value={current.length / 11} />}
        {status !== "idle" &&
          (status === "valid" ? (
            <CircleCheck aria-hidden="true" className="pointer-events-none absolute right-2.5 size-4 text-success motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]" />
          ) : (
            <CircleAlert aria-hidden="true" className="pointer-events-none absolute right-2.5 size-4 text-destructive motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]" />
          ))}
      </div>
      {!hideMessage && (
        <p
          id={msgId}
          aria-live="polite"
          className={cn(
            "min-h-4 text-xs leading-4",
            status === "error" ? "font-medium text-destructive" : status === "valid" ? "font-medium text-[color-mix(in_oklch,var(--success)_80%,var(--foreground))] dark:text-success" : "text-muted-foreground tabular-nums"
          )}
        >
          {message}
        </p>
      )}
    </div>
  )
}

/** Piccolo anello di avanzamento (cifre inserite su 11) */
function ProgressRing({ value }: { value: number }) {
  const r = 6
  const c = 2 * Math.PI * r
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="pointer-events-none absolute right-2.5 size-4 -rotate-90">
      <circle cx="8" cy="8" r={r} fill="none" strokeWidth="2" className="stroke-border" />
      <circle
        cx="8"
        cy="8"
        r={r}
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value)}
        className="stroke-brand transition-[stroke-dashoffset] duration-200 ease-out motion-reduce:transition-none"
      />
    </svg>
  )
}
