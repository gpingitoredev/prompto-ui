import * as React from "react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import {
  ArrowUpRight,
  Bell,
  Coffee,
  Download,
  Euro,
  Gem,
  Headphones,
  Lamp,
  Menu,
  Percent,
  Search,
  Shirt,
  ShoppingCart,
  Store,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Watch,
  X,
} from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

/* ───────────────── Formattazione (it-IT) ───────────────── */
const eur = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", useGrouping: "always" })
const eur0 = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" })
const eurCompact = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", notation: "compact", maximumFractionDigits: 1 })
const num = new Intl.NumberFormat("it-IT", { useGrouping: "always" })
const pct = new Intl.NumberFormat("it-IT", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 })
const time = new Intl.DateTimeFormat("it-IT", { hour: "2-digit", minute: "2-digit" })

/* ───────────────── Dati di esempio ───────────────── */
type Period = "oggi" | "7g" | "30g" | "anno"
const PERIODS: { value: Period; label: string; compare: string }[] = [
  { value: "oggi", label: "Oggi", compare: "rispetto a ieri" },
  { value: "7g", label: "7 giorni", compare: "rispetto alla settimana prima" },
  { value: "30g", label: "30 giorni", compare: "rispetto al mese precedente" },
  { value: "anno", label: "Anno", compare: "rispetto al 2025" },
]

const KPI: Record<Period, { revenue: number; orders: number; customers: number; conversion: number; d: [number, number, number, number] }> = {
  oggi: { revenue: 4826.4, orders: 112, customers: 38, conversion: 0.0291, d: [6.4, 3.1, -2.4, 0.4] },
  "7g": { revenue: 31940.9, orders: 708, customers: 241, conversion: 0.0318, d: [9.8, 7.2, 4.5, 0.6] },
  "30g": { revenue: 128430.75, orders: 2847, customers: 1932, conversion: 0.0324, d: [14.2, 11.6, -1.8, 0.3] },
  anno: { revenue: 1248902.1, orders: 27461, customers: 15208, conversion: 0.0307, d: [22.4, 18.9, 12.1, -0.2] },
}

const CHANNELS = {
  sito: { label: "Sito web", color: "var(--chart-1)" },
  marketplace: { label: "Marketplace", color: "var(--chart-2)" },
  social: { label: "Social", color: "var(--chart-3)" },
  negozio: { label: "Negozio fisico", color: "var(--chart-4)" },
} as const
type Channel = keyof typeof CHANNELS

const MONTHLY = [
  { m: "Gen", sito: 42800, marketplace: 23100, social: 9800, negozio: 18200 },
  { m: "Feb", sito: 39600, marketplace: 21900, social: 10400, negozio: 16900 },
  { m: "Mar", sito: 46200, marketplace: 25800, social: 12100, negozio: 19400 },
  { m: "Apr", sito: 48900, marketplace: 26300, social: 13600, negozio: 20100 },
  { m: "Mag", sito: 51200, marketplace: 27900, social: 14900, negozio: 21800 },
  { m: "Giu", sito: 47300, marketplace: 29400, social: 15800, negozio: 23600 },
  { m: "Lug", sito: 44100, marketplace: 31200, social: 14200, negozio: 25900 },
  { m: "Ago", sito: 38700, marketplace: 28600, social: 11900, negozio: 27400 },
  { m: "Set", sito: 49800, marketplace: 30100, social: 16700, negozio: 21200 },
  { m: "Ott", sito: 53600, marketplace: 32900, social: 18400, negozio: 22800 },
  { m: "Nov", sito: 61900, marketplace: 38700, social: 22300, negozio: 26100 },
  { m: "Dic", sito: 58400, marketplace: 35200, social: 19800, negozio: 29600 },
]

type OrderStatus = "Pagato" | "Spedito" | "In elaborazione" | "Rimborsato"
const ORDERS: { id: string; name: string; city: string; items: number; total: number; status: OrderStatus; at: Date; img?: number }[] = [
  { id: "#ORD-10482", name: "Chiara Romano", city: "Milano", items: 3, total: 189.9, status: "Pagato", at: new Date(2026, 11, 9, 10, 42), img: 32 },
  { id: "#ORD-10481", name: "Lorenzo Ferrari", city: "Torino", items: 1, total: 74.5, status: "In elaborazione", at: new Date(2026, 11, 9, 10, 18) },
  { id: "#ORD-10480", name: "Martina Greco", city: "Napoli", items: 5, total: 312.4, status: "Spedito", at: new Date(2026, 11, 9, 9, 55), img: 45 },
  { id: "#ORD-10479", name: "Federico Bruno", city: "Bologna", items: 2, total: 129, status: "Pagato", at: new Date(2026, 11, 9, 9, 31), img: 13 },
  { id: "#ORD-10478", name: "Alessia Rizzo", city: "Palermo", items: 1, total: 54.9, status: "Rimborsato", at: new Date(2026, 11, 9, 8, 47) },
  { id: "#ORD-10477", name: "Tommaso De Luca", city: "Firenze", items: 4, total: 248.6, status: "Spedito", at: new Date(2026, 11, 9, 8, 12), img: 68 },
]

const STATUS_DOT: Record<OrderStatus, string> = {
  Pagato: "bg-success",
  Spedito: "bg-chart-2",
  "In elaborazione": "bg-warning",
  Rimborsato: "bg-destructive",
}

const PRODUCTS = [
  { name: "Miscela Espresso Classica 1 kg", cat: "Caffè", sold: 1284, revenue: 28248, icon: Coffee, tone: "bg-chart-1/15 text-chart-1" },
  { name: "Felpa in cotone biologico", cat: "Abbigliamento", sold: 862, revenue: 51634.4, icon: Shirt, tone: "bg-chart-2/15 text-chart-2" },
  { name: "Cuffie wireless Studio", cat: "Elettronica", sold: 541, revenue: 64379, icon: Headphones, tone: "bg-chart-3/15 text-chart-3 dark:bg-chart-3/20" },
  { name: "Lampada da tavolo Arco", cat: "Casa", sold: 403, revenue: 36270, icon: Lamp, tone: "bg-chart-4/20 text-chart-4" },
  { name: "Orologio Milano Automatico", cat: "Accessori", sold: 196, revenue: 58604, icon: Watch, tone: "bg-chart-5/15 text-chart-5" },
  { name: "Orecchini in argento", cat: "Gioielli", sold: 174, revenue: 15486, icon: Gem, tone: "bg-primary/10 text-primary" },
]

const REGIONS = [
  { name: "Lombardia", value: 30820, delta: 8.2 },
  { name: "Lazio", value: 19260, delta: 5.4 },
  { name: "Veneto", value: 14130, delta: 11.9 },
  { name: "Emilia-Romagna", value: 12840, delta: 3.1 },
  { name: "Piemonte", value: 10270, delta: -2.6 },
  { name: "Campania", value: 9630, delta: 6.7 },
  { name: "Toscana", value: 8990, delta: 1.8 },
  { name: "Sicilia", value: 7710, delta: -0.9 },
]

const initials = (n: string) => n.split(" ").map((p) => p[0]).slice(0, 2).join("")
const signed = (n: number) => `${n >= 0 ? "+" : "−"}${String(Math.abs(n)).replace(".", ",")}%`

/* ───────────────── Navigazione superiore ───────────────── */
const LINKS = ["Panoramica", "Ordini", "Prodotti", "Clienti", "Marketing", "Report"]

function TopNav() {
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState("Panoramica")
  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])
  const link = (l: string, mobile = false) => (
    <a
      key={l}
      href="#"
      aria-current={active === l ? "page" : undefined}
      onClick={(e) => {
        e.preventDefault()
        setActive(l)
        setOpen(false)
      }}
      className={cn(
        "rounded-md text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[current=page]:text-foreground",
        mobile ? "flex h-10 items-center px-3 hover:bg-accent aria-[current=page]:bg-accent aria-[current=page]:font-medium" : "relative px-3 py-2 aria-[current=page]:font-medium"
      )}
    >
      {l}
      {!mobile && active === l && <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-foreground" />}
    </a>
  )
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-4 px-4 md:px-6 lg:px-8">
        <a href="#" onClick={(e) => e.preventDefault()} className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Store className="size-4" />
          </span>
          <span className="hidden sm:inline">Bottega Aurora</span>
        </a>
        <nav aria-label="Sezioni" className="hidden items-center md:flex">
          {LINKS.map((l) => link(l))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <Button variant="ghost" size="icon-sm" aria-label="Cerca">
            <Search />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Notifiche, 5 non lette" className="relative">
            <Bell />
            <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive ring-2 ring-background" />
          </Button>
          <Avatar src="https://i.pravatar.cc/96?img=11" fallback="AM" className="ml-1 size-8" />
          <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label={open ? "Chiudi menu" : "Apri menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav aria-label="Sezioni" className="animate-in border-t bg-background px-2 py-2 shadow-sm md:hidden">
          {LINKS.map((l) => link(l, true))}
        </nav>
      )}
    </header>
  )
}

/* ───────────────── KPI ───────────────── */
function KpiStrip({ period }: { period: Period }) {
  const k = KPI[period]
  const compare = PERIODS.find((p) => p.value === period)!.compare
  const items = [
    { label: "Ricavi", value: eur.format(k.revenue), icon: Euro, d: k.d[0] },
    { label: "Ordini", value: num.format(k.orders), icon: ShoppingCart, d: k.d[1] },
    { label: "Nuovi clienti", value: num.format(k.customers), icon: UserPlus, d: k.d[2] },
    { label: "Tasso di conversione", value: pct.format(k.conversion), icon: Percent, d: k.d[3], pt: true },
  ]
  return (
    <Card className="grid grid-cols-1 gap-0 overflow-hidden py-0 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((it, i) => {
        const up = it.d >= 0
        const T = up ? TrendingUp : TrendingDown
        return (
          <div
            key={it.label}
            className={cn(
              "flex flex-col gap-3 p-5",
              i > 0 && "border-t sm:border-t-0",
              i % 2 === 1 && "sm:border-l",
              i >= 2 && "sm:border-t xl:border-t-0",
              i === 2 && "xl:border-l"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{it.label}</span>
              <span className="flex size-8 items-center justify-center rounded-md border bg-muted/40 text-muted-foreground">
                <it.icon className="size-4" />
              </span>
            </div>
            <div className="text-2xl font-semibold tracking-tight tabular-nums lg:text-[1.75rem]">{it.value}</div>
            <div className="flex items-center gap-1.5 text-xs">
              <span className={cn("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-medium tabular-nums", up ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>
                <T className="size-3" />
                {it.pt ? `${up ? "+" : "−"}${String(Math.abs(it.d)).replace(".", ",")} pt` : signed(it.d)}
              </span>
              <span className="truncate text-muted-foreground">{compare}</span>
            </div>
          </div>
        )
      })}
    </Card>
  )
}

/* ───────────────── Grafico per canale ───────────────── */
type TooltipEntry = { dataKey?: unknown; value?: unknown }

function ChannelTooltip({ active, payload, label }: { active?: boolean; payload?: ReadonlyArray<TooltipEntry>; label?: unknown }) {
  if (!active || !payload?.length) return null
  const total = payload.reduce((s, p) => s + Number(p.value ?? 0), 0)
  return (
    <div className="min-w-48 rounded-lg border bg-popover px-3 py-2.5 text-xs text-popover-foreground shadow-lg">
      <p className="mb-2 font-medium">{String(label)} 2026</p>
      <div className="grid gap-1.5">
        {[...payload].reverse().map((p) => {
          const c = CHANNELS[p.dataKey as Channel]
          return (
            <div key={String(p.dataKey)} className="flex items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: c.color }} />
              <span className="text-muted-foreground">{c.label}</span>
              <span className="ml-auto pl-4 font-mono font-medium tabular-nums">{eur0.format(Number(p.value))}</span>
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex items-center justify-between border-t pt-2">
        <span className="text-muted-foreground">Totale</span>
        <span className="font-mono font-semibold tabular-nums">{eur0.format(total)}</span>
      </div>
    </div>
  )
}

function ChannelChart() {
  const [hidden, setHidden] = React.useState<Channel[]>([])
  const visible = (Object.keys(CHANNELS) as Channel[]).filter((c) => !hidden.includes(c))
  const toggle = (c: Channel) =>
    setHidden((h) => (h.includes(c) ? h.filter((x) => x !== c) : h.length === 3 ? h : [...h, c]))
  const yearTotal = MONTHLY.reduce((s, m) => s + visible.reduce((a, c) => a + m[c], 0), 0)
  return (
    <Card className="gap-5">
      <CardHeader>
        <CardTitle>Ricavi per canale</CardTitle>
        <CardDescription>Gennaio – dicembre 2026 · clicca un canale per nasconderlo</CardDescription>
        <CardAction className="text-right">
          <p className="text-xs text-muted-foreground">Totale anno</p>
          <p className="text-lg font-semibold tabular-nums">{eurCompact.format(yearTotal)}</p>
        </CardAction>
      </CardHeader>
      <CardContent className="grid flex-1 grid-rows-[auto_1fr] gap-4 px-2 sm:px-6">
        <div className="flex flex-wrap gap-1.5 px-4 sm:px-0" role="group" aria-label="Canali visibili">
          {(Object.keys(CHANNELS) as Channel[]).map((c) => {
            const on = !hidden.includes(c)
            return (
              <button
                key={c}
                aria-pressed={on}
                onClick={() => toggle(c)}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium outline-none transition-all focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  on ? "bg-background shadow-xs dark:bg-input/30" : "border-dashed text-muted-foreground opacity-60"
                )}
              >
                <span className="size-2 rounded-full" style={{ background: on ? CHANNELS[c].color : "var(--muted-foreground)" }} />
                {CHANNELS[c].label}
              </button>
            )
          })}
        </div>
        <div className="h-72 w-full xl:h-auto xl:min-h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MONTHLY} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barCategoryGap="22%">
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="m" tickLine={false} axisLine={false} tickMargin={10} fontSize={12} tick={{ fill: "var(--muted-foreground)" }} interval="preserveStartEnd" minTickGap={4} />
              <YAxis
                width={48}
                tickLine={false}
                axisLine={false}
                fontSize={12}
                tick={{ fill: "var(--muted-foreground)" }}
                tickFormatter={(v: number) => eurCompact.format(v)}
              />
              <Tooltip content={<ChannelTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.6, radius: 6 }} />
              {visible.map((c, i) => (
                <Bar
                  key={c}
                  dataKey={c}
                  stackId="canali"
                  fill={CHANNELS[c].color}
                  radius={i === visible.length - 1 ? [5, 5, 0, 0] : 0}
                  maxBarSize={36}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

/* ───────────────── Regioni ───────────────── */
function RegionsCard() {
  const total = REGIONS.reduce((s, r) => s + r.value, 0)
  const max = REGIONS[0].value
  return (
    <Card className="gap-5">
      <CardHeader>
        <CardTitle>Vendite per regione</CardTitle>
        <CardDescription>Ultimi 30 giorni · {eur0.format(total)}</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" className="-mr-2 text-muted-foreground">
            Dettagli <ArrowUpRight />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-3.5">
          {REGIONS.map((r, i) => {
            const share = r.value / total
            return (
              <li key={r.name} className="grid gap-1.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="w-4 text-xs text-muted-foreground tabular-nums">{i + 1}</span>
                    <span className="truncate font-medium">{r.name}</span>
                  </span>
                  <span className="flex shrink-0 items-baseline gap-2.5 tabular-nums">
                    <span className={cn("text-xs", r.delta >= 0 ? "text-success" : "text-destructive")}>{signed(r.delta)}</span>
                    <span className="w-20 text-right font-medium">{eur0.format(r.value)}</span>
                  </span>
                </div>
                <div className="ml-6 flex items-center gap-2.5">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={`Quota ${r.name}`} aria-valuenow={Math.round(share * 100)} aria-valuemin={0} aria-valuemax={100}>
                    <div className={cn("h-full rounded-full", i === 0 ? "bg-chart-1" : "bg-chart-1/60")} style={{ width: `${(r.value / max) * 100}%` }} />
                  </div>
                  <span className="w-11 text-right text-xs text-muted-foreground tabular-nums">{pct.format(share)}</span>
                </div>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}

/* ───────────────── Ordini recenti ───────────────── */
function OrdersCard() {
  return (
    <Card className="gap-0 pb-0">
      <CardHeader className="pb-4">
        <CardTitle>Ordini recenti</CardTitle>
        <CardDescription>Oggi sono arrivati 112 ordini</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm">Vedi tutti</Button>
        </CardAction>
      </CardHeader>
      <ul className="divide-y border-t">
        {ORDERS.map((o) => (
          <li key={o.id} className="flex items-center gap-3 px-6 py-3 transition-colors hover:bg-muted/40">
            <Avatar src={o.img ? `https://i.pravatar.cc/64?img=${o.img}` : undefined} fallback={initials(o.name)} className="size-9" />
            <div className="grid min-w-0 flex-1 gap-0.5">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-medium">{o.name}</span>
                <span className="hidden font-mono text-xs text-muted-foreground sm:inline">{o.id}</span>
              </div>
              <span className="truncate text-xs text-muted-foreground">
                {o.city} · {o.items} {o.items === 1 ? "articolo" : "articoli"} · {time.format(o.at)}
              </span>
            </div>
            <div className="grid justify-items-end gap-1">
              <span className={cn("text-sm font-medium tabular-nums", o.status === "Rimborsato" && "text-muted-foreground line-through")}>{eur.format(o.total)}</span>
              <Badge variant="outline" className="gap-1.5 px-1.5 text-[11px] font-normal">
                <span className={cn("size-1.5 rounded-full", STATUS_DOT[o.status])} />
                {o.status}
              </Badge>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/* ───────────────── Prodotti più venduti ───────────────── */
function ProductsCard() {
  const [sort, setSort] = React.useState<"sold" | "revenue">("sold")
  const list = [...PRODUCTS].sort((a, b) => b[sort] - a[sort])
  const max = list[0][sort]
  return (
    <Card className="gap-5">
      <CardHeader>
        <CardTitle>Prodotti più venduti</CardTitle>
        <CardDescription>Classifica degli ultimi 30 giorni</CardDescription>
        <CardAction>
          <Tabs defaultValue="sold" value={sort} onValueChange={(v) => setSort(v as "sold" | "revenue")}>
            <TabsList aria-label="Ordina per" className="h-8">
              <TabsTrigger value="sold" className="px-2.5 text-xs">Unità</TabsTrigger>
              <TabsTrigger value="revenue" className="px-2.5 text-xs">Ricavi</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-4">
          {list.map((p) => (
            <li key={p.name} className="flex items-center gap-3">
              <div className={cn("relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg", p.tone)} aria-hidden="true">
                <div className="absolute -top-3 -right-3 size-8 rounded-full bg-current opacity-10" />
                <p.icon className="relative size-5" />
              </div>
              <div className="grid min-w-0 flex-1 gap-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-sm font-medium">{p.name}</span>
                  <span className="shrink-0 text-sm font-medium tabular-nums">{sort === "sold" ? num.format(p.sold) : eurCompact.format(p.revenue)}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-24 truncate text-xs text-muted-foreground">{p.cat}</span>
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-foreground/70 transition-[width] duration-500" style={{ width: `${(p[sort] / max) * 100}%` }} />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

/* ───────────────── Pagina ───────────────── */
export default function DashboardVendite() {
  const [period, setPeriod] = React.useState<Period>("30g")
  return (
    <div className="min-h-svh bg-muted/30 text-foreground dark:bg-background">
      <TopNav />
      <main className="mx-auto flex max-w-[1400px] flex-col gap-6 p-4 md:p-6 lg:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="grid gap-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">Vendite</h1>
              <Badge variant="success" className="gap-1.5">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-75" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-success" />
                </span>
                Live
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">Il tuo negozio online e i punti vendita, in un unico colpo d'occhio.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Tabs defaultValue="30g" value={period} onValueChange={(v) => setPeriod(v as Period)}>
              <TabsList aria-label="Periodo">
                {PERIODS.map((p) => (
                  <TabsTrigger key={p.value} value={p.value} className="px-3">
                    {p.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <Button variant="outline" size="sm" className="h-9">
              <Download /> <span className="hidden sm:inline">Esporta</span>
            </Button>
          </div>
        </div>

        <KpiStrip period={period} />

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <ChannelChart />
          <RegionsCard />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <OrdersCard />
          <ProductsCard />
        </div>
      </main>
    </div>
  )
}
