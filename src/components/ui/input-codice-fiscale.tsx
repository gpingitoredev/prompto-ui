import * as React from "react"
import { CalendarDays, CircleAlert, CircleCheck, MapPin, Mars, Venus } from "lucide-react"
import { cn } from "@/lib/utils"

const fieldKeyframes = `@keyframes prompto-field-in{from{opacity:0;transform:translateY(-2px) scale(.96)}to{opacity:1;transform:none}}`

/* ───────────────────────── Algoritmo (DM 23/12/1976) ───────────────────────── */

const ODD: Record<string, number> = {
  0: 1, 1: 0, 2: 5, 3: 7, 4: 9, 5: 13, 6: 15, 7: 17, 8: 19, 9: 21,
  A: 1, B: 0, C: 5, D: 7, E: 9, F: 13, G: 15, H: 17, I: 19, J: 21, K: 2, L: 4, M: 18,
  N: 20, O: 11, P: 3, Q: 6, R: 8, S: 12, T: 14, U: 16, V: 10, W: 22, X: 25, Y: 24, Z: 23,
}
const MONTHS = "ABCDEHLMPRST"
/** Lettere che sostituiscono le cifre 0-9 nei codici omocodici */
const OMOCODE = "LMNPQRSTUV"
/** Posizioni (0-based) che contengono cifre, eventualmente sostituite per omocodia */
const NUMERIC_POS = [6, 7, 9, 10, 12, 13, 14]

const SEGMENTS = [
  { label: "Cognome", from: 0, to: 3 },
  { label: "Nome", from: 3, to: 6 },
  { label: "Anno", from: 6, to: 8 },
  { label: "Mese", from: 8, to: 9 },
  { label: "Giorno e sesso", from: 9, to: 11 },
  { label: "Comune", from: 11, to: 15 },
  { label: "Controllo", from: 15, to: 16 },
] as const

/** Principali codici catastali (Belfiore) per mostrare il comune di nascita */
const COMUNI: Record<string, string> = {
  H501: "Roma", F205: "Milano", F839: "Napoli", L219: "Torino", G273: "Palermo", D969: "Genova", A944: "Bologna",
  D612: "Firenze", A662: "Bari", C351: "Catania", L736: "Venezia", L781: "Verona", F158: "Messina", G224: "Padova",
  L424: "Trieste", B157: "Brescia", G337: "Parma", B354: "Cagliari",
}

const isLetter = (c: string) => c >= "A" && c <= "Z"
const isDigit = (c: string) => c >= "0" && c <= "9"
const decodeDigit = (c: string) => (isDigit(c) ? c : String(OMOCODE.indexOf(c)))

export function cleanCodiceFiscale(input: string) {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16)
}

/** Carattere di controllo calcolato sui primi 15 caratteri */
export function controlCharCodiceFiscale(first15: string) {
  let sum = 0
  for (let i = 0; i < 15; i++) {
    const c = first15[i]
    // posizioni dispari (1ª, 3ª, ...) = indice pari
    sum += i % 2 === 0 ? ODD[c] : isDigit(c) ? Number(c) : c.charCodeAt(0) - 65
  }
  return String.fromCharCode(65 + (sum % 26))
}

function charError(c: string, i: number): string | null {
  if (NUMERIC_POS.includes(i)) {
    return isDigit(c) || OMOCODE.includes(c) ? null : `Al carattere ${i + 1} è attesa una cifra`
  }
  if (i === 8) return MONTHS.includes(c) ? null : `Al carattere 9 è attesa la lettera del mese (${MONTHS.split("").join(", ")})`
  return isLetter(c) ? null : `Al carattere ${i + 1} è attesa una lettera`
}

export type CodiceFiscaleInfo = {
  valid: boolean
  /** Messaggio d'errore in italiano, se non valido */
  error?: string
  /** true se il codice è ancora incompleto ma corretto fino a qui */
  incomplete?: boolean
  sesso?: "M" | "F"
  dataNascita?: Date
  codiceCatastale?: string
  /** Nome del comune se il codice è tra quelli noti */
  comune?: string
  /** Nato all'estero (codice catastale che inizia per Z) */
  estero?: boolean
  omocodia?: boolean
}

export function parseCodiceFiscale(value: string): CodiceFiscaleInfo {
  const cf = cleanCodiceFiscale(value)
  for (let i = 0; i < cf.length; i++) {
    const err = charError(cf[i], i)
    if (err) return { valid: false, error: err }
  }
  if (cf.length < 16) return { valid: false, incomplete: true, error: "Il codice fiscale deve avere 16 caratteri" }

  const decoded = cf.split("").map((c, i) => (NUMERIC_POS.includes(i) ? decodeDigit(c) : c)).join("")
  const omocodia = decoded !== cf

  const yy = Number(decoded.slice(6, 8))
  const month = MONTHS.indexOf(cf[8])
  let day = Number(decoded.slice(9, 11))
  const sesso: "M" | "F" = day > 40 ? "F" : "M"
  if (day > 40) day -= 40
  const now = new Date()
  const year = yy > now.getFullYear() % 100 ? 1900 + yy : 2000 + yy
  const date = new Date(year, month, day)
  if (day < 1 || date.getMonth() !== month || date.getDate() !== day) {
    return { valid: false, error: "La data di nascita indicata nel codice non esiste" }
  }
  if (controlCharCodiceFiscale(cf.slice(0, 15)) !== cf[15]) {
    return { valid: false, error: "Il carattere di controllo non corrisponde: verifica di aver digitato bene" }
  }
  const codiceCatastale = cf[11] + decoded.slice(12, 15)
  return {
    valid: true,
    sesso,
    dataNascita: date,
    codiceCatastale,
    comune: COMUNI[codiceCatastale],
    estero: codiceCatastale[0] === "Z",
    omocodia,
  }
}

export function isValidCodiceFiscale(value: string) {
  return parseCodiceFiscale(value).valid
}

/* ───────────────────────── Componente ───────────────────────── */

export interface InputCodiceFiscaleProps
  extends Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "maxLength"> {
  value?: string
  defaultValue?: string
  /** Riceve il codice pulito (maiuscolo, senza spazi) e il risultato della validazione */
  onValueChange?: (value: string, info: CodiceFiscaleInfo) => void
  /** Mostra sesso, data e luogo di nascita estratti dal codice valido */
  showDetails?: boolean
  /** Mostra la barra con le 7 parti del codice */
  showStructure?: boolean
  /** Nasconde i messaggi sotto il campo (gestiscili tu con onValueChange) */
  hideMessage?: boolean
  /** Forza lo stato d'errore (es. errore lato server) */
  invalid?: boolean
}

export function InputCodiceFiscale({
  value,
  defaultValue = "",
  onValueChange,
  showDetails = false,
  showStructure = true,
  hideMessage = false,
  invalid,
  className,
  id,
  onBlur,
  onFocus,
  disabled,
  ...props
}: InputCodiceFiscaleProps) {
  const [internal, setInternal] = React.useState(() => cleanCodiceFiscale(defaultValue))
  const [touched, setTouched] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const autoId = React.useId()
  const inputId = id ?? autoId
  const msgId = `${inputId}-messaggio`
  const current = value !== undefined ? cleanCodiceFiscale(value) : internal
  const info = React.useMemo(() => parseCodiceFiscale(current), [current])

  const showError = invalid || (!!current && !info.valid && (!info.incomplete || touched))
  const status: "idle" | "valid" | "error" = showError ? "error" : info.valid ? "valid" : "idle"
  const segment = SEGMENTS.find((s) => current.length < s.to) ?? SEGMENTS[SEGMENTS.length - 1]

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = e.target
    const caret = el.selectionStart ?? el.value.length
    const full = el.value.toUpperCase().replace(/[^A-Z0-9]/g, "")
    // Campo già pieno: ignora i caratteri in più invece di troncare la coda
    if (full.length > 16 && current.length === 16) {
      el.value = current
      el.setSelectionRange(Math.max(0, caret - 1), Math.max(0, caret - 1))
      return
    }
    const before = cleanCodiceFiscale(el.value.slice(0, caret)).length
    const next = cleanCodiceFiscale(el.value)
    // Aggiorna subito il DOM e il cursore: niente salti anche se il valore non cambia
    el.value = next
    el.setSelectionRange(Math.min(before, next.length), Math.min(before, next.length))
    if (value === undefined) setInternal(next)
    if (next.length === 16) setTouched(true)
    onValueChange?.(next, parseCodiceFiscale(next))
  }

  let message: React.ReactNode = null
  if (status === "error") message = info.error ?? "Codice fiscale non valido"
  else if (status === "valid") message = "Codice fiscale valido"
  else if (current && focused) message = `${current.length}/16 · ${segment.label}`

  return (
    <div data-slot="input-codice-fiscale" className={cn("grid w-full gap-2", className)}>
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
        <input
          id={inputId}
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          maxLength={24}
          placeholder="RSSMRA85T10A562S"
          aria-invalid={status === "error" || undefined}
          aria-describedby={hideMessage ? undefined : msgId}
          disabled={disabled}
          value={current}
          onChange={handleChange}
          onFocus={(e) => {
            setFocused(true)
            onFocus?.(e)
          }}
          onBlur={(e) => {
            setFocused(false)
            if (current) setTouched(true)
            onBlur?.(e)
          }}
          className="h-full w-full min-w-0 bg-transparent pr-9 pl-3.5 font-mono text-base tracking-[0.08em] uppercase outline-none placeholder:tracking-[0.08em] placeholder:text-muted-foreground/50 placeholder:normal-case disabled:cursor-not-allowed md:text-sm"
          {...props}
        />
        <StatusIcon status={status} />
      </div>

      {showStructure && (
        <div aria-hidden="true" className="flex gap-1">
          {SEGMENTS.map((s) => {
            const filled = Math.max(0, Math.min(current.length, s.to) - s.from)
            const size = s.to - s.from
            const active = focused && s === segment && current.length < 16
            return (
              <div key={s.label} title={s.label} className="h-1.5 overflow-hidden rounded-full bg-muted shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/50" style={{ flexGrow: size, flexBasis: 0 }}>
                <div
                  className={cn(
                    "h-full rounded-full transition-[width,background-color] duration-200 ease-out motion-reduce:transition-none",
                    status === "error" ? "bg-destructive" : status === "valid" ? "bg-success" : active ? "bg-brand shadow-[0_0_8px_-1px_var(--brand)]" : "bg-brand/45 dark:bg-brand/55"
                  )}
                  style={{ width: `${(filled / size) * 100}%` }}
                />
              </div>
            )
          })}
        </div>
      )}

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

      {showDetails && info.valid && <CodiceFiscaleDetails info={info} />}
    </div>
  )
}

function StatusIcon({ status }: { status: "idle" | "valid" | "error" }) {
  if (status === "idle") return null
  const Icon = status === "valid" ? CircleCheck : CircleAlert
  return (
    <Icon
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute right-3 size-4 motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]",
        status === "valid" ? "text-success" : "text-destructive"
      )}
    />
  )
}

const dateFmt = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric" })

function age(d: Date) {
  const now = new Date()
  let a = now.getFullYear() - d.getFullYear()
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) a--
  return a
}

function CodiceFiscaleDetails({ info }: { info: CodiceFiscaleInfo }) {
  const chip = "inline-flex h-7 items-center gap-1.5 rounded-full bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] dark:bg-input/30 dark:shadow-[0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)] [&_svg]:size-3.5 [&_svg]:text-brand"
  const luogo = info.estero
    ? `Nato/a all'estero (${info.codiceCatastale})`
    : info.comune
      ? `${info.comune} (${info.codiceCatastale})`
      : `Codice comune ${info.codiceCatastale}`
  return (
    <div className="flex flex-wrap gap-1.5 motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]" aria-label="Dati estratti dal codice fiscale">
      <span className={chip}>
        {info.sesso === "F" ? <Venus aria-hidden="true" /> : <Mars aria-hidden="true" />}
        {info.sesso === "F" ? "Donna" : "Uomo"}
      </span>
      {info.dataNascita && (
        <span className={chip}>
          <CalendarDays aria-hidden="true" />
          {dateFmt.format(info.dataNascita)}
          <span className="text-muted-foreground">· {age(info.dataNascita)} anni</span>
        </span>
      )}
      <span className={chip}>
        <MapPin aria-hidden="true" />
        {luogo}
      </span>
      {info.omocodia && (
        <span className={cn(chip, "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_22%,transparent)] dark:bg-brand/15 dark:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_30%,transparent)]")} title="Codice modificato per evitare duplicati: alcune cifre sono sostituite da lettere">
          Omocodia
        </span>
      )}
    </div>
  )
}
