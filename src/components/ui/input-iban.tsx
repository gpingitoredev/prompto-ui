import * as React from "react"
import { CircleAlert, CircleCheck, ClipboardPaste, Landmark } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Dati e algoritmo (ISO 13616, mod-97) ───────────────────────── */

/** Paesi dell'area SEPA: [lunghezza IBAN, nome] */
export const SEPA_COUNTRIES: Record<string, [number, string]> = {
  AD: [24, "Andorra"], AL: [28, "Albania"], AT: [20, "Austria"], BE: [16, "Belgio"], BG: [22, "Bulgaria"],
  CH: [21, "Svizzera"], CY: [28, "Cipro"], CZ: [24, "Repubblica Ceca"], DE: [22, "Germania"], DK: [18, "Danimarca"],
  EE: [20, "Estonia"], ES: [24, "Spagna"], FI: [18, "Finlandia"], FR: [27, "Francia"], GB: [22, "Regno Unito"],
  GI: [23, "Gibilterra"], GR: [27, "Grecia"], HR: [21, "Croazia"], HU: [28, "Ungheria"], IE: [22, "Irlanda"],
  IS: [26, "Islanda"], IT: [27, "Italia"], LI: [21, "Liechtenstein"], LT: [20, "Lituania"], LU: [20, "Lussemburgo"],
  LV: [21, "Lettonia"], MC: [27, "Monaco"], MD: [24, "Moldavia"], ME: [22, "Montenegro"], MK: [19, "Macedonia del Nord"],
  MT: [31, "Malta"], NL: [18, "Paesi Bassi"], NO: [15, "Norvegia"], PL: [28, "Polonia"], PT: [25, "Portogallo"],
  RO: [24, "Romania"], SE: [24, "Svezia"], SI: [19, "Slovenia"], SK: [24, "Slovacchia"], SM: [27, "San Marino"],
  VA: [22, "Città del Vaticano"],
}

/** Alcuni codici ABI noti, per mostrare il nome della banca */
const BANCHE: Record<string, string> = {
  "03069": "Intesa Sanpaolo", "02008": "UniCredit", "05034": "Banco BPM", "01030": "Monte dei Paschi di Siena",
  "07601": "Poste Italiane", "03015": "FinecoBank", "05387": "BPER Banca", "06230": "Crédit Agricole Italia",
  "01005": "BNL BNP Paribas", "03032": "Credem", "03268": "Banca Sella", "05696": "Banca Popolare di Sondrio",
}

const MAX = 34
const isAlnum = (c: string) => /[A-Z0-9]/.test(c)

export function cleanIban(input: string) {
  const raw = input.toUpperCase().replace(/[^A-Z0-9]/g, "")
  const len = SEPA_COUNTRIES[raw.slice(0, 2)]?.[0] ?? MAX
  return raw.slice(0, len)
}

export function formatIban(clean: string) {
  return clean.replace(/(.{4})(?=.)/g, "$1 ")
}

/** Resto della divisione per 97 dell'IBAN riordinato (calcolato a blocchi, senza BigInt) */
export function ibanMod97(iban: string) {
  const rearranged = iban.slice(4) + iban.slice(0, 4)
  let rem = 0
  for (const ch of rearranged) {
    const code = ch >= "A" ? String(ch.charCodeAt(0) - 55) : ch
    for (const d of code) rem = (rem * 10 + Number(d)) % 97
  }
  return rem
}

export type IbanInfo = {
  valid: boolean
  error?: string
  incomplete?: boolean
  country?: string
  countryName?: string
  /** Lunghezza attesa per il paese */
  length?: number
  /** Solo per IBAN italiani e sammarinesi */
  cin?: string
  abi?: string
  cab?: string
  conto?: string
  banca?: string
}

export function parseIban(value: string): IbanInfo {
  const iban = cleanIban(value)
  if (!iban) return { valid: false, incomplete: true, error: "Inserisci l'IBAN" }
  if (!/^[A-Z]{1,2}$/.test(iban.slice(0, 2))) return { valid: false, error: "L'IBAN inizia con la sigla del paese (es. IT)" }
  if (iban.length < 2) return { valid: false, incomplete: true, error: "IBAN incompleto" }
  const country = iban.slice(0, 2)
  const entry = SEPA_COUNTRIES[country]
  if (!entry) return { valid: false, country, error: `"${country}" non è un paese dell'area SEPA` }
  const [length, countryName] = entry
  const base = { country, countryName, length }
  if (iban.length > 2 && !/^\d{1,2}$/.test(iban.slice(2, 4))) {
    return { ...base, valid: false, error: "Dopo la sigla del paese servono 2 cifre di controllo" }
  }
  const domestic = country === "IT" || country === "SM"
  if (domestic) {
    const bban = iban.slice(4)
    if (bban.length >= 1 && !/[A-Z]/.test(bban[0])) return { ...base, valid: false, error: "Il CIN (5º carattere) deve essere una lettera" }
    if (!/^\d*$/.test(bban.slice(1, 11))) return { ...base, valid: false, error: "ABI e CAB sono composti solo da cifre" }
  }
  if (iban.length < length) {
    return { ...base, valid: false, incomplete: true, error: `Un IBAN ${country === "IT" ? "italiano" : `di ${countryName}`} ha ${length} caratteri (ne mancano ${length - iban.length})` }
  }
  if (ibanMod97(iban) !== 1) return { ...base, valid: false, error: "Codice di controllo non valido: controlla di aver digitato bene" }
  if (domestic) {
    const abi = iban.slice(5, 10)
    return { ...base, valid: true, cin: iban[4], abi, cab: iban.slice(10, 15), conto: iban.slice(15), banca: BANCHE[abi] }
  }
  return { ...base, valid: true }
}

export function isValidIban(value: string) {
  return parseIban(value).valid
}

const flagOf = (cc: string) => String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))

/* ───────────────────────── Componente ───────────────────────── */

export interface InputIbanProps extends Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "maxLength"> {
  /** IBAN senza spazi */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, info: IbanInfo) => void
  /** Mostra il pulsante "Incolla" (usa l'API Clipboard) */
  showPaste?: boolean
  /** Per IBAN italiani mostra CIN, ABI, CAB e conto */
  showDetails?: boolean
  hideMessage?: boolean
  invalid?: boolean
}

export function InputIban({
  value,
  defaultValue = "",
  onValueChange,
  showPaste = true,
  showDetails = true,
  hideMessage = false,
  invalid,
  className,
  id,
  onBlur,
  disabled,
  ...props
}: InputIbanProps) {
  const [internal, setInternal] = React.useState(() => cleanIban(defaultValue))
  const [touched, setTouched] = React.useState(false)
  const [pasteError, setPasteError] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const autoId = React.useId()
  const inputId = id ?? autoId
  const msgId = `${inputId}-messaggio`
  const current = value !== undefined ? cleanIban(value) : internal
  const info = React.useMemo(() => parseIban(current), [current])
  const country = current.length >= 2 && SEPA_COUNTRIES[current.slice(0, 2)] ? current.slice(0, 2) : null

  const showError = invalid || (!!current && !info.valid && (!info.incomplete || touched))
  const status: "idle" | "valid" | "error" = showError ? "error" : info.valid ? "valid" : "idle"

  const commit = (next: string) => {
    const nextInfo = parseIban(next)
    if (value === undefined) setInternal(next)
    if (nextInfo.length && next.length >= nextInfo.length) setTouched(true)
    setPasteError(null)
    onValueChange?.(next, nextInfo)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = e.target
    let raw = el.value
    let caret = el.selectionStart ?? raw.length
    const prevFormatted = formatIban(current)
    // Backspace su uno spazio: elimina il carattere che lo precede
    if ((e.nativeEvent as InputEvent).inputType === "deleteContentBackward" && raw.length === prevFormatted.length - 1 && cleanIban(raw) === current && caret > 0) {
      raw = raw.slice(0, caret - 1) + raw.slice(caret)
      caret -= 1
    }
    const count = raw.slice(0, caret).toUpperCase().replace(/[^A-Z0-9]/g, "").length
    const next = cleanIban(raw)
    const formatted = formatIban(next)
    let pos = 0
    for (let seen = 0; pos < formatted.length && seen < Math.min(count, next.length); pos++) {
      if (isAlnum(formatted[pos])) seen++
    }
    el.value = formatted
    el.setSelectionRange(pos, pos)
    commit(next)
  }

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      const next = cleanIban(text)
      if (!next) {
        setPasteError("Negli appunti non c'è un IBAN")
        return
      }
      commit(next)
      setTouched(true)
      inputRef.current?.focus()
    } catch {
      setPasteError("Non è possibile leggere gli appunti: incolla con Ctrl+V / ⌘V")
    }
  }

  let message: React.ReactNode = null
  if (pasteError) message = pasteError
  else if (status === "error") message = info.error ?? "IBAN non valido"
  else if (status === "valid") message = `IBAN valido · ${info.countryName}${info.banca ? ` · ${info.banca}` : ""}`
  else if (current && info.length) message = `${current.length}/${info.length} caratteri · ${info.countryName}`

  const tone = pasteError || status === "error" ? "error" : status

  return (
    <div data-slot="input-iban" className={cn("grid w-full gap-2", className)}>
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
        <span aria-hidden="true" className="flex w-9 shrink-0 items-center justify-center text-base leading-none">
          {country ? (
            <span key={country} className="motion-safe:animate-in">{flagOf(country)}</span>
          ) : (
            <Landmark className="size-4 text-muted-foreground" />
          )}
        </span>
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          maxLength={48}
          placeholder="IT60 X054 2811 1010 0000 0123 456"
          aria-invalid={status === "error" || undefined}
          aria-describedby={hideMessage ? undefined : msgId}
          disabled={disabled}
          value={formatIban(current)}
          onChange={handleChange}
          onBlur={(e) => {
            if (current) setTouched(true)
            onBlur?.(e)
          }}
          className="h-full w-full min-w-0 bg-transparent pr-2 font-mono text-base tracking-wide uppercase tabular-nums outline-none placeholder:text-muted-foreground/60 md:text-sm"
          {...props}
        />
        {status !== "idle" &&
          (status === "valid" ? (
            <CircleCheck aria-hidden="true" className="pointer-events-none mr-1.5 size-4 shrink-0 text-success motion-safe:animate-in" />
          ) : (
            <CircleAlert aria-hidden="true" className="pointer-events-none mr-1.5 size-4 shrink-0 text-destructive motion-safe:animate-in" />
          ))}
        {showPaste && (
          <button
            type="button"
            onClick={paste}
            disabled={disabled}
            className={cn(
              "mr-1 inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[calc(var(--radius)-5px)] px-2 text-xs font-medium text-muted-foreground transition-colors outline-none",
              "hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            )}
          >
            <ClipboardPaste className="size-3.5" aria-hidden="true" />
            <span className="max-sm:sr-only">Incolla</span>
          </button>
        )}
      </div>
      {!hideMessage && (
        <p
          id={msgId}
          aria-live="polite"
          className={cn(
            "min-h-4 text-xs leading-4",
            tone === "error" ? "text-destructive" : tone === "valid" ? "text-success" : "text-muted-foreground tabular-nums"
          )}
        >
          {message}
        </p>
      )}
      {showDetails && info.valid && info.abi && (
        <dl className="grid grid-cols-[auto_auto_auto_minmax(0,1fr)] overflow-hidden rounded-md border text-xs motion-safe:animate-in" aria-label="Coordinate bancarie">
          {[
            ["CIN", info.cin],
            ["ABI", info.abi],
            ["CAB", info.cab],
            ["Conto", info.conto],
          ].map(([k, v], i) => (
            <div key={k} className={cn("grid gap-0.5 bg-muted/30 px-2.5 py-2", i > 0 && "border-l", k === "Conto" && "min-w-0")}>
              <dt className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">{k}</dt>
              <dd className="truncate font-mono tabular-nums" title={v}>{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
