import { useEffect, useMemo, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  Landmark,
  MapPin,
  Package,
  PackageCheck,
  Timer,
  Truck,
} from "lucide-react"
import { AnimatedTabs, AnimatedTabsList, AnimatedTabsTrigger } from "@/components/ui/animated-tabs"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { addDays, Calendar, getItalianHoliday, weekdayIndex, type DateRange } from "@/components/ui/calendar"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ContributionHeatmap, type ContributionDay } from "@/components/ui/contribution-heatmap"
import { FileDropzone, FileItem, FileList, type FileItemStatus } from "@/components/ui/file-dropzone"
import { InputCodiceFiscale } from "@/components/ui/input-codice-fiscale"
import { InputIban, type IbanInfo } from "@/components/ui/input-iban"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ModelSelector, type Model } from "@/components/ui/model-selector"
import { NumberTicker } from "@/components/ui/number-ticker"
import { PasswordStrength, type PasswordRequirement } from "@/components/ui/password-strength"
import { Rating } from "@/components/ui/rating"
import { Slider } from "@/components/ui/slider"
import { SpotlightCard } from "@/components/ui/spotlight-card"
import { Sparkline, StatCard } from "@/components/ui/stat-card"
import { Stepper } from "@/components/ui/stepper"
import { Switch } from "@/components/ui/switch"
import { TagInput } from "@/components/ui/tag-input"
import { Textarea } from "@/components/ui/textarea"
import { Timeline, TimelineItem } from "@/components/ui/timeline"
import { useI18n } from "@/site/i18n"
import { cn } from "@/lib/utils"

/* ─────────────────────────────────────────────────────────────
   Vetrina della homepage: 12 scene reali costruite con i componenti
   Prompto. Ogni card porta la "firma" del componente che mostra.
───────────────────────────────────────────────────────────── */

const en = {
  locale: "en-US",
  sales: {
    title: "December sales",
    desc: "Revenue month to date",
    tabs: { all: "All", online: "Online", store: "In store" },
    vs: "vs November",
    orders: "Orders",
    aov: "Avg. order",
    conv: "Conversion",
  },
  timeOff: {
    title: "Plan your holidays",
    desc: "Italian public holidays are built in.",
    away: "days away",
    used: "leave days used",
    pick: "Pick the first and last day",
    request: "Request time off",
    sent: "Request sent",
  },
  stat: {
    label: "First response time",
    comparison: "vs last week",
    increase: "Up by",
    decrease: "Down by",
    noChange: "Change",
  },
  payout: {
    title: "Get paid by bank transfer",
    desc: "Payouts land every Monday.",
    steps: ["Account", "Bank", "Done"],
    holder: "Account holder",
    iban: "IBAN",
    next: "Save bank details",
    back: "Back",
    doneTitle: "You're all set",
    doneDesc: "Next payout: Monday, to the account ending",
    edit: "Edit",
    continue: "Continue",
  },
  cf: {
    title: "Verify your identity",
    desc: "We decode date and place of birth as you type.",
    label: "Codice fiscale",
    note: "Checked locally, nothing leaves your browser.",
  },
  upload: {
    title: "Rental paperwork",
    desc: "Attach the signed documents.",
    dropTitle: "Drop files or click to browse",
    dropDesc: "PDF, images or spreadsheets · up to 10 MB",
  },
  tracking: {
    title: "Order #PR-2048",
    desc: "Arriving Thursday",
    status: "In transit",
    events: [
      { t: "Order placed", d: "Paid by card", when: "Dec 7" },
      { t: "Shipped from Milan", d: "Express courier · 2 parcels", when: "Dec 8" },
      { t: "At the Bologna hub", d: "Sorting for local delivery", when: "Today, 09:41" },
      { t: "Delivered", d: "Via Zamboni 33, Bologna", when: "Thu" },
    ],
  },
  heat: {
    title: "Shipping streak",
    desc: "Commits over the last 4 months",
    total: "commits",
    streak: "day streak",
    one: "1 commit",
    none: "No commits",
    many: (n: string) => `${n} commits`,
  },
  price: {
    title: "Holiday homes in Puglia",
    desc: "Price per night",
    min: "Min",
    max: "Max",
    results: "stays match",
    show: "Show stays",
    thumbs: ["Minimum price", "Maximum price"],
  },
  review: {
    title: "How was your stay?",
    desc: "Masseria Le Due Torri · 3 nights",
    labels: ["Terrible", "Poor", "Okay", "Good", "Excellent"],
    pick: "Tap a star",
    placeholder: "What did you love? What could be better?",
    submit: "Post review",
    thanks: "Thanks! Your review is live.",
    again: "Write another",
  },
  ai: {
    title: "Support assistant",
    desc: "Answers customers 24/7 in your tone of voice.",
    model: "Model",
    topics: "Knowledge sources",
    cite: "Cite sources in every answer",
    live: "Live",
    labels: {
      placeholder: "Choose a model",
      model: "Model",
      badges: { fast: "Fast", capable: "Most capable", cheap: "Budget" },
      speed: "Speed",
      cost: "Cost",
      meter: (label: string, value: number, max: number) => `${label}: ${value} of ${max}`,
    },
    models: [
      { id: "swift", name: "Swift", description: "Instant replies for simple questions", badge: "fast", speed: 5, cost: 2 },
      { id: "atlas", name: "Atlas", description: "Reasons through complex tickets", badge: "capable", speed: 3, cost: 4 },
      { id: "pebble", name: "Pebble", description: "Great value for high volume", badge: "cheap", speed: 4, cost: 1 },
    ] as Model[],
    tags: ["Help center", "Return policy", "Shipping FAQ"],
    suggestions: ["Product catalog", "Warranty terms", "Store hours", "Size guide"],
  },
  signup: {
    title: "Create your account",
    desc: "Free for 14 days. No card required.",
    email: "Work email",
    password: "Password",
    cta: "Create account",
    reqs: ["At least 8 characters", "One uppercase letter", "One lowercase letter", "One number", "One symbol (e.g. ! ? # @)"],
  },
  holidays: {
    Capodanno: "New Year's Day",
    Epifania: "Epiphany",
    Natale: "Christmas Day",
    "Santo Stefano": "St. Stephen's Day",
    "Immacolata Concezione": "Immaculate Conception",
  } as Record<string, string>,
}

const it: typeof en = {
  locale: "it-IT",
  sales: {
    title: "Vendite di dicembre",
    desc: "Ricavi dall'inizio del mese",
    tabs: { all: "Tutte", online: "Online", store: "Negozio" },
    vs: "rispetto a novembre",
    orders: "Ordini",
    aov: "Scontrino medio",
    conv: "Conversione",
  },
  timeOff: {
    title: "Pianifica le ferie",
    desc: "Le festività italiane sono già incluse.",
    away: "giorni di stacco",
    used: "giorni di ferie usati",
    pick: "Scegli il primo e l'ultimo giorno",
    request: "Richiedi le ferie",
    sent: "Richiesta inviata",
  },
  stat: {
    label: "Tempo di prima risposta",
    comparison: "rispetto alla settimana scorsa",
    increase: "Aumento del",
    decrease: "Calo del",
    noChange: "Variazione",
  },
  payout: {
    title: "Ricevi i pagamenti con bonifico",
    desc: "I bonifici partono ogni lunedì.",
    steps: ["Account", "Banca", "Fatto"],
    holder: "Intestatario del conto",
    iban: "IBAN",
    next: "Salva i dati bancari",
    back: "Indietro",
    doneTitle: "Tutto pronto",
    doneDesc: "Prossimo bonifico: lunedì, sul conto che termina con",
    edit: "Modifica",
    continue: "Continua",
  },
  cf: {
    title: "Verifica la tua identità",
    desc: "Decodifichiamo data e luogo di nascita mentre scrivi.",
    label: "Codice fiscale",
    note: "Verificato in locale, nulla lascia il browser.",
  },
  upload: {
    title: "Documenti dell'affitto",
    desc: "Allega i documenti firmati.",
    dropTitle: "Trascina i file o clicca per sceglierli",
    dropDesc: "PDF, immagini o fogli di calcolo · max 10 MB",
  },
  tracking: {
    title: "Ordine #PR-2048",
    desc: "Arriva giovedì",
    status: "In viaggio",
    events: [
      { t: "Ordine effettuato", d: "Pagato con carta", when: "7 dic" },
      { t: "Spedito da Milano", d: "Corriere espresso · 2 colli", when: "8 dic" },
      { t: "Al centro di Bologna", d: "In smistamento per la consegna", when: "Oggi, 09:41" },
      { t: "Consegnato", d: "Via Zamboni 33, Bologna", when: "Gio" },
    ],
  },
  heat: {
    title: "Costanza di rilascio",
    desc: "Commit degli ultimi 4 mesi",
    total: "commit",
    streak: "giorni di fila",
    one: "1 commit",
    none: "Nessun commit",
    many: (n: string) => `${n} commit`,
  },
  price: {
    title: "Case vacanza in Puglia",
    desc: "Prezzo a notte",
    min: "Min",
    max: "Max",
    results: "alloggi disponibili",
    show: "Mostra alloggi",
    thumbs: ["Prezzo minimo", "Prezzo massimo"],
  },
  review: {
    title: "Com'è andato il soggiorno?",
    desc: "Masseria Le Due Torri · 3 notti",
    labels: ["Pessimo", "Scarso", "Nella media", "Buono", "Eccellente"],
    pick: "Tocca una stella",
    placeholder: "Cosa ti è piaciuto? Cosa si può migliorare?",
    submit: "Pubblica recensione",
    thanks: "Grazie! La recensione è online.",
    again: "Scrivine un'altra",
  },
  ai: {
    title: "Assistente clienti",
    desc: "Risponde ai clienti 24/7 con il tuo tono di voce.",
    model: "Modello",
    topics: "Fonti di conoscenza",
    cite: "Cita le fonti in ogni risposta",
    live: "Attivo",
    labels: {
      placeholder: "Scegli un modello",
      model: "Modello",
      badges: { fast: "Veloce", capable: "Più capace", cheap: "Economico" },
      speed: "Velocità",
      cost: "Costo",
      meter: (label: string, value: number, max: number) => `${label}: ${value} su ${max}`,
    },
    models: [
      { id: "swift", name: "Swift", description: "Risposte istantanee alle domande semplici", badge: "fast", speed: 5, cost: 2 },
      { id: "atlas", name: "Atlas", description: "Ragiona sui ticket complessi", badge: "capable", speed: 3, cost: 4 },
      { id: "pebble", name: "Pebble", description: "Ottimo rapporto qualità/prezzo sui grandi volumi", badge: "cheap", speed: 4, cost: 1 },
    ] as Model[],
    tags: ["Centro assistenza", "Politica resi", "FAQ spedizioni"],
    suggestions: ["Catalogo prodotti", "Condizioni di garanzia", "Orari dei negozi", "Guida alle taglie"],
  },
  signup: {
    title: "Crea il tuo account",
    desc: "Gratis per 14 giorni. Nessuna carta richiesta.",
    email: "Email di lavoro",
    password: "Password",
    cta: "Crea account",
    reqs: ["Almeno 8 caratteri", "Una lettera maiuscola", "Una lettera minuscola", "Un numero", "Un simbolo (es. ! ? # @)"],
  },
  holidays: {},
}

const COPY = { en, it }

function useCopy() {
  const { lang } = useI18n()
  return COPY[lang] ?? en
}

/* ─────────────── Firma del componente ─────────────── */
function Signature({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-muted/60 px-2.5 font-mono text-[10.5px] leading-none text-muted-foreground ring-1 ring-border ring-inset dark:bg-muted/40">
      <span aria-hidden className="size-1 rounded-full bg-brand" />
      {children}
    </span>
  )
}

function Head({ title, desc, sig }: { title: React.ReactNode; desc?: React.ReactNode; sig: string }) {
  return (
    <CardHeader>
      <CardTitle>{title}</CardTitle>
      {desc && <CardDescription>{desc}</CardDescription>}
      <CardAction>
        <Signature>{sig}</Signature>
      </CardAction>
    </CardHeader>
  )
}

/** Piccolo numero etichettato, usato nei footer delle card. */
function Metric({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1">
      <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{label}</span>
      <span className="font-display text-[15px] font-semibold tracking-[-0.02em] tabular-nums">{children}</span>
    </div>
  )
}

/* Pseudo-casuale deterministico: stessi dati a ogni render, nessun salto tra SSR e client. */
const noise = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/* ═════════════════════════ 1 · Vendite ═════════════════════════ */
const SALES = {
  all: { value: 24712.29, delta: 15.4, orders: 412, aov: 59.98, conv: 3.8, data: [32, 38, 35, 44, 41, 52, 49, 58, 63, 60, 71, 78] },
  online: { value: 15231.89, delta: 20.1, orders: 268, aov: 56.83, conv: 4.6, data: [18, 22, 20, 27, 26, 31, 33, 36, 41, 39, 46, 52] },
  store: { value: 9480.4, delta: -3.2, orders: 144, aov: 65.84, conv: 2.9, data: [14, 16, 15, 17, 15, 21, 16, 22, 22, 21, 25, 26] },
} as const
type SalesKey = keyof typeof SALES

function SalesCard() {
  const c = useCopy()
  const [tab, setTab] = useState<SalesKey>("all")
  const s = SALES[tab]
  const up = s.delta >= 0
  const fmtPct = new Intl.NumberFormat(c.locale, { maximumFractionDigits: 1, signDisplay: "always" })
  return (
    <Card className="gap-5">
      <Head title={c.sales.title} desc={c.sales.desc} sig="ticker · tabs" />
      <CardContent className="grid gap-4">
        <AnimatedTabs defaultValue="all" value={tab} onValueChange={(v) => setTab(v as SalesKey)} className="gap-0">
          <AnimatedTabsList className="w-full [&>button]:flex-1">
            {(Object.keys(SALES) as SalesKey[]).map((k) => (
              <AnimatedTabsTrigger key={k} value={k}>
                {c.sales.tabs[k]}
              </AnimatedTabsTrigger>
            ))}
          </AnimatedTabsList>
        </AnimatedTabs>
        <div className="grid gap-1.5">
          <NumberTicker
            value={s.value}
            format="currency"
            locale={c.locale}
            duration={1200}
            className="font-display text-[34px] leading-none font-semibold tracking-[-0.035em]"
          />
          <div className="flex items-center gap-2 text-xs">
            <Badge variant={up ? "success" : "destructive"} className="tabular-nums">
              {fmtPct.format(s.delta)}%
            </Badge>
            <span className="text-muted-foreground">{c.sales.vs}</span>
          </div>
        </div>
        <Sparkline key={tab} data={[...s.data]} className={cn("-mx-1 h-20 w-[calc(100%+0.5rem)]", !up && "text-muted-foreground")} />
      </CardContent>
      <CardFooter className="grid grid-cols-3 gap-3 border-t pt-5 [.border-t]:pt-5">
        <Metric label={c.sales.orders}>
          <NumberTicker value={s.orders} locale={c.locale} duration={900} />
        </Metric>
        <Metric label={c.sales.aov}>
          <NumberTicker value={s.aov} format="currency" locale={c.locale} duration={900} />
        </Metric>
        <Metric label={c.sales.conv}>
          <NumberTicker value={s.conv} decimals={1} locale={c.locale} duration={900} suffix="%" />
        </Metric>
      </CardFooter>
    </Card>
  )
}

/* ═════════════════════════ 2 · Ferie ═════════════════════════ */
function TimeOffCard() {
  const c = useCopy()
  const year = new Date().getFullYear()
  const [range, setRange] = useState<DateRange | undefined>({ from: new Date(year, 11, 21), to: new Date(year + 1, 0, 6) })
  const [sent, setSent] = useState(false)

  const summary = useMemo(() => {
    if (!range?.from || !range.to) return null
    let away = 0
    let used = 0
    const holidays: string[] = []
    for (let d = range.from; d <= range.to; d = addDays(d, 1)) {
      away++
      const h = getItalianHoliday(d)
      if (h && !holidays.includes(h)) holidays.push(h)
      if (weekdayIndex(d) < 5 && !h) used++
    }
    return { away, used, holidays }
  }, [range])

  return (
    <Card className="gap-4">
      <Head title={c.timeOff.title} desc={c.timeOff.desc} sig="calendar · range" />
      <CardContent className="grid gap-4">
        <div className="rounded-xl bg-muted/40 ring-1 ring-border ring-inset dark:bg-muted/25">
          <Calendar
            mode="range"
            selected={range}
            onSelect={(r) => {
              setRange(r)
              setSent(false)
            }}
            defaultMonth={new Date(year, 11, 1)}
            className="mx-auto"
          />
        </div>
        {summary ? (
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-muted/50 px-3.5 py-3 dark:bg-muted/30">
                <div className="font-display text-2xl font-semibold tracking-[-0.03em] tabular-nums">{summary.away}</div>
                <div className="text-xs text-muted-foreground">{c.timeOff.away}</div>
              </div>
              <div className="rounded-xl bg-brand/[0.07] px-3.5 py-3 ring-1 ring-brand/15 ring-inset dark:bg-brand/12">
                <div className="font-display text-2xl font-semibold tracking-[-0.03em] text-brand tabular-nums">{summary.used}</div>
                <div className="text-xs text-muted-foreground">{c.timeOff.used}</div>
              </div>
            </div>
            {summary.holidays.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {summary.holidays.map((h) => (
                  <Badge key={h} variant="secondary">
                    {c.holidays[h] ?? h}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{c.timeOff.pick}</p>
        )}
      </CardContent>
      <CardFooter>
        <Button className="w-full" disabled={!summary || sent} onClick={() => setSent(true)}>
          {sent ? (
            <>
              <Check /> {c.timeOff.sent}
            </>
          ) : (
            c.timeOff.request
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}

/* ═════════════════════════ 3 · Stat card ═════════════════════════ */
function ResponseStat() {
  const c = useCopy()
  const fmt = new Intl.NumberFormat(c.locale, { maximumFractionDigits: 1 })
  return (
    <StatCard
      label={c.stat.label}
      value="1m 48s"
      delta={-18.4}
      invertDelta
      icon={<Timer />}
      data={[7.2, 6.8, 7.4, 6.1, 5.9, 6.3, 5.1, 4.8, 4.2, 4.4, 3.6, 3.1]}
      labels={{
        comparison: c.stat.comparison,
        increase: c.stat.increase,
        decrease: c.stat.decrease,
        noChange: c.stat.noChange,
        formatDelta: (d) => `${d > 0 ? "+" : d < 0 ? "−" : ""}${fmt.format(Math.abs(d))}%`,
      }}
      className="rounded-2xl border-0 bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"
    />
  )
}

/* ═════════════════════════ 4 · Bonifico ═════════════════════════ */
function PayoutCard() {
  const c = useCopy()
  const [step, setStep] = useState(1)
  const [holder, setHolder] = useState("Giulia Bianchi")
  const [iban, setIban] = useState("IT60X0542811101000000123456")
  const [info, setInfo] = useState<IbanInfo | null>(null)
  const valid = info?.valid ?? iban.length === 27

  return (
    <Card className="gap-5">
      <Head title={c.payout.title} desc={c.payout.desc} sig="input-iban" />
      <CardContent className="grid gap-5">
        <Stepper
          size="sm"
          current={step}
          onStepClick={(i) => setStep(Math.max(1, i))}
          steps={c.payout.steps.map((title) => ({ title }))}
          className="-mx-2"
        />
        {step < 2 ? (
          <div className="grid gap-4 motion-safe:animate-in">
            <div className="grid gap-2">
              <Label htmlFor="hx-holder">{c.payout.holder}</Label>
              <Input id="hx-holder" value={holder} onChange={(e) => setHolder(e.target.value)} autoComplete="off" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="hx-iban">{c.payout.iban}</Label>
              <InputIban
                id="hx-iban"
                value={iban}
                showPaste={false}
                onValueChange={(v, i) => {
                  setIban(v)
                  setInfo(i)
                }}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-xl bg-success/8 p-4 ring-1 ring-success/20 ring-inset motion-safe:animate-in dark:bg-success/10">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
              <Landmark className="size-4" />
            </span>
            <div className="grid min-w-0 gap-0.5">
              <p className="text-sm font-semibold">{c.payout.doneTitle}</p>
              <p className="text-sm text-muted-foreground">
                {c.payout.doneDesc} <span className="font-mono text-foreground">•••• {iban.slice(-4)}</span>
              </p>
              <p className="truncate text-xs text-muted-foreground">{holder}</p>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="gap-2">
        {step < 2 ? (
          <Button className="w-full" disabled={!valid || !holder.trim()} onClick={() => setStep(2)}>
            {c.payout.next} <ArrowRight />
          </Button>
        ) : (
          <Button variant="outline" className="w-full" onClick={() => setStep(1)}>
            <ArrowLeft /> {c.payout.edit}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}

/* ═════════════════════════ 5 · Codice fiscale ═════════════════════════ */
function IdentityCard() {
  const c = useCopy()
  return (
    <Card className="gap-5">
      <Head title={c.cf.title} desc={c.cf.desc} sig="codice-fiscale" />
      <CardContent className="grid gap-2">
        <Label htmlFor="hx-cf">{c.cf.label}</Label>
        <InputCodiceFiscale id="hx-cf" defaultValue="RSSMRA85T10A562S" showDetails />
      </CardContent>
      <CardFooter className="gap-2 text-xs text-muted-foreground">
        <CircleCheck className="size-3.5 shrink-0 text-success" />
        {c.cf.note}
      </CardFooter>
    </Card>
  )
}

/* ═════════════════════════ 6 · Upload ═════════════════════════ */
type Upload = { id: string; file: File; progress: number; status: FileItemStatus }

function makeFile(name: string, size: number, type: string) {
  return new File([new Uint8Array(size)], name, { type })
}

function UploadCard() {
  const c = useCopy()
  const [items, setItems] = useState<Upload[]>(() => [
    { id: "a", file: makeFile("contratto-locazione.pdf", 1_240_000, "application/pdf"), progress: 100, status: "done" },
    { id: "b", file: makeFile("inventario-arredi.xlsx", 86_000, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"), progress: 18, status: "uploading" },
  ])

  const uploading = items.some((i) => i.status === "uploading")
  useEffect(() => {
    if (!uploading) return
    const t = window.setInterval(() => {
      setItems((list) =>
        list.map((i) => {
          if (i.status !== "uploading") return i
          const progress = Math.min(100, i.progress + 6 + Math.round(noise(i.progress) * 10))
          return { ...i, progress, status: progress >= 100 ? "done" : "uploading" }
        })
      )
    }, 380)
    return () => window.clearInterval(t)
  }, [uploading])

  return (
    <Card className="gap-5">
      <Head title={c.upload.title} desc={c.upload.desc} sig="file-dropzone" />
      <CardContent className="grid gap-3">
        <FileDropzone
          accept="image/*,.pdf,.xlsx,.csv"
          maxSize={10 * 1024 * 1024}
          title={c.upload.dropTitle}
          description={c.upload.dropDesc}
          onFilesAccepted={(files) =>
            setItems((list) => [
              ...files.map((file) => ({ id: `${file.name}-${file.lastModified}-${Math.random()}`, file, progress: 0, status: "uploading" as const })),
              ...list,
            ])
          }
        />
        <FileList>
          {items.map((i) => (
            <FileItem
              key={i.id}
              file={i.file}
              progress={i.progress}
              status={i.status}
              onRemove={() => setItems((list) => list.filter((x) => x.id !== i.id))}
            />
          ))}
        </FileList>
      </CardContent>
    </Card>
  )
}

/* ═════════════════════════ 7 · Spedizione ═════════════════════════ */
function TrackingCard() {
  const c = useCopy()
  const icons = [<Package key="p" />, <Truck key="t" />, <MapPin key="m" />, <PackageCheck key="c" />]
  const status = ["complete", "complete", "current", "upcoming"] as const
  return (
    <Card className="gap-5">
      <Head title={c.tracking.title} desc={c.tracking.desc} sig="timeline" />
      <CardContent className="grid gap-5">
        <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-3.5 py-2.5 dark:bg-muted/30">
          <Badge dot>{c.tracking.status}</Badge>
          <span className="font-mono text-xs text-muted-foreground">TRK 0847 2291</span>
        </div>
        <Timeline>
          {c.tracking.events.map((e, i) => (
            <TimelineItem
              key={e.t}
              title={e.t}
              description={e.d}
              date={<time className="whitespace-nowrap">{e.when}</time>}
              icon={icons[i]}
              status={status[i]}
              className="pb-6"
            />
          ))}
        </Timeline>
      </CardContent>
    </Card>
  )
}

/* ═════════════════════════ 8 · Heatmap ═════════════════════════ */
function HeatmapCard() {
  const c = useCopy()
  const fmt = new Intl.NumberFormat(c.locale)
  const { data, total, streak } = useMemo(() => {
    const today = new Date()
    const days: ContributionDay[] = []
    let total = 0
    for (let i = 0; i < 120; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i)
      const weekend = d.getDay() === 0 || d.getDay() === 6
      const r = noise(i)
      // Ultimi giorni sempre attivi: la serie corrente si vede.
      const count = i < 9 ? 2 + Math.round(r * 8) : weekend ? (r > 0.75 ? Math.round(r * 3) : 0) : r > 0.18 ? Math.round(r * r * 14) : 0
      total += count
      const pad = (n: number) => String(n).padStart(2, "0")
      days.push({ date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, count })
    }
    let streak = 0
    while (streak < days.length && days[streak].count > 0) streak++
    return { data: days, total, streak }
  }, [])

  return (
    <Card className="gap-5">
      <Head title={c.heat.title} desc={c.heat.desc} sig="heatmap" />
      <CardContent className="grid gap-4">
        <div className="flex items-end gap-6">
          <Metric label={c.heat.total}>
            <span className="text-2xl">{fmt.format(total)}</span>
          </Metric>
          <Metric label={c.heat.streak}>
            <span className="text-2xl text-brand">{streak}</span>
          </Metric>
        </div>
        <ContributionHeatmap
          data={data}
          weeks={16}
          showTotal={false}
          showLegend={false}
          formatCount={(n) => (n === 0 ? c.heat.none : n === 1 ? c.heat.one : c.heat.many(fmt.format(n)))}
        />
      </CardContent>
    </Card>
  )
}

/* ═════════════════════════ 9 · Prezzo ═════════════════════════ */
const PRICE_MAX = 600
const BUCKETS = Array.from({ length: 30 }, (_, i) => {
  // Distribuzione a campana spostata verso i prezzi medio-bassi, con un po' di rumore.
  const x = i / 29
  const bell = Math.exp(-((x - 0.32) ** 2) / 0.045) + 0.35 * Math.exp(-((x - 0.72) ** 2) / 0.02)
  return Math.max(1, Math.round(bell * 22 + noise(i + 40) * 6))
})

function PriceCard() {
  const c = useCopy()
  const [range, setRange] = useState([90, 320])
  const money = new Intl.NumberFormat(c.locale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
  const size = PRICE_MAX / BUCKETS.length
  const top = Math.max(...BUCKETS)
  const count = BUCKETS.reduce((sum, n, i) => (i * size >= range[0] && (i + 1) * size <= range[1] ? sum + n : sum), 0)

  return (
    <Card className="gap-5">
      <Head title={c.price.title} desc={c.price.desc} sig="slider · range" />
      <CardContent className="grid gap-4">
        <div>
          <div aria-hidden className="flex h-16 items-end gap-[3px] px-2">
            {BUCKETS.map((n, i) => {
              const inside = i * size >= range[0] && (i + 1) * size <= range[1]
              return (
                <span
                  key={i}
                  style={{ height: `${(n / top) * 100}%` }}
                  className={cn(
                    "flex-1 rounded-t-[3px] transition-colors duration-200",
                    inside ? "bg-brand/75 dark:bg-brand/80" : "bg-foreground/10"
                  )}
                />
              )
            })}
          </div>
          <Slider
            value={range}
            onValueChange={setRange}
            min={0}
            max={PRICE_MAX}
            step={10}
            thumbLabels={c.price.thumbs}
            getValueText={(v) => money.format(v)}
            className="-mt-px"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[c.price.min, c.price.max].map((label, i) => (
            <div key={label} className="rounded-[10px] bg-muted/50 px-3 py-2 shadow-[inset_0_0_0_1px_var(--border)]">
              <div className="text-[11px] text-muted-foreground">{label}</div>
              <div className="text-sm font-medium tabular-nums">{money.format(range[i])}{i === 1 && range[1] === PRICE_MAX ? "+" : ""}</div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="justify-between gap-3">
        <span className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground tabular-nums">{count}</span> {c.price.results}
        </span>
        <Button size="sm">{c.price.show}</Button>
      </CardFooter>
    </Card>
  )
}

/* ═════════════════════════ 10 · Recensione ═════════════════════════ */
function ReviewCard() {
  const c = useCopy()
  const [stars, setStars] = useState(4)
  const [sent, setSent] = useState(false)
  return (
    <Card className="gap-5">
      <CardHeader>
        <div className="flex items-center gap-3">
          <Avatar src="https://i.pravatar.cc/96?img=45" fallback="LC" className="size-9" />
          <div className="grid gap-0.5">
            <CardTitle className="text-[15px]">{c.review.title}</CardTitle>
            <CardDescription className="text-xs">{c.review.desc}</CardDescription>
          </div>
        </div>
        <CardAction>
          <Signature>rating</Signature>
        </CardAction>
      </CardHeader>
      {sent ? (
        <CardContent className="grid justify-items-center gap-3 py-4 text-center motion-safe:animate-in">
          <span className="flex size-10 items-center justify-center rounded-full bg-success/12 text-success">
            <Check className="size-5" />
          </span>
          <p className="text-sm font-medium">{c.review.thanks}</p>
          <Button variant="ghost" size="sm" onClick={() => setSent(false)}>
            {c.review.again}
          </Button>
        </CardContent>
      ) : (
        <>
          <CardContent className="grid gap-4">
            <div className="flex items-center justify-between gap-3">
              <Rating value={stars} onValueChange={setStars} size="lg" labels={c.review.labels} />
              <span className="text-sm font-medium text-muted-foreground">{stars ? c.review.labels[Math.ceil(stars) - 1] : c.review.pick}</span>
            </div>
            <Textarea placeholder={c.review.placeholder} aria-label={c.review.placeholder} className="min-h-20 resize-none" />
          </CardContent>
          <CardFooter>
            <Button className="w-full" disabled={!stars} onClick={() => setSent(true)}>
              {c.review.submit}
            </Button>
          </CardFooter>
        </>
      )}
    </Card>
  )
}

/* ═════════════════════════ 11 · Assistente AI ═════════════════════════ */
function AssistantCard() {
  const c = useCopy()
  return (
    <SpotlightCard className="gap-5 rounded-2xl border-0 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {c.ai.title}
          <Badge variant="success" dot className="font-sans">
            {c.ai.live}
          </Badge>
        </CardTitle>
        <CardDescription>{c.ai.desc}</CardDescription>
        <CardAction>
          <Signature>spotlight</Signature>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label>{c.ai.model}</Label>
          <ModelSelector key={c.locale} models={c.ai.models} defaultValue="atlas" labels={c.ai.labels} className="w-full" contentWidth={300} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="hx-sources">{c.ai.topics}</Label>
          <TagInput key={c.locale} id="hx-sources" defaultValue={c.ai.tags} suggestions={c.ai.suggestions} maxTags={6} hint={false} />
        </div>
      </CardContent>
      <CardFooter className="justify-between gap-3 border-t pt-5 [.border-t]:pt-5">
        <Label htmlFor="hx-cite" className="font-normal text-muted-foreground">
          {c.ai.cite}
        </Label>
        <Switch id="hx-cite" defaultChecked />
      </CardFooter>
    </SpotlightCard>
  )
}

/* ═════════════════════════ 12 · Registrazione ═════════════════════════ */
const REQ_TESTS = [
  (v: string) => v.length >= 8,
  (v: string) => /[A-Z]/.test(v),
  (v: string) => /[a-z]/.test(v),
  (v: string) => /\d/.test(v),
  (v: string) => /[^A-Za-z0-9\s]/.test(v),
]

function SignupCard() {
  const c = useCopy()
  const requirements = useMemo<PasswordRequirement[]>(() => c.signup.reqs.map((label, i) => ({ label, test: REQ_TESTS[i] })), [c])
  return (
    <Card className="gap-5">
      <Head title={c.signup.title} desc={c.signup.desc} sig="password" />
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="hx-email">{c.signup.email}</Label>
          <Input id="hx-email" type="email" defaultValue="giulia@trattoria.it" autoComplete="off" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="hx-pass">{c.signup.password}</Label>
          <PasswordStrength id="hx-pass" defaultValue="Tiramisu24" requirements={requirements} autoComplete="new-password" />
        </div>
      </CardContent>
      <CardFooter>
        <Button variant="brand" className="w-full">
          {c.signup.cta}
        </Button>
      </CardFooter>
    </Card>
  )
}

/* ═════════════════════════ Mosaico ═════════════════════════ */
/* L'ultima card di ogni colonna si allunga: i fondi restano allineati. */
const column = "flex flex-col gap-4 [&>*:last-child]:flex-1"

export function HomeExamples() {
  return (
    <div className="grid items-stretch gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div className={column}>
        <SalesCard />
        <UploadCard />
        <ReviewCard />
      </div>
      <div className={column}>
        <ResponseStat />
        <TimeOffCard />
        <PriceCard />
      </div>
      <div className={column}>
        <AssistantCard />
        <HeatmapCard />
        <SignupCard />
      </div>
      <div className={column}>
        <PayoutCard />
        <IdentityCard />
        <TrackingCard />
      </div>
    </div>
  )
}
