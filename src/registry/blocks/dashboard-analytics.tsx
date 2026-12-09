import * as React from "react"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import {
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CircleCheck,
  CircleDashed,
  Clock,
  CreditCard,
  Database,
  Download,
  FileSearch,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LifeBuoy,
  ChartSpline,
  LoaderCircle,
  LogOut,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Sparkles,
  TrendingDown,
  TrendingUp,
  User,
  Users,
  X,
} from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

/* ───────────────── Formattazione (it-IT) ───────────────── */
const eur = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", useGrouping: "always" })
const num = new Intl.NumberFormat("it-IT", { useGrouping: "always" })
const dayShort = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short" })
const dayLong = new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

/* ───────────────── Dati di esempio (deterministici) ───────────────── */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

const TODAY = new Date(2026, 11, 9)

const visitors = (() => {
  const r = seeded(42)
  return Array.from({ length: 90 }, (_, i) => {
    const d = new Date(TODAY)
    d.setDate(TODAY.getDate() - (89 - i))
    const weekend = d.getDay() === 0 || d.getDay() === 6
    const trend = 1 + i / 160
    return {
      t: d.getTime(),
      desktop: Math.round((weekend ? 190 : 290) * trend + r() * 140),
      mobile: Math.round((weekend ? 260 : 170) * trend + r() * 110),
    }
  })
})()

const SERIES = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
} as const

type Range = "7g" | "30g" | "90g"
const RANGES: { value: Range; label: string; long: string; days: number }[] = [
  { value: "7g", label: "7 giorni", long: "Ultimi 7 giorni", days: 7 },
  { value: "30g", label: "30 giorni", long: "Ultimi 30 giorni", days: 30 },
  { value: "90g", label: "3 mesi", long: "Ultimi 3 mesi", days: 90 },
]

const KPIS = [
  { label: "Ricavi totali", value: eur.format(48290.5), delta: 12.5, note: "In crescita questo mese", sub: "Visitatori degli ultimi 6 mesi", spark: [12, 18, 15, 22, 20, 27, 26, 31] },
  { label: "Nuovi clienti", value: num.format(1234), delta: -4.2, note: "In calo del 4% nel periodo", sub: "L'acquisizione richiede attenzione", spark: [30, 28, 31, 26, 27, 24, 25, 22] },
  { label: "Account attivi", value: num.format(45678), delta: 8.1, note: "Ottima fidelizzazione", sub: "Il coinvolgimento supera gli obiettivi", spark: [20, 22, 21, 25, 27, 26, 29, 32] },
  { label: "Tasso di crescita", value: "4,5%", delta: 1.3, note: "Andamento costante", sub: "In linea con le previsioni annuali", spark: [14, 15, 15, 17, 16, 18, 18, 19] },
]

type Status = "Completato" | "In corso" | "In revisione" | "Bozza"
const DOCS: { id: number; title: string; type: string; status: Status; owner: string; avatar: number; updated: Date; pages: number }[] = [
  { id: 1, title: "Relazione trimestrale Q4 2026", type: "Report", status: "In revisione", owner: "Giulia Bianchi", avatar: 47, updated: new Date(2026, 11, 9), pages: 24 },
  { id: 2, title: "Piano marketing 2027", type: "Strategia", status: "In corso", owner: "Marco Esposito", avatar: 12, updated: new Date(2026, 11, 8), pages: 18 },
  { id: 3, title: "Contratto fornitura Ferretti Srl", type: "Contratto", status: "Completato", owner: "Francesca Ricci", avatar: 32, updated: new Date(2026, 11, 7), pages: 9 },
  { id: 4, title: "Analisi abbandono clienti", type: "Analisi", status: "In corso", owner: "Alessandro Conti", avatar: 53, updated: new Date(2026, 11, 5), pages: 31 },
  { id: 5, title: "Budget operativo 2027", type: "Finanza", status: "Bozza", owner: "Elena Marino", avatar: 44, updated: new Date(2026, 11, 4), pages: 12 },
  { id: 6, title: "Procedura di onboarding", type: "Procedura", status: "Completato", owner: "Davide Gallo", avatar: 59, updated: new Date(2026, 11, 2), pages: 7 },
  { id: 7, title: "Audit accessibilità sito web", type: "Report", status: "In revisione", owner: "Sara Colombo", avatar: 25, updated: new Date(2026, 10, 28), pages: 15 },
]

const STATUS_ICON: Record<Status, React.ReactNode> = {
  Completato: <CircleCheck className="text-success" />,
  "In corso": <LoaderCircle className="text-muted-foreground" />,
  "In revisione": <Clock className="text-warning" />,
  Bozza: <CircleDashed className="text-muted-foreground" />,
}

/* ───────────────── Utility: chiusura su click esterno / Escape ───────────────── */
function useDismiss<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = React.useRef<T>(null)
  React.useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open, onClose])
  return ref
}

/* ───────────────── Sidebar ───────────────── */
const NAV = [
  {
    title: "Generale",
    items: [
      { label: "Panoramica", icon: LayoutDashboard, active: true },
      { label: "Analisi", icon: ChartSpline },
      { label: "Progetti", icon: FolderKanban, count: 12 },
      { label: "Team", icon: Users },
    ],
  },
  {
    title: "Documenti",
    items: [
      { label: "Archivio dati", icon: Database },
      { label: "Report", icon: FileText, count: 3 },
      { label: "Assistente", icon: Sparkles, badge: "Nuovo" },
    ],
  },
]

function UserMenu() {
  const [open, setOpen] = React.useState(false)
  const close = React.useCallback(() => setOpen(false), [])
  const ref = useDismiss<HTMLDivElement>(open, close)
  return (
    <div ref={ref} className="relative">
      {open && (
        <div
          role="menu"
          className="absolute right-0 bottom-full left-0 z-50 mb-2 animate-in rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
        >
          <div className="px-2 py-1.5">
            <p className="text-sm font-medium">Giulia Bianchi</p>
            <p className="truncate text-xs text-muted-foreground">giulia@aurora.it</p>
          </div>
          <div className="-mx-1 my-1 h-px bg-border" />
          {[
            { l: "Profilo", i: User },
            { l: "Fatturazione", i: CreditCard },
            { l: "Notifiche", i: Bell },
          ].map(({ l, i: I }) => (
            <button key={l} role="menuitem" onClick={close} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent focus-visible:bg-accent [&_svg]:size-4 [&_svg]:text-muted-foreground">
              <I /> {l}
            </button>
          ))}
          <div className="-mx-1 my-1 h-px bg-border" />
          <button role="menuitem" onClick={close} className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent focus-visible:bg-accent [&_svg]:size-4 [&_svg]:text-muted-foreground">
            <LogOut /> Esci
          </button>
        </div>
      )}
      <button
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-2 text-left outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/50 aria-expanded:bg-sidebar-accent"
      >
        <Avatar src="https://i.pravatar.cc/96?img=47" fallback="GB" className="size-8 rounded-lg" />
        <span className="grid min-w-0 flex-1 leading-tight">
          <span className="truncate text-sm font-medium">Giulia Bianchi</span>
          <span className="truncate text-xs text-muted-foreground">giulia@aurora.it</span>
        </span>
        <ChevronsUpDown className="size-4 text-muted-foreground" />
      </button>
    </div>
  )
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-2 p-3">
      <div className="flex items-center gap-2.5 px-2 py-1.5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <ChartSpline className="size-4" />
        </div>
        <div className="grid leading-tight">
          <span className="text-sm font-semibold">Aurora Analytics</span>
          <span className="text-xs text-muted-foreground">Piano Business</span>
        </div>
      </div>
      <nav aria-label="Navigazione principale" className="-mx-1 mt-2 flex-1 overflow-y-auto px-1">
        {NAV.map((section) => (
          <div key={section.title} className="mb-4">
            <p className="px-2 pb-1.5 text-xs font-medium text-muted-foreground">{section.title}</p>
            <ul className="grid gap-0.5">
              {section.items.map((it) => (
                <li key={it.label}>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault()
                      onNavigate?.()
                    }}
                    aria-current={"active" in it && it.active ? "page" : undefined}
                    className={cn(
                      "flex h-8 items-center gap-2.5 rounded-md px-2 text-sm outline-none transition-colors",
                      "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/50",
                      "aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium aria-[current=page]:text-sidebar-accent-foreground",
                      "[&_svg]:size-4 [&_svg]:shrink-0"
                    )}
                  >
                    <it.icon />
                    <span className="flex-1 truncate">{it.label}</span>
                    {"count" in it && <span className="text-xs text-muted-foreground tabular-nums">{it.count}</span>}
                    {"badge" in it && (
                      <span className="rounded-full bg-sidebar-primary/10 px-1.5 py-px text-[10px] font-medium text-sidebar-primary dark:bg-sidebar-primary/25 dark:text-sidebar-primary-foreground">
                        {it.badge}
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="rounded-lg border bg-background p-3 shadow-xs dark:bg-sidebar-accent/40">
        <p className="text-sm font-medium">Spazio di archiviazione</p>
        <p className="mt-0.5 text-xs text-muted-foreground">7,4 GB di 10 GB utilizzati</p>
        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={74} aria-valuemin={0} aria-valuemax={100} aria-label="Spazio utilizzato">
          <div className="h-full w-[74%] rounded-full bg-sidebar-primary" />
        </div>
      </div>
      <ul className="grid gap-0.5">
        {[
          { l: "Impostazioni", i: Settings },
          { l: "Assistenza", i: LifeBuoy },
        ].map(({ l, i: I }) => (
          <li key={l}>
            <a href="#" onClick={(e) => e.preventDefault()} className="flex h-8 items-center gap-2.5 rounded-md px-2 text-sm text-sidebar-foreground/80 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/50">
              <I className="size-4" /> {l}
            </a>
          </li>
        ))}
      </ul>
      <div className="-mx-3 h-px bg-sidebar-border" />
      <UserMenu />
    </div>
  )
}

function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, onClose])
  return (
    <div className={cn("fixed inset-0 z-50 lg:hidden", !open && "pointer-events-none")} aria-hidden={!open}>
      <div onClick={onClose} className={cn("absolute inset-0 bg-black/50 transition-opacity duration-200", open ? "opacity-100" : "opacity-0")} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Menu di navigazione"
        className={cn(
          "absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r bg-sidebar text-sidebar-foreground shadow-xl transition-transform duration-200 ease-out",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Chiudi menu" className="absolute top-3.5 right-3">
          <X />
        </Button>
        {open && <SidebarContent onNavigate={onClose} />}
      </aside>
    </div>
  )
}

/* ───────────────── Topbar ───────────────── */
function PeriodSelect({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  const [open, setOpen] = React.useState(false)
  const close = React.useCallback(() => setOpen(false), [])
  const ref = useDismiss<HTMLDivElement>(open, close)
  const current = RANGES.find((r) => r.value === value)!
  return (
    <div ref={ref} className="relative">
      <Button variant="outline" size="sm" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <CalendarDays className="text-muted-foreground" />
        <span className="hidden sm:inline">{current.long}</span>
        <span className="sm:hidden">{current.label}</span>
        <ChevronDown className="text-muted-foreground" />
      </Button>
      {open && (
        <ul role="listbox" aria-label="Periodo" className="absolute right-0 z-50 mt-1.5 w-48 animate-in rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg">
          {RANGES.map((r) => (
            <li key={r.value}>
              <button
                role="option"
                aria-selected={r.value === value}
                onClick={() => {
                  onChange(r.value)
                  close()
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-sm outline-none hover:bg-accent focus-visible:bg-accent"
              >
                {r.long}
                {r.value === value && <Check className="size-4" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ───────────────── Grafici ───────────────── */
type TooltipEntry = { dataKey?: unknown; value?: unknown; color?: string }

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: ReadonlyArray<TooltipEntry>; label?: unknown }) {
  if (!active || !payload?.length) return null
  const total = payload.reduce((s, p) => s + Number(p.value ?? 0), 0)
  return (
    <div className="min-w-44 rounded-lg border bg-popover px-3 py-2.5 text-xs text-popover-foreground shadow-lg">
      <p className="mb-2 font-medium capitalize">{typeof label === "number" ? dayLong.format(label) : String(label)}</p>
      <div className="grid gap-1.5">
        {payload.map((p) => {
          const s = SERIES[p.dataKey as keyof typeof SERIES]
          return (
            <div key={String(p.dataKey)} className="flex items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: s.color }} />
              <span className="text-muted-foreground">{s.label}</span>
              <span className="ml-auto font-mono font-medium tabular-nums">{num.format(Number(p.value))}</span>
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex items-center justify-between border-t pt-2">
        <span className="text-muted-foreground">Totale</span>
        <span className="font-mono font-medium tabular-nums">{num.format(total)}</span>
      </div>
    </div>
  )
}

function Sparkline({ data, positive, id }: { data: number[]; positive: boolean; id: string }) {
  const color = positive ? "var(--success)" : "var(--destructive)"
  return (
    <div className="h-10 w-24 shrink-0" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data.map((v, i) => ({ i, v }))} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.25} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={`url(#${id})`} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function KpiCard({ k, i }: { k: (typeof KPIS)[number]; i: number }) {
  const up = k.delta >= 0
  const Trend = up ? TrendingUp : TrendingDown
  return (
    <Card className="gap-4 bg-gradient-to-t from-muted/40 to-card py-5 dark:from-muted/20">
      <CardHeader className="px-5">
        <CardDescription>{k.label}</CardDescription>
        <CardTitle className="col-span-2 text-2xl font-semibold tracking-tight tabular-nums lg:text-[1.75rem]">{k.value}</CardTitle>
        <CardAction className="row-span-1">
          <Badge variant="outline" className={cn("tabular-nums", up ? "text-success" : "text-destructive")}>
            <Trend />
            {up ? "+" : "−"}
            {String(Math.abs(k.delta)).replace(".", ",")}%
          </Badge>
        </CardAction>
      </CardHeader>
      <CardFooter className="items-end justify-between gap-3 px-5">
        <div className="grid min-w-0 gap-0.5 text-sm">
          <p className="flex min-w-0 items-center gap-1.5 font-medium">
            <span className="truncate">{k.note}</span> <Trend className="size-3.5 shrink-0" />
          </p>
          <p className="truncate text-xs text-muted-foreground">{k.sub}</p>
        </div>
        <Sparkline data={k.spark} positive={up} id={`kpi-spark-${i}`} />
      </CardFooter>
    </Card>
  )
}

function VisitorsChart({ range, onRange }: { range: Range; onRange: (r: Range) => void }) {
  const days = RANGES.find((r) => r.value === range)!.days
  const data = visitors.slice(-days)
  const totals = data.reduce((a, d) => ({ desktop: a.desktop + d.desktop, mobile: a.mobile + d.mobile }), { desktop: 0, mobile: 0 })
  return (
    <Card className="gap-4 pb-4">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="grid gap-1.5">
          <CardTitle>Visitatori totali</CardTitle>
          <CardDescription>
            <span className="hidden sm:inline">Sessioni uniche per dispositivo · </span>
            {RANGES.find((r) => r.value === range)!.long.toLowerCase()}
          </CardDescription>
        </div>
        <Tabs defaultValue="90g" value={range} onValueChange={(v) => onRange(v as Range)}>
          <TabsList aria-label="Intervallo del grafico">
            {RANGES.map((r) => (
              <TabsTrigger key={r.value} value={r.value} className="px-3">
                {r.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent className="grid gap-4 px-2 sm:px-6">
        <div className="flex gap-6 px-4 sm:px-0">
          {(Object.keys(SERIES) as (keyof typeof SERIES)[]).map((k) => (
            <div key={k} className="grid gap-0.5">
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-2 rounded-full" style={{ background: SERIES[k].color }} /> {SERIES[k].label}
              </span>
              <span className="text-lg font-semibold tabular-nums">{num.format(totals[k])}</span>
            </div>
          ))}
        </div>
        <div className="h-64 w-full sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <defs>
                {(Object.keys(SERIES) as (keyof typeof SERIES)[]).map((k) => (
                  <linearGradient key={k} id={`analytics-fill-${k}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={SERIES[k].color} stopOpacity={0.5} />
                    <stop offset="95%" stopColor={SERIES[k].color} stopOpacity={0.02} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis
                dataKey="t"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                minTickGap={28}
                fontSize={12}
                tick={{ fill: "var(--muted-foreground)" }}
                tickFormatter={(v: number) => dayShort.format(v)}
              />
              <YAxis width={40} tickLine={false} axisLine={false} fontSize={12} tick={{ fill: "var(--muted-foreground)" }} tickCount={4} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--border)", strokeWidth: 1 }} />
              <Area
                dataKey="mobile"
                type="natural"
                stackId="a"
                stroke={SERIES.mobile.color}
                strokeWidth={1.5}
                fill="url(#analytics-fill-mobile)"
                activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--background)" }}
              />
              <Area
                dataKey="desktop"
                type="natural"
                stackId="a"
                stroke={SERIES.desktop.color}
                strokeWidth={1.5}
                fill="url(#analytics-fill-desktop)"
                activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--background)" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

/* ───────────────── Tabella documenti ───────────────── */
const FILTERS = [
  { value: "tutti", label: "Tutti" },
  { value: "In corso", label: "In corso" },
  { value: "In revisione", label: "In revisione" },
  { value: "Completato", label: "Completati" },
]

function DocumentsTable({ query, onClearQuery }: { query: string; onClearQuery: () => void }) {
  const [filter, setFilter] = React.useState("tutti")
  const [selected, setSelected] = React.useState<number[]>([])
  const q = query.trim().toLowerCase()
  const rows = DOCS.filter(
    (d) => (filter === "tutti" || d.status === filter) && (!q || `${d.title} ${d.owner} ${d.type}`.toLowerCase().includes(q))
  )
  const allChecked = rows.length > 0 && rows.every((r) => selected.includes(r.id))
  const toggleAll = () => setSelected(allChecked ? [] : rows.map((r) => r.id))
  const toggle = (id: number) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  const count = (v: string) => DOCS.filter((d) => v === "tutti" || d.status === v).length

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex flex-col gap-3 border-b px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="grid gap-1">
          <h2 className="font-semibold leading-none">Documenti recenti</h2>
          <p className="text-sm text-muted-foreground">
            {selected.length > 0 ? `${selected.length} selezionati` : `${rows.length} documenti · aggiornati in tempo reale`}
          </p>
        </div>
        <Tabs defaultValue="tutti" value={filter} onValueChange={setFilter} className="max-w-full overflow-x-auto">
          <TabsList aria-label="Filtra per stato">
            {FILTERS.map((f) => (
              <TabsTrigger key={f.value} value={f.value} className="gap-1.5 px-2.5">
                {f.label}
                <span className="rounded-full bg-muted-foreground/15 px-1.5 text-[10px] tabular-nums">{count(f.value)}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <div className="flex size-11 items-center justify-center rounded-full border bg-muted/50">
            <FileSearch className="size-5 text-muted-foreground" />
          </div>
          <div className="grid gap-1">
            <p className="font-medium">Nessun documento trovato</p>
            <p className="max-w-xs text-sm text-muted-foreground">
              {q ? <>Nessun risultato per «{query}». Prova con un altro termine o cambia filtro.</> : "Non ci sono documenti con questo stato."}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setFilter("tutti")
              onClearQuery()
            }}
          >
            Azzera filtri
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr className="[&>th]:h-10 [&>th]:px-3 [&>th]:font-medium">
                <th className="w-10 !pl-4 sm:!pl-6">
                  <Checkbox aria-label="Seleziona tutti" checked={allChecked} onChange={toggleAll} className="align-middle" />
                </th>
                <th>Documento</th>
                <th>Tipo</th>
                <th>Stato</th>
                <th>Responsabile</th>
                <th className="text-right">Aggiornato</th>
                <th className="w-12 !pr-4 sm:!pr-6">
                  <span className="sr-only">Azioni</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr
                  key={d.id}
                  data-state={selected.includes(d.id) ? "selected" : undefined}
                  className="border-t transition-colors hover:bg-muted/40 data-[state=selected]:bg-muted/60 [&>td]:px-3 [&>td]:py-2.5"
                >
                  <td className="!pl-4 sm:!pl-6">
                    <Checkbox aria-label={`Seleziona ${d.title}`} checked={selected.includes(d.id)} onChange={() => toggle(d.id)} className="align-middle" />
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-background">
                        <FileText className="size-4 text-muted-foreground" />
                      </div>
                      <div className="grid min-w-0">
                        <span className="truncate font-medium">{d.title}</span>
                        <span className="text-xs text-muted-foreground">{d.pages} pagine</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <Badge variant="outline" className="text-muted-foreground">{d.type}</Badge>
                  </td>
                  <td>
                    <Badge variant="outline" className="gap-1.5 px-1.5 [&>svg]:size-3.5">
                      {STATUS_ICON[d.status]}
                      {d.status}
                    </Badge>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Avatar src={`https://i.pravatar.cc/64?img=${d.avatar}`} fallback={d.owner.split(" ").map((p) => p[0]).join("")} className="size-6" />
                      <span className="whitespace-nowrap">{d.owner}</span>
                    </div>
                  </td>
                  <td className="text-right whitespace-nowrap text-muted-foreground tabular-nums">{dayShort.format(d.updated)}</td>
                  <td className="!pr-4 text-right sm:!pr-6">
                    <Button variant="ghost" size="icon-sm" aria-label={`Azioni per ${d.title}`} className="text-muted-foreground">
                      <MoreHorizontal />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex items-center justify-between border-t px-4 py-3 text-sm text-muted-foreground sm:px-6">
        <span>
          Mostrati {rows.length} di {DOCS.length}
        </span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled>
            Precedente
          </Button>
          <Button variant="outline" size="sm" disabled>
            Successiva
          </Button>
        </div>
      </div>
    </Card>
  )
}

/* ───────────────── Pagina ───────────────── */
export default function DashboardAnalytics() {
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [range, setRange] = React.useState<Range>("90g")
  const [query, setQuery] = React.useState("")
  const [mobileSearch, setMobileSearch] = React.useState(false)
  const closeMenu = React.useCallback(() => setMenuOpen(false), [])

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 border-r bg-sidebar text-sidebar-foreground lg:block">
        <SidebarContent />
      </aside>
      <MobileSidebar open={menuOpen} onClose={closeMenu} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
          <div className="flex h-14 items-center gap-2 px-4 md:px-6">
            <Button variant="ghost" size="icon-sm" className="-ml-1 lg:hidden" aria-label="Apri menu" onClick={() => setMenuOpen(true)}>
              <Menu />
            </Button>
            <div className="mr-1 h-4 w-px bg-border lg:hidden" />
            <nav aria-label="Percorso" className="min-w-0">
              <ol className="flex items-center gap-1.5 text-sm">
                <li className="hidden text-muted-foreground sm:block">
                  <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-foreground">Area di lavoro</a>
                </li>
                <li className="hidden text-muted-foreground sm:block" aria-hidden="true">
                  <ChevronRight className="size-3.5" />
                </li>
                <li aria-current="page" className="truncate font-medium">Panoramica</li>
              </ol>
            </nav>
            <div className="ml-auto flex items-center gap-2">
              <div className="relative hidden md:block">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cerca documenti…"
                  aria-label="Cerca documenti"
                  className="h-8 w-56 pr-10 pl-8 lg:w-64"
                />
                <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border bg-muted px-1.5 font-mono text-[10px] text-muted-foreground">⌘K</kbd>
              </div>
              <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label="Cerca" aria-expanded={mobileSearch} onClick={() => setMobileSearch((s) => !s)}>
                <Search />
              </Button>
              <PeriodSelect value={range} onChange={setRange} />
              <Button variant="ghost" size="icon-sm" aria-label="Notifiche, 3 non lette" className="relative">
                <Bell />
                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive ring-2 ring-background" />
              </Button>
            </div>
          </div>
          {mobileSearch && (
            <div className="animate-fade border-t px-4 py-2.5 md:hidden">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cerca documenti…" aria-label="Cerca documenti" className="h-9 pl-8" />
              </div>
            </div>
          )}
        </header>

        <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="grid gap-1">
              <h1 className="text-2xl font-semibold tracking-tight">Bentornata, Giulia</h1>
              <p className="text-sm text-muted-foreground first-letter:uppercase">
                {dayLong.format(TODAY)} · ecco come sta andando la tua attività.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Download /> Esporta
              </Button>
              <Button size="sm">
                <Plus /> Nuovo report
              </Button>
            </div>
          </div>

          <section aria-label="Indicatori principali" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {KPIS.map((k, i) => (
              <KpiCard key={k.label} k={k} i={i} />
            ))}
          </section>

          <VisitorsChart range={range} onRange={setRange} />

          <DocumentsTable query={query} onClearQuery={() => setQuery("")} />
        </main>
      </div>
    </div>
  )
}
