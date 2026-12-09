import * as React from "react"
import { CircleAlert, CircleCheck, MapPin, TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"

const fieldKeyframes = `@keyframes prompto-field-in{from{opacity:0;transform:translateY(-2px) scale(.96)}to{opacity:1;transform:none}}`
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select"

/* ───────────────────────── Dati ───────────────────────── */

/** Le 107 sigle automobilistiche delle province e città metropolitane italiane */
export const PROVINCE: [string, string][] = [
  ["AG", "Agrigento"], ["AL", "Alessandria"], ["AN", "Ancona"], ["AO", "Aosta"], ["AP", "Ascoli Piceno"], ["AQ", "L'Aquila"],
  ["AR", "Arezzo"], ["AT", "Asti"], ["AV", "Avellino"], ["BA", "Bari"], ["BG", "Bergamo"], ["BI", "Biella"], ["BL", "Belluno"],
  ["BN", "Benevento"], ["BO", "Bologna"], ["BR", "Brindisi"], ["BS", "Brescia"], ["BT", "Barletta-Andria-Trani"], ["BZ", "Bolzano"],
  ["CA", "Cagliari"], ["CB", "Campobasso"], ["CE", "Caserta"], ["CH", "Chieti"], ["CL", "Caltanissetta"], ["CN", "Cuneo"],
  ["CO", "Como"], ["CR", "Cremona"], ["CS", "Cosenza"], ["CT", "Catania"], ["CZ", "Catanzaro"], ["EN", "Enna"],
  ["FC", "Forlì-Cesena"], ["FE", "Ferrara"], ["FG", "Foggia"], ["FI", "Firenze"], ["FM", "Fermo"], ["FR", "Frosinone"],
  ["GE", "Genova"], ["GO", "Gorizia"], ["GR", "Grosseto"], ["IM", "Imperia"], ["IS", "Isernia"], ["KR", "Crotone"],
  ["LC", "Lecco"], ["LE", "Lecce"], ["LI", "Livorno"], ["LO", "Lodi"], ["LT", "Latina"], ["LU", "Lucca"],
  ["MB", "Monza e Brianza"], ["MC", "Macerata"], ["ME", "Messina"], ["MI", "Milano"], ["MN", "Mantova"], ["MO", "Modena"],
  ["MS", "Massa-Carrara"], ["MT", "Matera"], ["NA", "Napoli"], ["NO", "Novara"], ["NU", "Nuoro"], ["OR", "Oristano"],
  ["PA", "Palermo"], ["PC", "Piacenza"], ["PD", "Padova"], ["PE", "Pescara"], ["PG", "Perugia"], ["PI", "Pisa"],
  ["PN", "Pordenone"], ["PO", "Prato"], ["PR", "Parma"], ["PT", "Pistoia"], ["PU", "Pesaro e Urbino"], ["PV", "Pavia"],
  ["PZ", "Potenza"], ["RA", "Ravenna"], ["RC", "Reggio Calabria"], ["RE", "Reggio Emilia"], ["RG", "Ragusa"], ["RI", "Rieti"],
  ["RM", "Roma"], ["RN", "Rimini"], ["RO", "Rovigo"], ["SA", "Salerno"], ["SI", "Siena"], ["SO", "Sondrio"],
  ["SP", "La Spezia"], ["SR", "Siracusa"], ["SS", "Sassari"], ["SU", "Sud Sardegna"], ["SV", "Savona"], ["TA", "Taranto"],
  ["TE", "Teramo"], ["TN", "Trento"], ["TO", "Torino"], ["TP", "Trapani"], ["TR", "Terni"], ["TS", "Trieste"],
  ["TV", "Treviso"], ["UD", "Udine"], ["VA", "Varese"], ["VB", "Verbano-Cusio-Ossola"], ["VC", "Vercelli"], ["VE", "Venezia"],
  ["VI", "Vicenza"], ["VR", "Verona"], ["VT", "Viterbo"], ["VV", "Vibo Valentia"],
]

/** Principali città: [comune, sigla provincia, CAP unico oppure prefisso dei CAP cittadini] */
export const CITTA: [string, string, string][] = [
  ["Roma", "RM", "001"], ["Milano", "MI", "201"], ["Napoli", "NA", "801"], ["Torino", "TO", "101"], ["Palermo", "PA", "901"],
  ["Genova", "GE", "161"], ["Bologna", "BO", "401"], ["Firenze", "FI", "501"], ["Bari", "BA", "701"], ["Catania", "CT", "951"],
  ["Venezia", "VE", "301"], ["Verona", "VR", "371"], ["Messina", "ME", "981"], ["Padova", "PD", "351"], ["Trieste", "TS", "341"],
  ["Brescia", "BS", "251"], ["Parma", "PR", "431"], ["Taranto", "TA", "741"], ["Prato", "PO", "59100"], ["Modena", "MO", "411"],
  ["Reggio Calabria", "RC", "891"], ["Reggio Emilia", "RE", "421"], ["Perugia", "PG", "061"], ["Ravenna", "RA", "481"],
  ["Livorno", "LI", "571"], ["Cagliari", "CA", "091"], ["Foggia", "FG", "711"], ["Rimini", "RN", "479"], ["Salerno", "SA", "841"],
  ["Ferrara", "FE", "441"], ["Sassari", "SS", "07100"], ["Latina", "LT", "04100"], ["Monza", "MB", "20900"], ["Siracusa", "SR", "96100"],
  ["Pescara", "PE", "651"], ["Bergamo", "BG", "241"], ["Trento", "TN", "381"], ["Vicenza", "VI", "36100"], ["Bolzano", "BZ", "39100"],
  ["Novara", "NO", "28100"], ["Piacenza", "PC", "291"], ["Ancona", "AN", "601"], ["Lecce", "LE", "73100"], ["Udine", "UD", "33100"],
  ["Como", "CO", "22100"], ["Pisa", "PI", "561"], ["L'Aquila", "AQ", "67100"], ["Potenza", "PZ", "85100"], ["Campobasso", "CB", "86100"],
  ["Aosta", "AO", "11100"],
]

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’`]/g, "'").toLowerCase().trim()
const findCitta = (comune: string) => CITTA.find(([c]) => norm(c) === norm(comune))

/* ───────────────────────── Validazione ───────────────────────── */

export type Indirizzo = { via: string; civico: string; cap: string; comune: string; provincia: string }
export type IndirizzoErrori = Partial<Record<keyof Indirizzo, string>>

const CIVICO = /^(\d{1,5}\s*[a-z]?(\s*\/\s*[a-z0-9]{1,3})?(\s+(bis|ter|quater))?|snc)$/i

export function validateIndirizzo(v: Indirizzo): { valid: boolean; errors: IndirizzoErrori; warning?: string } {
  const errors: IndirizzoErrori = {}
  if (v.via.trim().length < 3) errors.via = "Inserisci via, viale o piazza"
  if (!v.civico.trim()) errors.civico = "Inserisci il civico"
  else if (!CIVICO.test(v.civico.trim())) errors.civico = "Es. 12, 12/A, 7 bis o SNC"
  if (!/^\d{5}$/.test(v.cap)) errors.cap = v.cap ? "Il CAP ha 5 cifre" : "Inserisci il CAP"
  if (!v.comune.trim()) errors.comune = "Inserisci il comune"
  if (!v.provincia) errors.provincia = "Scegli la provincia"
  else if (!PROVINCE.some(([s]) => s === v.provincia)) errors.provincia = "Sigla non valida"

  let warning: string | undefined
  const citta = findCitta(v.comune)
  if (citta && !errors.cap && !v.cap.startsWith(citta[2])) {
    warning = `Il CAP ${v.cap} non sembra di ${citta[0]} (${citta[2].length === 5 ? citta[2] : `${citta[2]}xx`}): controlla`
  } else if (citta && v.provincia && citta[1] !== v.provincia) {
    warning = `${citta[0]} è in provincia di ${citta[1]}, non ${v.provincia}`
  }
  return { valid: Object.keys(errors).length === 0, errors, warning }
}

export function formatIndirizzo(v: Indirizzo) {
  return `${v.via.trim()} ${v.civico.trim()}, ${v.cap} ${v.comune.trim()} (${v.provincia})`
}

/* ───────────────────────── Componente ───────────────────────── */

const EMPTY: Indirizzo = { via: "", civico: "", cap: "", comune: "", provincia: "" }

export interface InputIndirizzoProps extends Omit<React.ComponentProps<"fieldset">, "defaultValue" | "onChange"> {
  value?: Indirizzo
  defaultValue?: Partial<Indirizzo>
  onValueChange?: (value: Indirizzo, result: { valid: boolean; errors: IndirizzoErrori }) => void
  /** Testo della legenda (nascosta visivamente se omesso) */
  legend?: React.ReactNode
  /** Mostra tutti gli errori anche sui campi non ancora toccati (es. dopo un submit) */
  showAllErrors?: boolean
  /** Mostra il riepilogo dell'indirizzo completo quando è valido */
  showSummary?: boolean
  /** Prefisso per name degli input nativi (es. "spedizione" → spedizione.via) */
  name?: string
}

export function InputIndirizzo({
  value,
  defaultValue,
  onValueChange,
  legend,
  showAllErrors = false,
  showSummary = true,
  name,
  disabled,
  className,
  ...props
}: InputIndirizzoProps) {
  const [internal, setInternal] = React.useState<Indirizzo>({ ...EMPTY, ...defaultValue })
  const [touched, setTouched] = React.useState<Partial<Record<keyof Indirizzo, boolean>>>({})
  const current = value ?? internal
  const result = validateIndirizzo(current)
  const base = React.useId()
  const ids = { via: `${base}-via`, civico: `${base}-civico`, cap: `${base}-cap`, comune: `${base}-comune`, provincia: `${base}-provincia` }
  const n = (k: string) => (name ? `${name}.${k}` : k)

  const update = (patch: Partial<Indirizzo>) => {
    const next = { ...current, ...patch }
    if (!value) setInternal(next)
    const r = validateIndirizzo(next)
    onValueChange?.(next, { valid: r.valid, errors: r.errors })
  }
  const touch = (k: keyof Indirizzo) => setTouched((t) => (t[k] ? t : { ...t, [k]: true }))
  const errorOf = (k: keyof Indirizzo) => ((showAllErrors || touched[k]) && result.errors[k]) || undefined
  const okOf = (k: keyof Indirizzo) => !!touched[k] && !result.errors[k]

  return (
    <fieldset data-slot="input-indirizzo" disabled={disabled} className={cn("grid min-w-0 gap-4", className)} {...props}>
      <style href="prompto-field-in" precedence="prompto">
        {fieldKeyframes}
      </style>
      <legend className={legend ? "mb-1 font-display text-[15px] font-semibold tracking-[-0.02em]" : "sr-only"}>{legend ?? "Indirizzo"}</legend>
      {legend && (
        <div className="-mt-2 flex items-center gap-2.5" aria-hidden="true">
          <span className="flex h-1 flex-1 gap-1">
            {(["via", "civico", "cap", "comune", "provincia"] as const).map((k) => (
              <span
                key={k}
                className={cn(
                  "h-full flex-1 rounded-full transition-colors duration-200 motion-reduce:transition-none",
                  current[k] && !result.errors[k] ? "bg-brand" : "bg-muted shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/50"
                )}
              />
            ))}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
            {(["via", "civico", "cap", "comune", "provincia"] as const).filter((k) => current[k] && !result.errors[k]).length}/5
          </span>
        </div>
      )}
      <div className="grid grid-cols-12 gap-x-3 gap-y-4">
        <Part className="col-span-12 sm:col-span-9" label="Indirizzo" htmlFor={ids.via} error={errorOf("via")}>
          <Input
            id={ids.via}
            name={n("via")}
            autoComplete="address-line1"
            placeholder="Via Giuseppe Garibaldi"
            value={current.via}
            aria-invalid={!!errorOf("via") || undefined}
            aria-describedby={errorOf("via") ? `${ids.via}-err` : undefined}
            onChange={(e) => update({ via: e.target.value })}
            onBlur={() => current.via && touch("via")}
          />
        </Part>
        <Part className="col-span-5 sm:col-span-3" label="Civico" htmlFor={ids.civico} error={errorOf("civico")} ok={okOf("civico")}>
          <Input
            id={ids.civico}
            name={n("civico")}
            autoComplete="address-line2"
            placeholder="12/A"
            value={current.civico}
            className="pr-8"
            aria-invalid={!!errorOf("civico") || undefined}
            aria-describedby={errorOf("civico") ? `${ids.civico}-err` : undefined}
            onChange={(e) => update({ civico: e.target.value.toUpperCase().replace(/\s{2,}/g, " ").slice(0, 12) })}
            onBlur={() => current.civico && touch("civico")}
          />
        </Part>
        <Part className="col-span-7 sm:col-span-3" label="CAP" htmlFor={ids.cap} error={errorOf("cap")} ok={okOf("cap")}>
          <Input
            id={ids.cap}
            name={n("cap")}
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="20121"
            value={current.cap}
            className="pr-8 font-mono tracking-wider tabular-nums"
            aria-invalid={!!errorOf("cap") || undefined}
            aria-describedby={errorOf("cap") ? `${ids.cap}-err` : undefined}
            onChange={(e) => {
              const el = e.target
              const caret = el.selectionStart ?? el.value.length
              const before = el.value.slice(0, caret).replace(/\D/g, "").length
              const cap = el.value.replace(/\D/g, "").slice(0, 5)
              el.value = cap
              el.setSelectionRange(Math.min(before, 5), Math.min(before, 5))
              update({ cap })
              if (cap.length === 5) touch("cap")
            }}
            onBlur={() => current.cap && touch("cap")}
          />
        </Part>
        <Part className="col-span-12 sm:col-span-6" label="Comune" htmlFor={ids.comune} error={errorOf("comune")}>
          <ComuneCombobox
            id={ids.comune}
            name={n("comune")}
            value={current.comune}
            invalid={!!errorOf("comune")}
            describedBy={errorOf("comune") ? `${ids.comune}-err` : undefined}
            onChange={(comune) => update({ comune })}
            onPick={([comune, provincia, cap]) => {
              update({ comune, provincia, cap: !current.cap && cap.length === 5 ? cap : current.cap })
              setTouched((t) => ({ ...t, comune: true, provincia: true }))
            }}
            onBlur={() => {
              if (!current.comune) return
              touch("comune")
              // Comune scritto a mano ma presente in elenco: completa la provincia
              const c = findCitta(current.comune)
              if (c && !current.provincia) update({ comune: c[0], provincia: c[1] })
            }}
          />
        </Part>
        <Part className="col-span-12 sm:col-span-3" label="Provincia" htmlFor={ids.provincia} error={errorOf("provincia")}>
          <Select
            value={current.provincia || undefined}
            name={n("provincia")}
            disabled={disabled}
            onValueChange={(provincia) => {
              update({ provincia })
              touch("provincia")
            }}
          >
            <SelectTrigger
              id={ids.provincia}
              className="w-full"
              aria-invalid={!!errorOf("provincia") || undefined}
              aria-describedby={errorOf("provincia") ? `${ids.provincia}-err` : undefined}
            >
              {current.provincia ? (
                <span className="truncate">
                  <span className="font-mono font-medium">{current.provincia}</span>
                  <span className="ml-1.5 text-muted-foreground sm:hidden">{PROVINCE.find(([s]) => s === current.provincia)?.[1]}</span>
                </span>
              ) : (
                <span className="text-muted-foreground">Sigla</span>
              )}
            </SelectTrigger>
            <SelectContent className="min-w-56">
              {PROVINCE.map(([sigla, nome]) => (
                <SelectItem key={sigla} value={sigla} textValue={nome}>
                  <span className="w-7 font-mono text-xs font-semibold text-brand/80">{sigla}</span>
                  {nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Part>
      </div>

      {result.warning && (touched.cap || touched.comune || showAllErrors) && (
        <p role="status" className="flex items-start gap-2 rounded-xl bg-warning/10 px-3.5 py-2.5 text-xs leading-relaxed text-foreground ring-1 ring-inset ring-warning/30 motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]">
          <TriangleAlert aria-hidden="true" className="mt-px size-3.5 shrink-0 text-warning" />
          {result.warning}
        </p>
      )}
      {showSummary && result.valid && !result.warning && (
        <p role="status" className="flex items-center gap-3 rounded-xl bg-card px-3 py-2.5 text-sm shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-16px_rgb(0_0_0/0.12)] motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]">
          <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_20%,transparent)] dark:bg-brand/15">
            <MapPin className="size-4" />
          </span>
          <span className="min-w-0 flex-1 truncate font-medium">{formatIndirizzo(current)}</span>
          <CircleCheck aria-label="Indirizzo completo" className="size-4 shrink-0 text-[color-mix(in_oklch,var(--success)_85%,var(--foreground))] dark:text-success" />
        </p>
      )}
    </fieldset>
  )
}

function Part({
  label,
  htmlFor,
  error,
  ok,
  className,
  children,
}: {
  label: string
  htmlFor: string
  error?: string
  ok?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("grid content-start gap-2", className)}>
      <Label htmlFor={htmlFor} className={cn(error && "text-destructive")}>{label}</Label>
      <div className="relative">
        {children}
        {(error || ok) && (
          <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">
            {error ? (
              <CircleAlert className="size-4 text-destructive motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]" />
            ) : (
              <CircleCheck className="size-4 text-[color-mix(in_oklch,var(--success)_85%,var(--foreground))] dark:text-success motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]" />
            )}
          </span>
        )}
      </div>
      {error && (
        <p id={`${htmlFor}-err`} className="-mt-0.5 text-xs font-medium text-destructive motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]">
          {error}
        </p>
      )}
    </div>
  )
}

/* ───────────────────────── Autocompletamento comune ───────────────────────── */

function ComuneCombobox({
  id,
  name,
  value,
  invalid,
  describedBy,
  onChange,
  onPick,
  onBlur,
}: {
  id: string
  name: string
  value: string
  invalid: boolean
  describedBy?: string
  onChange: (v: string) => void
  onPick: (c: [string, string, string]) => void
  onBlur: () => void
}) {
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(0)
  const listId = `${id}-lista`

  const q = norm(value)
  const items = React.useMemo(() => {
    if (!q) return []
    const starts = CITTA.filter(([c]) => norm(c).startsWith(q))
    const contains = CITTA.filter(([c]) => !norm(c).startsWith(q) && norm(c).includes(q))
    return [...starts, ...contains].slice(0, 7)
  }, [q])
  const exact = items.length === 1 && norm(items[0][0]) === q
  const show = open && items.length > 0 && !exact

  const pick = (c: [string, string, string]) => {
    onPick(c)
    setOpen(false)
  }

  return (
    <div className="relative">
      <Input
        id={id}
        name={name}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={show}
        aria-controls={listId}
        aria-activedescendant={show ? `${listId}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        autoComplete="address-level2"
        placeholder="Milano"
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setOpen(false)
          onBlur()
        }}
        onKeyDown={(e) => {
          if (!show) {
            if (e.key === "ArrowDown" && items.length) setOpen(true)
            return
          }
          if (e.key === "ArrowDown") {
            e.preventDefault()
            setActive((a) => (a + 1) % items.length)
          } else if (e.key === "ArrowUp") {
            e.preventDefault()
            setActive((a) => (a - 1 + items.length) % items.length)
          } else if (e.key === "Enter") {
            e.preventDefault()
            pick(items[active])
          } else if (e.key === "Escape") {
            e.preventDefault()
            setOpen(false)
          }
        }}
      />
      {show && (
        <div
          id={listId}
          role="listbox"
          aria-label="Comuni suggeriti"
          className="absolute top-[calc(100%+8px)] z-50 w-full overflow-hidden rounded-xl bg-popover p-1.5 text-popover-foreground shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_16px_40px_-12px_rgb(0_0_0/0.6)] motion-safe:animate-[prompto-field-in_180ms_cubic-bezier(0.2,0.8,0.2,1)_both]"
        >
          {items.map((c, i) => (
            <div
              key={c[0]}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              data-active={i === active || undefined}
              onPointerMove={() => setActive(i)}
              // mousedown per selezionare prima che l'input perda il focus
              onMouseDown={(e) => {
                e.preventDefault()
                pick(c)
              }}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm select-none transition-colors duration-150 data-[active]:bg-accent data-[active]:text-accent-foreground"
            >
              <MapPin aria-hidden="true" className="size-3.5 text-brand/70" />
              <span className="flex-1 truncate">
                <Highlight text={c[0]} query={value} />
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground ring-1 ring-inset ring-border dark:bg-input/40">{c[1]}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Highlight({ text, query }: { text: string; query: string }) {
  const i = norm(text).indexOf(norm(query))
  if (i < 0 || !query.trim()) return <>{text}</>
  const len = query.trim().length
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-semibold text-brand">{text.slice(i, i + len)}</mark>
      {text.slice(i + len)}
    </>
  )
}
