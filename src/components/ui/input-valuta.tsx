import * as React from "react"
import { CircleAlert, CircleCheck } from "lucide-react"
import { cn } from "@/lib/utils"

const fieldKeyframes = `@keyframes prompto-field-in{from{opacity:0;transform:translateY(-2px) scale(.96)}to{opacity:1;transform:none}}`

/* ───────────────────────── Formattazione it-IT ───────────────────────── */

const MAX_INT_DIGITS = 12
const isSig = (c: string) => (c >= "0" && c <= "9") || c === ","

const group = (int: string) => int.replace(/\B(?=(\d{3})+(?!\d))/g, ".")

/** Formatta un numero come importo italiano: 1234.5 → "1.234,50" */
export function formatEuro(n: number, cents = true) {
  const fixed = Math.abs(n).toFixed(cents ? 2 : 0)
  const [int, dec] = fixed.split(".")
  return `${n < 0 ? "-" : ""}${group(int)}${dec ? `,${dec}` : ""}`
}

/** Normalizza il testo digitato mantenendo la formattazione italiana parziale (es. "1.234,5") */
function formatTyping(raw: string, cents: boolean) {
  let s = raw.replace(/[^\d,]/g, "")
  if (!cents) s = s.replace(/,/g, "")
  const comma = s.indexOf(",")
  let int = comma === -1 ? s : s.slice(0, comma)
  let dec = comma === -1 ? null : s.slice(comma + 1).replace(/,/g, "").slice(0, 2)
  int = int.replace(/^0+(?=\d)/, "").slice(0, MAX_INT_DIGITS)
  if (dec !== null && int === "") int = "0"
  return group(int) + (dec !== null ? `,${dec}` : "")
}

/** "1.234,56" → 1234.56 ; "" → null */
export function parseEuro(text: string): number | null {
  const s = text.replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, "")
  if (!s || s === ".") return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

/** Normalizza un testo incollato: accetta "1.234,56 €", "1234.56", "€ 1 234,56" */
function normalizePasted(text: string) {
  const t = text.replace(/[€\s ]|EUR/gi, "")
  // Formato anglosassone (punto come decimale, nessuna virgola)
  if (!t.includes(",") && /^\d+(\.\d{3})*\.\d{1,2}$|^\d+\.\d{1,2}$/.test(t) && !/^\d{1,3}(\.\d{3})+$/.test(t)) {
    const i = t.lastIndexOf(".")
    return t.slice(0, i).replace(/\./g, "") + "," + t.slice(i + 1)
  }
  if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(t)) return t.replace(/,/g, "").replace(".", ",")
  return t
}

/* ───────────────────────── Componente ───────────────────────── */

export interface InputValutaProps
  extends Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "min" | "max"> {
  value?: number | null
  defaultValue?: number | null
  /** Valore numerico (in euro, es. 1234.56) oppure null se vuoto */
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  /** Consente i centesimi (default true). Se false accetta solo euro interi */
  cents?: boolean
  /** Simbolo mostrato a destra */
  symbol?: string
  hideMessage?: boolean
  invalid?: boolean
  /** Testo d'aiuto mostrato quando non ci sono errori */
  description?: React.ReactNode
}

export function InputValuta({
  value,
  defaultValue = null,
  onValueChange,
  min,
  max,
  cents = true,
  symbol = "€",
  hideMessage = false,
  invalid,
  description,
  className,
  id,
  onBlur,
  onPaste,
  disabled,
  placeholder,
  ...props
}: InputValutaProps) {
  const initial = value !== undefined ? value : defaultValue
  const [text, setText] = React.useState(() => (initial == null ? "" : formatEuro(initial, cents)))
  const [touched, setTouched] = React.useState(false)
  const autoId = React.useId()
  const inputId = id ?? autoId
  const msgId = `${inputId}-messaggio`
  const amount = parseEuro(text)

  // Valore controllato modificato dall'esterno: riallinea il testo
  React.useEffect(() => {
    if (value === undefined) return
    if (value === null ? amount !== null : amount === null || Math.abs(amount - value) > 1e-9) {
      setText(value == null ? "" : formatEuro(value, cents))
    }
  }, [value, cents])

  let error: string | null = null
  if (amount !== null && max !== undefined && amount > max) error = `L'importo massimo è ${formatEuro(max, cents)} ${symbol}`
  else if (amount !== null && min !== undefined && amount < min && touched) error = `L'importo minimo è ${formatEuro(min, cents)} ${symbol}`
  const status: "idle" | "valid" | "error" = invalid || error ? "error" : amount !== null && touched ? "valid" : "idle"

  const apply = (el: HTMLInputElement, raw: string, caret: number) => {
    const count = raw.slice(0, caret).split("").filter(isSig).length
    const next = formatTyping(raw, cents)
    let pos = 0
    for (let seen = 0; pos < next.length && seen < count; pos++) if (isSig(next[pos])) seen++
    el.value = next
    el.setSelectionRange(pos, pos)
    setText(next)
    const n = parseEuro(next)
    if (n !== amount) onValueChange?.(n)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = e.target
    const ne = e.nativeEvent as InputEvent
    let raw = el.value
    let caret = el.selectionStart ?? raw.length
    // Il punto (anche del tastierino numerico) diventa la virgola decimale
    if (ne.inputType === "insertText" && ne.data === "." && cents && !text.includes(",")) {
      raw = raw.slice(0, caret - 1) + "," + raw.slice(caret)
    }
    // Backspace su un separatore delle migliaia: elimina la cifra che lo precede
    if (ne.inputType === "deleteContentBackward" && raw.length === text.length - 1 && raw.replace(/\./g, "") === text.replace(/\./g, "") && caret > 0) {
      raw = raw.slice(0, caret - 1) + raw.slice(caret)
      caret -= 1
    }
    apply(el, raw, caret)
  }

  let message: React.ReactNode = description ?? null
  if (status === "error") message = error ?? "Importo non valido"

  return (
    <div data-slot="input-valuta" className={cn("grid w-full gap-2", className)}>
      <style href="prompto-field-in" precedence="prompto">
        {fieldKeyframes}
      </style>
      <div
        data-status={status}
        className={cn(
          "group/valuta relative flex h-10 w-full items-center rounded-[10px] bg-muted/55 shadow-[inset_0_0_0_1px_var(--border)] transition-[background-color,box-shadow] duration-150 hover:bg-muted/80 dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35",
          "focus-within:bg-background focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:focus-within:bg-input/15 dark:focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
          "data-[status=valid]:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--success)_65%,transparent)] dark:data-[status=valid]:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--success)_65%,transparent)] data-[status=valid]:focus-within:shadow-[inset_0_0_0_1px_var(--success),0_0_0_4px_color-mix(in_oklch,var(--success)_16%,transparent)] dark:data-[status=valid]:focus-within:shadow-[inset_0_0_0_1px_var(--success),0_0_0_4px_color-mix(in_oklch,var(--success)_16%,transparent)]",
          "data-[status=error]:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)] dark:data-[status=error]:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)]",
          disabled && "pointer-events-none opacity-50"
        )}
      >
        <span aria-hidden="true" className="flex w-9 shrink-0 items-center justify-center">
          {status === "valid" && <CircleCheck className="size-4 text-[color-mix(in_oklch,var(--success)_85%,var(--foreground))] dark:text-success motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]" />}
          {status === "error" && <CircleAlert className="size-4 text-destructive motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]" />}
        </span>
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder ?? (cents ? "0,00" : "0")}
          aria-invalid={status === "error" || undefined}
          aria-describedby={hideMessage ? undefined : msgId}
          disabled={disabled}
          value={text}
          onChange={handleChange}
          onPaste={(e) => {
            onPaste?.(e)
            if (e.defaultPrevented) return
            e.preventDefault()
            const el = e.currentTarget
            const pasted = normalizePasted(e.clipboardData.getData("text"))
            const start = el.selectionStart ?? text.length
            const end = el.selectionEnd ?? text.length
            apply(el, text.slice(0, start) + pasted + text.slice(end), start + pasted.length)
          }}
          onBlur={(e) => {
            setTouched(true)
            const n = parseEuro(text)
            setText(n === null ? "" : formatEuro(n, cents))
            onBlur?.(e)
          }}
          className="h-full w-full min-w-0 bg-transparent text-right text-base font-semibold tracking-[-0.01em] tabular-nums outline-none placeholder:font-normal placeholder:text-muted-foreground/50 disabled:cursor-not-allowed md:text-[15px]"
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            "mr-1.5 ml-2 flex h-7 min-w-7 select-none items-center justify-center rounded-[7px] bg-background px-2 text-[13px] font-semibold text-muted-foreground",
            "shadow-[0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.03),0_1px_2px_rgb(0_0_0/0.05)] transition-colors duration-150 dark:bg-input/40 dark:shadow-[0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.05)]",
            "group-focus-within/valuta:text-brand"
          )}
        >
          {symbol}
        </span>
      </div>
      {!hideMessage && (
        <p
          id={msgId}
          aria-live="polite"
          className={cn("min-h-4 text-xs leading-4", status === "error" ? "font-medium text-destructive" : "text-muted-foreground")}
        >
          {message}
        </p>
      )}
    </div>
  )
}
