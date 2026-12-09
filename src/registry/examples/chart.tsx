import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Label, Line, LineChart, Pie, PieChart, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  ChartContainer,
  ChartHeader,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  formatChartCompact,
  formatChartNumber,
  useChart,
  type ChartConfig,
} from "@/components/ui/chart"

const eur = (v: unknown) => formatChartNumber(v, { style: "currency", currency: "EUR", maximumFractionDigits: 0 })

/* ───────────── Dati di esempio ───────────── */
const ricavi = [
  { mese: "Gen", online: 18400, negozio: 12100 },
  { mese: "Feb", online: 19800, negozio: 11800 },
  { mese: "Mar", online: 22600, negozio: 13400 },
  { mese: "Apr", online: 21900, negozio: 14200 },
  { mese: "Mag", online: 25400, negozio: 15100 },
  { mese: "Giu", online: 27800, negozio: 14800 },
  { mese: "Lug", online: 26100, negozio: 13900 },
  { mese: "Ago", online: 23500, negozio: 11200 },
  { mese: "Set", online: 28900, negozio: 15600 },
  { mese: "Ott", online: 31200, negozio: 16400 },
  { mese: "Nov", online: 34800, negozio: 17900 },
  { mese: "Dic", online: 38600, negozio: 21300 },
]
const ricaviConfig = {
  online: { label: "Online", color: "var(--chart-1)" },
  negozio: { label: "Negozio", color: "var(--chart-2)" },
} satisfies ChartConfig

const ordini = [
  { giorno: "Lun", milano: 186, roma: 120, napoli: 84 },
  { giorno: "Mar", milano: 205, roma: 138, napoli: 92 },
  { giorno: "Mer", milano: 237, roma: 151, napoli: 105 },
  { giorno: "Gio", milano: 173, roma: 129, napoli: 88 },
  { giorno: "Ven", milano: 264, roma: 182, napoli: 121 },
  { giorno: "Sab", milano: 301, roma: 214, napoli: 156 },
  { giorno: "Dom", milano: 142, roma: 98, napoli: 71 },
]
const ordiniConfig = {
  milano: { label: "Milano", color: "var(--chart-1)" },
  roma: { label: "Roma", color: "var(--chart-2)" },
  napoli: { label: "Napoli", color: "var(--chart-3)" },
} satisfies ChartConfig

const conversione = [
  { settimana: "S1", tasso: 2.4, obiettivo: 3 },
  { settimana: "S2", tasso: 2.9, obiettivo: 3 },
  { settimana: "S3", tasso: 2.7, obiettivo: 3.1 },
  { settimana: "S4", tasso: 3.4, obiettivo: 3.1 },
  { settimana: "S5", tasso: 3.2, obiettivo: 3.2 },
  { settimana: "S6", tasso: 3.8, obiettivo: 3.2 },
  { settimana: "S7", tasso: 4.1, obiettivo: 3.3 },
  { settimana: "S8", tasso: 3.9, obiettivo: 3.3 },
]
const conversioneConfig = {
  tasso: { label: "Conversione", color: "var(--chart-1)" },
  obiettivo: { label: "Obiettivo", color: "var(--chart-4)" },
} satisfies ChartConfig

const canali = [
  { canale: "organico", visite: 42800 },
  { canale: "social", visite: 26400 },
  { canale: "email", visite: 15900 },
  { canale: "referral", visite: 9300 },
  { canale: "diretto", visite: 6100 },
]
const canaliConfig = {
  visite: { label: "Visite" },
  organico: { label: "Ricerca organica", color: "var(--chart-1)" },
  social: { label: "Social", color: "var(--chart-2)" },
  email: { label: "Newsletter", color: "var(--chart-3)" },
  referral: { label: "Referral", color: "var(--chart-4)" },
  diretto: { label: "Diretto", color: "var(--chart-5)" },
} satisfies ChartConfig
const totaleVisite = canali.reduce((s, c) => s + c.visite, 0)

/* ───────────── Grafici ───────────── */
function RicaviArea() {
  const { isHidden } = useChart()
  return (
    <AreaChart data={ricavi} margin={{ left: 4, right: 8, top: 8 }} accessibilityLayer>
      <defs>
        {Object.keys(ricaviConfig).map((k) => (
          <linearGradient key={k} id={`fill-${k}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={`var(--color-${k})`} stopOpacity={0.35} />
            <stop offset="100%" stopColor={`var(--color-${k})`} stopOpacity={0.02} />
          </linearGradient>
        ))}
      </defs>
      <CartesianGrid vertical={false} />
      <XAxis dataKey="mese" tickLine={false} axisLine={false} tickMargin={10} />
      <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={formatChartCompact} />
      <ChartTooltip content={<ChartTooltipContent indicator="line" showTotal valueFormatter={eur} />} />
      <Area dataKey="negozio" type="monotone" stackId="a" stroke="var(--color-negozio)" strokeWidth={2} fill="url(#fill-negozio)" hide={isHidden("negozio")} />
      <Area dataKey="online" type="monotone" stackId="a" stroke="var(--color-online)" strokeWidth={2} fill="url(#fill-online)" hide={isHidden("online")} />
      <ChartLegend content={<ChartLegendContent interactive />} />
    </AreaChart>
  )
}

function OrdiniBar() {
  const { isHidden } = useChart()
  return (
    <BarChart data={ordini} margin={{ left: -12, right: 4, top: 8 }} barGap={3} accessibilityLayer>
      <CartesianGrid vertical={false} />
      <XAxis dataKey="giorno" tickLine={false} axisLine={false} tickMargin={10} />
      <YAxis tickLine={false} axisLine={false} width={40} />
      <ChartTooltip cursor content={<ChartTooltipContent showTotal />} />
      {(["milano", "roma", "napoli"] as const).map((k) => (
        <Bar key={k} dataKey={k} fill={`var(--color-${k})`} radius={[6, 6, 2, 2]} maxBarSize={18} hide={isHidden(k)} />
      ))}
      <ChartLegend content={<ChartLegendContent interactive />} />
    </BarChart>
  )
}

export default function ChartDemo() {
  return (
    <div className="grid w-full max-w-5xl gap-4 lg:grid-cols-2">
      <Card className="gap-4 lg:col-span-2">
        <CardHeader>
          <ChartHeader title="Ricavi 2026" value={eur(ricavi.reduce((s, r) => s + r.online + r.negozio, 0))} delta={18.6} description="Online e negozio fisico, gennaio – dicembre" />
        </CardHeader>
        <CardContent>
          <ChartContainer config={ricaviConfig} className="aspect-auto h-72" aria-label="Grafico ad area dei ricavi mensili 2026">
            <RicaviArea />
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="gap-4">
        <CardHeader>
          <ChartHeader title="Ordini per sede" value={formatChartNumber(ordini.reduce((s, o) => s + o.milano + o.roma + o.napoli, 0))} delta={7.2} description="Ultima settimana" />
        </CardHeader>
        <CardContent>
          <ChartContainer config={ordiniConfig} className="aspect-[4/3]" aria-label="Grafico a barre degli ordini per sede">
            <OrdiniBar />
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="gap-4">
        <CardHeader>
          <ChartHeader title="Tasso di conversione" value="3,9%" delta={-4.9} description="Rispetto all'obiettivo settimanale" />
        </CardHeader>
        <CardContent>
          <ChartContainer config={conversioneConfig} className="aspect-[4/3]" aria-label="Grafico a linee del tasso di conversione">
            <LineChart data={conversione} margin={{ left: 0, right: 8, top: 8 }} accessibilityLayer>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="settimana" tickLine={false} axisLine={false} tickMargin={10} />
              <YAxis tickLine={false} axisLine={false} width={48} domain={[2, 4.5]} ticks={[2, 2.5, 3, 3.5, 4, 4.5]} tickFormatter={(v) => `${formatChartNumber(v)}%`} />
              <ChartTooltip content={<ChartTooltipContent indicator="dashed" valueFormatter={(v) => `${formatChartNumber(v, { minimumFractionDigits: 1 })}%`} />} />
              <Line dataKey="obiettivo" type="stepAfter" stroke="var(--color-obiettivo)" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              <Line
                dataKey="tasso"
                type="monotone"
                stroke="var(--color-tasso)"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "var(--color-tasso)", strokeWidth: 2, stroke: "var(--card)" }}
                activeDot={{ r: 5, strokeWidth: 3, stroke: "var(--card)" }}
              />
              <ChartLegend content={<ChartLegendContent />} />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="gap-2 lg:col-span-2">
        <CardHeader>
          <ChartHeader title="Visite per canale" description="Novembre 2026" />
        </CardHeader>
        <CardContent className="grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <ChartContainer config={canaliConfig} className="mx-auto aspect-square max-h-64" aria-label="Grafico ad anello delle visite per canale">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent nameKey="canale" hideLabel />} />
              <Pie data={canali} dataKey="visite" nameKey="canale" innerRadius="62%" outerRadius="92%" paddingAngle={2} cornerRadius={6} strokeWidth={0}>
                {canali.map((c) => (
                  <Cell key={c.canale} fill={`var(--color-${c.canale})`} />
                ))}
                <Label
                  content={({ viewBox }) => {
                    if (!viewBox || !("cx" in viewBox)) return null
                    const { cx = 0, cy = 0 } = viewBox as { cx?: number; cy?: number }
                    return (
                      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
                        <tspan x={cx} y={cy - 4} className="fill-foreground font-display text-2xl font-semibold tracking-[-0.03em]">
                          {formatChartCompact(totaleVisite)}
                        </tspan>
                        <tspan x={cx} y={cy + 18} className="fill-muted-foreground text-xs">
                          visite totali
                        </tspan>
                      </text>
                    )
                  }}
                />
              </Pie>
            </PieChart>
          </ChartContainer>
          <ul className="grid gap-2.5">
            {canali.map((c, i) => {
              const share = c.visite / totaleVisite
              return (
                <li key={c.canale} className="grid gap-1.5">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="size-2 rounded-[3px]" style={{ backgroundColor: `var(--chart-${i + 1})` }} />
                    <span className="flex-1 text-foreground/85">{canaliConfig[c.canale as "organico"].label}</span>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">{formatChartNumber(c.visite)}</span>
                    <span className="w-12 text-right font-mono text-xs font-medium tabular-nums">{formatChartNumber(share, { style: "percent", maximumFractionDigits: 1 })}</span>
                  </div>
                  <div className="h-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full" style={{ width: `${share * 100}%`, backgroundColor: `var(--chart-${i + 1})` }} />
                  </div>
                </li>
              )
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
