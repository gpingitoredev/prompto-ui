import * as React from "react"
import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Bell,
  Car,
  ChartPie,
  Coffee,
  CreditCard,
  Eye,
  EyeOff,
  Film,
  House,
  Landmark,
  LayoutDashboard,
  Plane,
  PanelLeft,
  PiggyBank,
  Plus,
  Receipt,
  Search,
  Send,
  Settings,
  ShoppingBag,
  Target,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
  Utensils,
  Wallet,
  X,
  Zap,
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
const dayMonth = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short" })
const monthYear = new Intl.DateTimeFormat("it-IT", { month: "short", year: "numeric" })

/* ───────────────── Dati di esempio ───────────────── */
type Account = "personale" | "aziendale"
const ACCOUNTS: Record<
  Account,
  { balance: number; delta: number; holder: string; iban: string; sub: { label: string; value: number; icon: typeof Wallet }[]; scale: number }
> = {
  personale: {
    balance: 24563.82,
    delta: 3.6,
    holder: "Matteo Ricci",
    iban: "IT60 X054 •••• •••• 4821",
    scale: 1,
    sub: [
      { label: "Conto corrente", value: 8742.5, icon: Wallet },
      { label: "Conto deposito", value: 12000, icon: Landmark },
      { label: "Investimenti", value: 3821.32, icon: ChartPie },
    ],
  },
  aziendale: {
    balance: 186240.15,
    delta: 7.9,
    holder: "Ricci Design Srl",
    iban: "IT12 A030 •••• •••• 0917",
    scale: 6.8,
    sub: [
      { label: "Conto operativo", value: 64218.4, icon: Wallet },
      { label: "Riserva fiscale", value: 42021.75, icon: Landmark },
      { label: "Liquidità vincolata", value: 80000, icon: ChartPie },
    ],
  },
}

const CASHFLOW = [
  { m: "Gen", entrate: 3420, uscite: 2810 },
  { m: "Feb", entrate: 3380, uscite: 2540 },
  { m: "Mar", entrate: 3610, uscite: 3120 },
  { m: "Apr", entrate: 3450, uscite: 2690 },
  { m: "Mag", entrate: 3920, uscite: 2980 },
  { m: "Giu", entrate: 3480, uscite: 3640 },
  { m: "Lug", entrate: 5120, uscite: 3910 },
  { m: "Ago", entrate: 3460, uscite: 4210 },
  { m: "Set", entrate: 3520, uscite: 2760 },
  { m: "Ott", entrate: 3690, uscite: 2850 },
  { m: "Nov", entrate: 3580, uscite: 2620 },
  { m: "Dic", entrate: 4240, uscite: 3180 },
]

const SERIES = {
  entrate: { label: "Entrate", color: "var(--chart-2)" },
  uscite: { label: "Uscite", color: "var(--chart-1)" },
  netto: { label: "Risparmio netto", color: "var(--foreground)" },
} as const

const BUDGETS = [
  { label: "Casa e bollette", spent: 1120, limit: 1200, icon: House },
  { label: "Spesa alimentare", spent: 486.4, limit: 550, icon: ShoppingBag },
  { label: "Ristoranti e bar", spent: 312.8, limit: 250, icon: Utensils },
  { label: "Trasporti", spent: 164.2, limit: 300, icon: Car },
  { label: "Svago e abbonamenti", spent: 89.97, limit: 120, icon: Film },
]

type Tx = { id: number; merchant: string; cat: string; icon: typeof Wallet; tone: string; date: Date; method: string; amount: number; pending?: boolean }
const TXS: Tx[] = [
  { id: 1, merchant: "Esselunga", cat: "Spesa alimentare", icon: ShoppingBag, tone: "bg-chart-2/15 text-chart-2", date: new Date(2026, 11, 9, 18, 24), method: "Visa •• 4821", amount: -86.42 },
  { id: 2, merchant: "Stipendio dicembre", cat: "Entrate", icon: Landmark, tone: "bg-success/15 text-success", date: new Date(2026, 11, 9, 9, 0), method: "Bonifico", amount: 2840 },
  { id: 3, merchant: "Bar Pasticceria Marchesi", cat: "Ristoranti e bar", icon: Coffee, tone: "bg-chart-1/15 text-chart-1", date: new Date(2026, 11, 8, 8, 12), method: "Apple Pay", amount: -6.8 },
  { id: 4, merchant: "Enel Energia", cat: "Casa e bollette", icon: Zap, tone: "bg-chart-4/20 text-chart-4", date: new Date(2026, 11, 7, 11, 40), method: "Addebito SDD", amount: -124.9, pending: true },
  { id: 5, merchant: "Trenitalia", cat: "Trasporti", icon: Car, tone: "bg-chart-3/15 text-chart-3 dark:bg-chart-3/20", date: new Date(2026, 11, 6, 16, 5), method: "Visa •• 4821", amount: -49.9 },
  { id: 6, merchant: "Rimborso Amazon", cat: "Entrate", icon: ArrowDownLeft, tone: "bg-success/15 text-success", date: new Date(2026, 11, 5, 14, 30), method: "Mastercard •• 0917", amount: 39.99 },
  { id: 7, merchant: "ITA Airways", cat: "Viaggi", icon: Plane, tone: "bg-chart-5/15 text-chart-5", date: new Date(2026, 11, 4, 21, 16), method: "Mastercard •• 0917", amount: -218.6 },
]

const GOALS = [
  { label: "Fondo emergenze", saved: 7800, target: 10000, due: new Date(2027, 2, 1), color: "var(--chart-2)" },
  { label: "Viaggio in Giappone", saved: 2150, target: 4500, due: new Date(2027, 5, 15), color: "var(--chart-1)" },
  { label: "Auto nuova", saved: 3600, target: 18000, due: new Date(2028, 8, 1), color: "var(--chart-4)" },
]

/* ───────────────── Sidebar collassabile ───────────────── */
const NAV = [
  { label: "Panoramica", icon: LayoutDashboard, active: true },
  { label: "Conti", icon: Wallet },
  { label: "Carte", icon: CreditCard },
  { label: "Movimenti", icon: ArrowLeftRight, count: 24 },
  { label: "Budget", icon: ChartPie },
  { label: "Obiettivi", icon: Target },
  { label: "Ricevute", icon: Receipt },
]

function SidebarBody({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-14 items-center gap-2.5 border-b border-sidebar-border", collapsed ? "justify-center px-2" : "px-4")}>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <PiggyBank className="size-4" />
        </span>
        {!collapsed && <span className="truncate font-semibold tracking-tight">Salvadanaio</span>}
      </div>
      <nav aria-label="Navigazione principale" className={cn("flex-1 overflow-y-auto py-4", collapsed ? "px-2" : "px-3")}>
        {!collapsed && <p className="px-2 pb-1.5 text-xs font-medium text-muted-foreground">Finanze</p>}
        <ul className="grid gap-0.5">
          {NAV.map((it) => (
            <li key={it.label}>
              <a
                href="#"
                title={collapsed ? it.label : undefined}
                aria-label={collapsed ? it.label : undefined}
                aria-current={it.active ? "page" : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate?.()
                }}
                className={cn(
                  "flex h-9 items-center gap-2.5 rounded-md text-sm text-sidebar-foreground/75 outline-none transition-colors",
                  "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/50",
                  "aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium aria-[current=page]:text-sidebar-accent-foreground",
                  collapsed ? "justify-center" : "px-2.5"
                )}
              >
                <it.icon className="size-4 shrink-0" />
                {!collapsed && <span className="flex-1 truncate">{it.label}</span>}
                {!collapsed && it.count && <span className="text-xs text-muted-foreground tabular-nums">{it.count}</span>}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className={cn("grid gap-2 border-t border-sidebar-border p-3", collapsed && "justify-items-center p-2")}>
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          title={collapsed ? "Impostazioni" : undefined}
          aria-label={collapsed ? "Impostazioni" : undefined}
          className={cn(
            "flex h-9 items-center gap-2.5 rounded-md text-sm text-sidebar-foreground/75 outline-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/50",
            collapsed ? "w-9 justify-center" : "px-2.5"
          )}
        >
          <Settings className="size-4" />
          {!collapsed && "Impostazioni"}
        </a>
        <div className={cn("flex items-center gap-2.5 rounded-lg", !collapsed && "p-1.5")}>
          <Avatar src="https://i.pravatar.cc/96?img=15" fallback="MR" className="size-8" />
          {!collapsed && (
            <span className="grid min-w-0 leading-tight">
              <span className="truncate text-sm font-medium">Matteo Ricci</span>
              <span className="truncate text-xs text-muted-foreground">Piano Premium</span>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

/* ───────────────── Componenti di supporto ───────────────── */
type TooltipEntry = { dataKey?: unknown; value?: unknown }

function CashflowTooltip({ active, payload, label, scale }: { active?: boolean; payload?: ReadonlyArray<TooltipEntry>; label?: unknown; scale: number }) {
  if (!active || !payload?.length) return null
  return (
    <div className="min-w-48 rounded-lg border bg-popover px-3 py-2.5 text-xs text-popover-foreground shadow-lg">
      <p className="mb-2 font-medium">{String(label)} 2026</p>
      <div className="grid gap-1.5">
        {payload.map((p) => {
          const s = SERIES[p.dataKey as keyof typeof SERIES]
          const v = Number(p.value)
          const isNet = p.dataKey === "netto"
          return (
            <div key={String(p.dataKey)} className={cn("flex items-center gap-2", isNet && "mt-1 border-t pt-2")}>
              <span className={cn("shrink-0", isNet ? "h-0.5 w-2.5 rounded-full" : "size-2.5 rounded-[3px]")} style={{ background: s.color }} />
              <span className="text-muted-foreground">{s.label}</span>
              <span className={cn("ml-auto pl-4 font-mono font-medium tabular-nums", isNet && (v >= 0 ? "text-success" : "text-destructive"))}>
                {isNet && v > 0 ? "+" : ""}
                {eur0.format(v)}
              </span>
            </div>
          )
        })}
      </div>
      {scale > 1 && <p className="mt-2 text-[10px] text-muted-foreground">Valori del conto aziendale</p>}
    </div>
  )
}

function Ring({ value, color, size = 52 }: { value: number; color: string; size?: number }) {
  const r = (size - 6) / 2
  const c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={5} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - Math.min(value, 1))}
        className="transition-[stroke-dashoffset] duration-700"
      />
    </svg>
  )
}

function PaymentCard({ variant, last4, holder, exp, brand }: { variant: "primary" | "chart"; last4: string; holder: string; exp: string; brand: string }) {
  return (
    <div
      className={cn(
        "relative flex aspect-[1.586] w-full flex-col justify-between overflow-hidden rounded-xl p-5 shadow-md",
        variant === "primary"
          ? "bg-gradient-to-br from-primary via-primary to-primary/75 text-primary-foreground"
          : "bg-gradient-to-br from-chart-1 to-chart-5 text-white"
      )}
    >
      <div className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-current opacity-[0.07]" />
      <div className="pointer-events-none absolute -bottom-20 -left-8 size-48 rounded-full bg-current opacity-[0.05]" />
      <div className="relative flex items-start justify-between">
        <div className="h-7 w-9 rounded-md bg-gradient-to-br from-current/40 to-current/15 opacity-70" aria-hidden="true" />
        <span className="text-sm font-semibold tracking-wide italic">{brand}</span>
      </div>
      <div className="relative grid gap-3">
        <p className="font-mono text-base tracking-[0.18em] sm:text-lg">•••• •••• •••• {last4}</p>
        <div className="flex items-end justify-between text-xs">
          <div>
            <p className="opacity-60">Titolare</p>
            <p className="font-medium">{holder}</p>
          </div>
          <div className="text-right">
            <p className="opacity-60">Scadenza</p>
            <p className="font-mono font-medium">{exp}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────────────── Sezioni ───────────────── */
function BalanceCard({ account }: { account: Account }) {
  const [hidden, setHidden] = React.useState(false)
  const a = ACCOUNTS[account]
  const mask = (s: string) => (hidden ? "••••••" : s)
  return (
    <Card className="gap-5">
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
          Saldo disponibile
          <button
            onClick={() => setHidden((h) => !h)}
            aria-label={hidden ? "Mostra importi" : "Nascondi importi"}
            aria-pressed={hidden}
            className="cursor-pointer rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {hidden ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
          </button>
        </CardDescription>
        <CardTitle className="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">{mask(eur.format(a.balance))}</CardTitle>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-1.5 py-0.5 font-medium text-success">
            <TrendingUp className="size-3" />+{String(a.delta).replace(".", ",")}%
          </span>
          <span>rispetto a novembre</span>
          <span className="basis-full font-mono">{a.iban}</span>
        </div>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="grid grid-cols-3 gap-2">
          {[
            { l: "Invia", i: Send },
            { l: "Ricevi", i: ArrowDownLeft },
            { l: "Ricarica", i: Plus },
          ].map(({ l, i: I }) => (
            <Button key={l} variant={l === "Invia" ? "default" : "outline"} className="h-auto flex-col gap-1.5 py-3 text-xs">
              <I />
              {l}
            </Button>
          ))}
        </div>
        <ul className="grid divide-y rounded-lg border">
          {a.sub.map((s) => (
            <li key={s.label} className="flex items-center gap-3 px-3 py-2.5">
              <span className="flex size-8 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <s.icon className="size-4" />
              </span>
              <span className="flex-1 text-sm">{s.label}</span>
              <span className="text-sm font-medium tabular-nums">{mask(eur.format(s.value))}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

function CardsCard({ account }: { account: Account }) {
  const [idx, setIdx] = React.useState(0)
  const a = ACCOUNTS[account]
  const cards = [
    { variant: "primary" as const, last4: "4821", exp: "08/29", brand: "VISA", spent: 1842.6, limit: 3000 },
    { variant: "chart" as const, last4: "0917", exp: "02/28", brand: "mastercard", spent: 412.3, limit: 1500 },
  ]
  const c = cards[idx]
  return (
    <Card className="gap-5">
      <CardHeader>
        <CardTitle>Le mie carte</CardTitle>
        <CardDescription>{cards.length} carte attive</CardDescription>
        <CardAction className="flex gap-1">
          {cards.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              aria-label={`Mostra carta ${i + 1}`}
              aria-current={i === idx}
              className={cn("h-1.5 cursor-pointer rounded-full transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50", i === idx ? "w-5 bg-foreground" : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/60")}
            />
          ))}
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div key={idx} className="animate-in">
          <PaymentCard variant={c.variant} last4={c.last4} exp={c.exp} brand={c.brand} holder={a.holder} />
        </div>
        <div className="grid gap-2">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">Spese del mese</span>
            <span className="tabular-nums">
              <span className="font-medium">{eur.format(c.spent)}</span>
              <span className="text-muted-foreground"> / {eur0.format(c.limit)}</span>
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Plafond utilizzato" aria-valuenow={Math.round((c.spent / c.limit) * 100)} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-foreground/80 transition-[width] duration-500" style={{ width: `${(c.spent / c.limit) * 100}%` }} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function CashflowCard({ account }: { account: Account }) {
  const scale = ACCOUNTS[account].scale
  const data = CASHFLOW.map((d) => {
    const entrate = Math.round(d.entrate * scale)
    const uscite = Math.round(d.uscite * scale)
    return { m: d.m, entrate, uscite, netto: entrate - uscite }
  })
  const tot = data.reduce((a, d) => ({ in: a.in + d.entrate, out: a.out + d.uscite }), { in: 0, out: 0 })
  return (
    <Card className="gap-5">
      <CardHeader>
        <CardTitle>Entrate e uscite</CardTitle>
        <CardDescription>Andamento 2026 e risparmio netto mensile</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5 px-2 sm:px-6">
        <div className="grid grid-cols-3 gap-3 px-4 sm:px-0">
          {[
            { l: "Entrate", v: tot.in, c: SERIES.entrate.color, I: ArrowDownLeft },
            { l: "Uscite", v: tot.out, c: SERIES.uscite.color, I: ArrowUpRight },
            { l: "Risparmio", v: tot.in - tot.out, c: SERIES.netto.color, I: PiggyBank },
          ].map(({ l, v, c, I }) => (
            <div key={l} className="grid gap-1">
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-2 rounded-full" style={{ background: c }} />
                {l}
                <I className="hidden size-3 sm:block" />
              </span>
              <span className="text-base font-semibold tabular-nums sm:text-lg">{eurCompact.format(v)}</span>
            </div>
          ))}
        </div>
        <div className="h-64 w-full sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barGap={3} barCategoryGap="24%">
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="m" tickLine={false} axisLine={false} tickMargin={10} fontSize={12} tick={{ fill: "var(--muted-foreground)" }} interval="preserveStartEnd" minTickGap={4} />
              <YAxis width={48} tickLine={false} axisLine={false} fontSize={12} tick={{ fill: "var(--muted-foreground)" }} tickFormatter={(v: number) => eurCompact.format(v)} />
              <Tooltip content={<CashflowTooltip scale={scale} />} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
              <Bar dataKey="entrate" fill={SERIES.entrate.color} radius={[4, 4, 0, 0]} maxBarSize={18} />
              <Bar dataKey="uscite" fill={SERIES.uscite.color} radius={[4, 4, 0, 0]} maxBarSize={18} />
              <Line
                dataKey="netto"
                type="monotone"
                stroke={SERIES.netto.color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--background)", fill: "var(--foreground)" }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

function BudgetCard() {
  const spent = BUDGETS.reduce((s, b) => s + b.spent, 0)
  const limit = BUDGETS.reduce((s, b) => s + b.limit, 0)
  const over = BUDGETS.filter((b) => b.spent > b.limit)
  return (
    <Card className="gap-5">
      <CardHeader>
        <CardTitle>Budget di dicembre</CardTitle>
        <CardDescription>
          {eur0.format(spent)} spesi di {eur0.format(limit)} · restano 22 giorni
        </CardDescription>
        <CardAction>
          <Button variant="ghost" size="icon-sm" aria-label="Aggiungi categoria" className="-mr-2">
            <Plus />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        {over.length > 0 && (
          <div className="flex items-start gap-2.5 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm dark:bg-destructive/10">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
            <p>
              <span className="font-medium">Hai superato il budget</span>{" "}
              <span className="text-muted-foreground">per «{over[0].label}» di {eur.format(over[0].spent - over[0].limit)}.</span>
            </p>
          </div>
        )}
        <ul className="grid gap-4">
          {BUDGETS.map((b) => {
            const ratio = b.spent / b.limit
            const state = ratio > 1 ? "over" : ratio > 0.85 ? "warn" : "ok"
            return (
              <li key={b.label} className="grid gap-2">
                <div className="flex items-center gap-2.5 text-sm">
                  <span className="flex size-7 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <b.icon className="size-3.5" />
                  </span>
                  <span className="flex-1 truncate font-medium">{b.label}</span>
                  <span className="tabular-nums">
                    <span className={cn("font-medium", state === "over" && "text-destructive")}>{eur0.format(b.spent)}</span>
                    <span className="text-muted-foreground"> / {eur0.format(b.limit)}</span>
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={b.label} aria-valuenow={Math.round(ratio * 100)} aria-valuemin={0} aria-valuemax={100}>
                  <div
                    className={cn("h-full rounded-full transition-[width] duration-500", state === "over" ? "bg-destructive" : state === "warn" ? "bg-warning" : "bg-success")}
                    style={{ width: `${Math.min(ratio, 1) * 100}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}

function TransactionsCard() {
  const [filter, setFilter] = React.useState("tutte")
  const rows = TXS.filter((t) => filter === "tutte" || (filter === "entrate" ? t.amount > 0 : t.amount < 0))
  return (
    <Card className="gap-0 pb-0">
      <CardHeader className="pb-4">
        <CardTitle>Transazioni recenti</CardTitle>
        <CardDescription>Ultimi movimenti su tutti i conti</CardDescription>
        <CardAction>
          <Tabs defaultValue="tutte" value={filter} onValueChange={setFilter}>
            <TabsList aria-label="Filtra transazioni" className="h-8">
              <TabsTrigger value="tutte" className="px-2.5 text-xs">Tutte</TabsTrigger>
              <TabsTrigger value="entrate" className="px-2.5 text-xs">Entrate</TabsTrigger>
              <TabsTrigger value="uscite" className="px-2.5 text-xs">Uscite</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardAction>
      </CardHeader>
      <ul className="divide-y border-t">
        {rows.map((t) => (
          <li key={t.id} className="flex items-center gap-3 px-6 py-3 transition-colors hover:bg-muted/40">
            <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", t.tone)}>
              <t.icon className="size-4" />
            </span>
            <div className="grid min-w-0 flex-1 gap-0.5">
              <span className="flex items-center gap-2">
                <span className="truncate text-sm font-medium">{t.merchant}</span>
                {t.pending && (
                  <Badge variant="outline" className="px-1.5 py-0 text-[10px] font-normal text-warning">
                    In attesa
                  </Badge>
                )}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {t.cat} · <span className="hidden sm:inline">{t.method} · </span>
                {dayMonth.format(t.date)}
              </span>
            </div>
            <span className={cn("shrink-0 text-sm font-medium tabular-nums", t.amount > 0 && "text-success")}>
              {t.amount > 0 ? "+" : "−"}
              {eur.format(Math.abs(t.amount))}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function GoalsCard() {
  return (
    <Card className="gap-5">
      <CardHeader>
        <CardTitle>Obiettivi di risparmio</CardTitle>
        <CardDescription>Accantonamento automatico attivo</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm">
            <Plus /> Nuovo
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-3">
          {GOALS.map((g) => {
            const ratio = g.saved / g.target
            return (
              <li key={g.label} className="flex items-center gap-4 rounded-lg border p-3">
                <div className="relative">
                  <Ring value={ratio} color={g.color} />
                  <span className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold tabular-nums">{Math.round(ratio * 100)}%</span>
                </div>
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <span className="truncate text-sm font-medium">{g.label}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {eur0.format(g.saved)} di {eur0.format(g.target)}
                  </span>
                  <span className="text-xs text-muted-foreground">Entro {monthYear.format(g.due)}</span>
                </div>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}

/* ───────────────── Pagina ───────────────── */
export default function DashboardFinanza() {
  const [collapsed, setCollapsed] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [account, setAccount] = React.useState<Account>("personale")

  React.useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false)
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [mobileOpen])

  const toggleSidebar = () => {
    if (window.matchMedia("(min-width: 1024px)").matches) setCollapsed((c) => !c)
    else setMobileOpen(true)
  }

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <aside
        className={cn(
          "sticky top-0 hidden h-svh shrink-0 border-r bg-sidebar text-sidebar-foreground transition-[width] duration-200 ease-out lg:block",
          collapsed ? "w-16" : "w-60"
        )}
      >
        <SidebarBody collapsed={collapsed} />
      </aside>

      <div className={cn("fixed inset-0 z-50 lg:hidden", !mobileOpen && "pointer-events-none")} aria-hidden={!mobileOpen}>
        <div onClick={() => setMobileOpen(false)} className={cn("absolute inset-0 bg-black/50 transition-opacity", mobileOpen ? "opacity-100" : "opacity-0")} />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu di navigazione"
          className={cn("absolute inset-y-0 left-0 w-64 max-w-[85vw] border-r bg-sidebar text-sidebar-foreground shadow-xl transition-transform duration-200", mobileOpen ? "translate-x-0" : "-translate-x-full")}
        >
          <Button variant="ghost" size="icon-sm" className="absolute top-3 right-3" aria-label="Chiudi menu" onClick={() => setMobileOpen(false)}>
            <X />
          </Button>
          {mobileOpen && <SidebarBody collapsed={false} onNavigate={() => setMobileOpen(false)} />}
        </aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-md md:px-6">
          <Button variant="ghost" size="icon-sm" className="-ml-1" aria-label={collapsed ? "Espandi barra laterale" : "Comprimi barra laterale"} onClick={toggleSidebar}>
            <PanelLeft />
          </Button>
          <div className="h-4 w-px bg-border" />
          <span className="ml-1 text-sm font-medium">Panoramica</span>
          <div className="ml-auto flex items-center gap-1.5">
            <Button variant="ghost" size="icon-sm" aria-label="Cerca movimenti">
              <Search />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Notifiche, 2 non lette" className="relative">
              <Bell />
              <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive ring-2 ring-background" />
            </Button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="grid gap-1">
              <h1 className="text-2xl font-semibold tracking-tight">Ciao Matteo</h1>
              <p className="text-sm text-muted-foreground">Ecco la situazione dei tuoi conti a dicembre 2026.</p>
            </div>
            <Tabs defaultValue="personale" value={account} onValueChange={(v) => setAccount(v as Account)}>
              <TabsList aria-label="Conto">
                <TabsTrigger value="personale" className="px-3">
                  <Wallet /> Personale
                </TabsTrigger>
                <TabsTrigger value="aziendale" className="px-3">
                  <Landmark /> Aziendale
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,1fr)]">
            <BalanceCard account={account} />
            <CardsCard account={account} />
            <div className="md:col-span-2 xl:col-span-1">
              <BudgetCard />
            </div>
          </div>

          <CashflowCard account={account} />

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <TransactionsCard />
            <GoalsCard />
          </div>

          <p className="flex items-center justify-center gap-1.5 pb-2 text-xs text-muted-foreground">
            <TrendingDown className="size-3.5" /> Le uscite di dicembre sono il 9% sotto la tua media annuale.
          </p>
        </main>
      </div>
    </div>
  )
}
