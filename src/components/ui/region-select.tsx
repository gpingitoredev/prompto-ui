import * as React from "react"
import { Check, ChevronDown, MapPin, Search, X } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Dati (ISTAT) ───────────────────────── */

export type ItalianProvince = {
  /** Sigla automobilistica ufficiale, es. "BO" */
  code: string
  name: string
  /** Città metropolitana */
  metro?: boolean
}

export type ItalianRegion = {
  /** Codice ISTAT a due cifre, es. "08" */
  code: string
  name: string
  /** Regione a statuto speciale */
  special?: boolean
  provinces: ItalianProvince[]
}

const p = (code: string, name: string, metro?: boolean): ItalianProvince => (metro ? { code, name, metro } : { code, name })

/** Le 20 regioni italiane con le 107 province / città metropolitane (elenco ISTAT). */
export const ITALIAN_REGIONS: ItalianRegion[] = [
  { code: "01", name: "Piemonte", provinces: [p("AL", "Alessandria"), p("AT", "Asti"), p("BI", "Biella"), p("CN", "Cuneo"), p("NO", "Novara"), p("TO", "Torino", true), p("VB", "Verbano-Cusio-Ossola"), p("VC", "Vercelli")] },
  { code: "02", name: "Valle d'Aosta", special: true, provinces: [p("AO", "Aosta")] },
  {
    code: "03",
    name: "Lombardia",
    provinces: [p("BG", "Bergamo"), p("BS", "Brescia"), p("CO", "Como"), p("CR", "Cremona"), p("LC", "Lecco"), p("LO", "Lodi"), p("MN", "Mantova"), p("MI", "Milano", true), p("MB", "Monza e della Brianza"), p("PV", "Pavia"), p("SO", "Sondrio"), p("VA", "Varese")],
  },
  { code: "04", name: "Trentino-Alto Adige", special: true, provinces: [p("BZ", "Bolzano"), p("TN", "Trento")] },
  { code: "05", name: "Veneto", provinces: [p("BL", "Belluno"), p("PD", "Padova"), p("RO", "Rovigo"), p("TV", "Treviso"), p("VE", "Venezia", true), p("VR", "Verona"), p("VI", "Vicenza")] },
  { code: "06", name: "Friuli-Venezia Giulia", special: true, provinces: [p("GO", "Gorizia"), p("PN", "Pordenone"), p("TS", "Trieste"), p("UD", "Udine")] },
  { code: "07", name: "Liguria", provinces: [p("GE", "Genova", true), p("IM", "Imperia"), p("SP", "La Spezia"), p("SV", "Savona")] },
  {
    code: "08",
    name: "Emilia-Romagna",
    provinces: [p("BO", "Bologna", true), p("FE", "Ferrara"), p("FC", "Forlì-Cesena"), p("MO", "Modena"), p("PR", "Parma"), p("PC", "Piacenza"), p("RA", "Ravenna"), p("RE", "Reggio Emilia"), p("RN", "Rimini")],
  },
  {
    code: "09",
    name: "Toscana",
    provinces: [p("AR", "Arezzo"), p("FI", "Firenze", true), p("GR", "Grosseto"), p("LI", "Livorno"), p("LU", "Lucca"), p("MS", "Massa-Carrara"), p("PI", "Pisa"), p("PT", "Pistoia"), p("PO", "Prato"), p("SI", "Siena")],
  },
  { code: "10", name: "Umbria", provinces: [p("PG", "Perugia"), p("TR", "Terni")] },
  { code: "11", name: "Marche", provinces: [p("AN", "Ancona"), p("AP", "Ascoli Piceno"), p("FM", "Fermo"), p("MC", "Macerata"), p("PU", "Pesaro e Urbino")] },
  { code: "12", name: "Lazio", provinces: [p("FR", "Frosinone"), p("LT", "Latina"), p("RI", "Rieti"), p("RM", "Roma", true), p("VT", "Viterbo")] },
  { code: "13", name: "Abruzzo", provinces: [p("CH", "Chieti"), p("AQ", "L'Aquila"), p("PE", "Pescara"), p("TE", "Teramo")] },
  { code: "14", name: "Molise", provinces: [p("CB", "Campobasso"), p("IS", "Isernia")] },
  { code: "15", name: "Campania", provinces: [p("AV", "Avellino"), p("BN", "Benevento"), p("CE", "Caserta"), p("NA", "Napoli", true), p("SA", "Salerno")] },
  { code: "16", name: "Puglia", provinces: [p("BA", "Bari", true), p("BT", "Barletta-Andria-Trani"), p("BR", "Brindisi"), p("FG", "Foggia"), p("LE", "Lecce"), p("TA", "Taranto")] },
  { code: "17", name: "Basilicata", provinces: [p("MT", "Matera"), p("PZ", "Potenza")] },
  { code: "18", name: "Calabria", provinces: [p("CZ", "Catanzaro"), p("CS", "Cosenza"), p("KR", "Crotone"), p("RC", "Reggio Calabria", true), p("VV", "Vibo Valentia")] },
  {
    code: "19",
    name: "Sicilia",
    special: true,
    provinces: [p("AG", "Agrigento"), p("CL", "Caltanissetta"), p("CT", "Catania", true), p("EN", "Enna"), p("ME", "Messina", true), p("PA", "Palermo", true), p("RG", "Ragusa"), p("SR", "Siracusa"), p("TP", "Trapani")],
  },
  { code: "20", name: "Sardegna", special: true, provinces: [p("CA", "Cagliari", true), p("NU", "Nuoro"), p("OR", "Oristano"), p("SS", "Sassari"), p("SU", "Sud Sardegna")] },
]

/** Trova la regione di una provincia a partire dalla sigla. */
export function findRegionByProvince(provinceCode: string) {
  return ITALIAN_REGIONS.find((r) => r.provinces.some((pr) => pr.code === provinceCode.toUpperCase()))
}

export function findRegion(code: string) {
  return ITALIAN_REGIONS.find((r) => r.code === code)
}

/* ───────────────────────── Tipi pubblici ───────────────────────── */

export type RegionSelectValue = {
  /** Codice ISTAT della regione */
  region: string | null
  /** Sigla della provincia */
  province: string | null
}

export interface RegionSelectLabels {
  region: string
  province: string
  regionPlaceholder: string
  provincePlaceholder: string
  provinceAnyRegion: string
  search: string
  noResults: string
  clear: string
  special: string
  metro: string
  results: (n: number) => string
  provinceReset: string
}

export const regionSelectLabelsIt: RegionSelectLabels = {
  region: "Regione",
  province: "Provincia",
  regionPlaceholder: "Scegli la regione",
  provincePlaceholder: "Scegli la provincia",
  provinceAnyRegion: "Cerca tra tutte le province",
  search: "Cerca…",
  noResults: "Nessun risultato",
  clear: "Cancella",
  special: "Statuto speciale",
  metro: "Città metropolitana",
  results: (n) => (n === 1 ? "1 risultato" : `${n} risultati`),
  provinceReset: "Provincia azzerata: non appartiene alla nuova regione",
}

export interface RegionSelectProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  value?: RegionSelectValue
  defaultValue?: RegionSelectValue
  onValueChange?: (value: RegionSelectValue, detail: { region?: ItalianRegion; province?: ItalianProvince }) => void
  /** Disposizione dei due campi (default "horizontal", impilati su mobile) */
  orientation?: "horizontal" | "vertical"
  /** Nomi dei campi nascosti per l'invio dei form */
  regionName?: string
  provinceName?: string
  /** Consente di cercare la provincia senza aver scelto la regione: la regione viene compilata da sola (default true) */
  provinceFirst?: boolean
  disabled?: boolean
  required?: boolean
  invalid?: boolean
  labels?: Partial<RegionSelectLabels>
}

/* ───────────────────────── Componente ───────────────────────── */

const EMPTY: RegionSelectValue = { region: null, province: null }

export function RegionSelect({
  value: valueProp,
  defaultValue = EMPTY,
  onValueChange,
  orientation = "horizontal",
  regionName,
  provinceName,
  provinceFirst = true,
  disabled,
  required,
  invalid,
  labels: labelsProp,
  className,
  ...props
}: RegionSelectProps) {
  const labels = { ...regionSelectLabelsIt, ...labelsProp }
  const [internal, setInternal] = React.useState(defaultValue)
  const value = valueProp ?? internal
  const [announce, setAnnounce] = React.useState("")
  const region = value.region ? findRegion(value.region) : undefined
  const province = value.province ? (region ?? findRegionByProvince(value.province))?.provinces.find((x) => x.code === value.province) : undefined

  const commit = (next: RegionSelectValue) => {
    if (valueProp === undefined) setInternal(next)
    const r = next.region ? findRegion(next.region) : undefined
    onValueChange?.(next, { region: r, province: next.province ? r?.provinces.find((x) => x.code === next.province) : undefined })
  }

  const regionOptions = React.useMemo<Option[]>(
    () => ITALIAN_REGIONS.map((r) => ({ value: r.code, label: r.name, tag: r.code, extra: r.special ? labels.special : undefined, keywords: r.provinces.map((x) => x.code) })),
    [labels.special]
  )

  const provinceOptions = React.useMemo<Option[]>(() => {
    const source = region ? [region] : provinceFirst ? ITALIAN_REGIONS : []
    return source.flatMap((r) =>
      r.provinces.map((pr) => ({
        value: pr.code,
        label: pr.name,
        tag: pr.code,
        extra: pr.metro ? labels.metro : undefined,
        description: region ? undefined : r.name,
        keywords: [r.name],
      }))
    )
  }, [region, provinceFirst, labels.metro])

  const id = React.useId()

  return (
    <div
      data-slot="region-select"
      role="group"
      className={cn("grid gap-3", orientation === "horizontal" && "sm:grid-cols-2", className)}
      {...props}
    >
      <CascadeField
        id={`${id}-region`}
        label={labels.region}
        placeholder={labels.regionPlaceholder}
        options={regionOptions}
        selected={value.region}
        labels={labels}
        disabled={disabled}
        required={required}
        invalid={invalid && !value.region}
        onSelect={(code) => {
          const keep = code && value.province && findRegion(code)?.provinces.some((x) => x.code === value.province)
          if (value.province && !keep) setAnnounce(labels.provinceReset)
          commit({ region: code, province: keep ? value.province : null })
        }}
      />
      <CascadeField
        id={`${id}-province`}
        label={labels.province}
        placeholder={region || !provinceFirst ? labels.provincePlaceholder : labels.provinceAnyRegion}
        options={provinceOptions}
        selected={province ? province.code : null}
        labels={labels}
        disabled={disabled || (!region && !provinceFirst)}
        required={required}
        invalid={invalid && !value.province}
        onSelect={(code) => {
          const r = code ? findRegionByProvince(code) : undefined
          commit({ region: code ? (r?.code ?? value.region) : value.region, province: code })
        }}
      />
      {regionName && <input type="hidden" name={regionName} value={value.region ?? ""} />}
      {provinceName && <input type="hidden" name={provinceName} value={value.province ?? ""} />}
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  )
}

/* ───────────────────────── Combobox interna ───────────────────────── */

type Option = { value: string; label: string; tag: string; extra?: string; description?: string; keywords?: string[] }

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>
  const i = normalize(text).indexOf(normalize(query))
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-brand/15 text-inherit dark:bg-brand/25">{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </>
  )
}

function CascadeField({
  id,
  label,
  placeholder,
  options,
  selected,
  onSelect,
  labels,
  disabled,
  required,
  invalid,
}: {
  id: string
  label: string
  placeholder: string
  options: Option[]
  selected: string | null
  onSelect: (value: string | null) => void
  labels: RegionSelectLabels
  disabled?: boolean
  required?: boolean
  invalid?: boolean
}) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const current = options.find((o) => o.value === selected)
  const listId = `${id}-list`

  const filtered = React.useMemo(() => {
    const q = normalize(query.trim())
    if (!q) return options
    const score = (o: Option) => {
      const name = normalize(o.label)
      if (o.tag.toLowerCase() === q) return 0
      if (name.startsWith(q)) return 1
      if (name.includes(q)) return 2
      if (o.keywords?.some((k) => normalize(k).startsWith(q))) return 3
      return -1
    }
    return options
      .map((o) => [o, score(o)] as const)
      .filter(([, s]) => s >= 0)
      .sort((a, b) => a[1] - b[1])
      .map(([o]) => o)
  }, [options, query])

  const openList = () => {
    if (disabled) return
    const idx = Math.max(0, filtered.findIndex((o) => o.value === selected))
    setActive(idx)
    setOpen(true)
  }

  const close = () => {
    setOpen(false)
    setQuery("")
  }

  const choose = (o: Option | undefined) => {
    if (!o) return
    onSelect(o.value)
    close()
  }

  // Scorre solo la lista, mai la pagina
  React.useLayoutEffect(() => {
    if (!open) return
    const list = listRef.current
    const el = list?.querySelector<HTMLElement>(`[data-index="${active}"]`)
    if (!list || !el) return
    if (el.offsetTop < list.scrollTop) list.scrollTop = el.offsetTop - 4
    else if (el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight + 4
  }, [active, open])

  React.useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close()
    }
    document.addEventListener("pointerdown", onDown, true)
    return () => document.removeEventListener("pointerdown", onDown, true)
  }, [open])

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const last = filtered.length - 1
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        if (!open) return openList()
        return setActive((a) => (a >= last ? 0 : a + 1))
      case "ArrowUp":
        e.preventDefault()
        if (!open) return openList()
        return setActive((a) => (a <= 0 ? last : a - 1))
      case "Home":
        if (open) {
          e.preventDefault()
          setActive(0)
        }
        return
      case "End":
        if (open) {
          e.preventDefault()
          setActive(last)
        }
        return
      case "Enter":
        if (open) {
          e.preventDefault()
          choose(filtered[active])
        }
        return
      case "Escape":
        if (open) {
          e.preventDefault()
          e.stopPropagation()
          close()
        }
        return
      case "Tab":
        if (open && query && filtered.length === 1) choose(filtered[0])
        else close()
        return
    }
  }

  const activeOption = open ? filtered[active] : undefined

  return (
    <div ref={rootRef} className="relative grid gap-1.5">
      <label htmlFor={id} className="flex items-center gap-1 text-sm font-medium text-foreground">
        {label}
        {required && (
          <span aria-hidden="true" className="text-brand">
            *
          </span>
        )}
      </label>
      <div
        data-disabled={disabled || undefined}
        className={cn(
          "group/field relative flex h-10 items-center rounded-[10px] bg-muted/55 transition-[background-color,box-shadow] duration-150 ease-out",
          "shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.03)] hover:bg-muted/80 dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35",
          "focus-within:bg-background focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]",
          "dark:focus-within:bg-input/15 dark:focus-within:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
          invalid &&
            "bg-destructive/[0.03] shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)] dark:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_20%,transparent)]",
          "data-disabled:pointer-events-none data-disabled:opacity-50"
        )}
      >
        <span aria-hidden="true" className="pointer-events-none grid w-10 shrink-0 place-items-center text-muted-foreground">
          {open ? (
            <Search className="size-4" />
          ) : current ? (
            <span className="inline-flex h-5 min-w-7 items-center justify-center rounded-md bg-brand/10 px-1 font-mono text-[11px] font-semibold text-brand ring-1 ring-brand/20 ring-inset dark:bg-brand/20">
              {current.tag}
            </span>
          ) : (
            <MapPin className="size-4" />
          )}
        </span>
        <input
          ref={inputRef}
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeOption ? `${id}-opt-${activeOption.value}` : undefined}
          aria-invalid={invalid || undefined}
          aria-required={required || undefined}
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          placeholder={open ? labels.search : placeholder}
          value={open ? query : (current?.label ?? "")}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
            if (!open) setOpen(true)
          }}
          onClick={() => !open && openList()}
          onKeyDown={onKeyDown}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent pr-16 text-base outline-none placeholder:text-muted-foreground/80 md:text-sm",
            current && !open ? "font-medium" : ""
          )}
        />
        <div className="absolute right-1.5 flex items-center gap-0.5">
          {current && !open && !disabled && (
            <button
              type="button"
              aria-label={`${labels.clear} ${label.toLowerCase()}`}
              onClick={() => {
                onSelect(null)
                inputRef.current?.focus()
              }}
              className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25"
            >
              <X className="size-3.5" />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            disabled={disabled}
            onClick={() => {
              if (open) close()
              else {
                openList()
                inputRef.current?.focus()
              }
            }}
            className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-muted-foreground outline-none hover:text-foreground"
          >
            <ChevronDown className={cn("size-4 transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} />
          </button>
        </div>
      </div>

      {open && (
        <div
          className={cn(
            "absolute top-full z-50 mt-1.5 w-full min-w-56 overflow-hidden rounded-xl bg-popover text-popover-foreground",
            "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_16px_40px_-12px_rgb(0_0_0/0.6)]",
            "motion-safe:animate-in"
          )}
        >
          <div ref={listRef} id={listId} role="listbox" aria-label={label} className="relative max-h-64 overflow-y-auto overscroll-contain p-1.5">
            {filtered.length === 0 && <p className="px-3 py-6 text-center text-sm text-muted-foreground">{labels.noResults}</p>}
            {filtered.map((o, i) => {
              const isSelected = o.value === selected
              return (
                <div
                  key={o.value}
                  id={`${id}-opt-${o.value}`}
                  role="option"
                  aria-selected={isSelected}
                  data-index={i}
                  data-active={i === active || undefined}
                  onPointerMove={() => i !== active && setActive(i)}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => choose(o)}
                  className={cn(
                    "flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm select-none",
                    "data-active:bg-accent data-active:text-accent-foreground",
                    isSelected && "text-brand"
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-5 min-w-7 shrink-0 items-center justify-center rounded-md px-1 font-mono text-[11px] font-semibold ring-1 ring-inset",
                      isSelected ? "bg-brand text-brand-foreground ring-transparent" : "bg-muted text-muted-foreground ring-border dark:bg-input/40"
                    )}
                  >
                    {o.tag}
                  </span>
                  <span className="grid min-w-0 flex-1">
                    <span className="truncate font-medium">
                      <Highlight text={o.label} query={query.trim()} />
                    </span>
                    {o.description && <span className="truncate text-xs text-muted-foreground">{o.description}</span>}
                  </span>
                  {o.extra && (
                    <span className="hidden shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground sm:inline dark:bg-input/40">
                      {o.extra}
                    </span>
                  )}
                  <Check aria-hidden="true" className={cn("size-4 shrink-0 text-brand", !isSelected && "invisible")} />
                </div>
              )
            })}
          </div>
          <div className="flex items-center justify-between border-t border-border/70 bg-muted/30 px-3 py-1.5 text-[11px] text-muted-foreground dark:bg-input/10">
            <span aria-live="polite">{labels.results(filtered.length)}</span>
            <span aria-hidden="true" className="font-mono">
              ↑↓ ↵
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
