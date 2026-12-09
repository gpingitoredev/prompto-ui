import { ArrowUpRight, TrendingUp } from "lucide-react"
import { NumberTicker } from "@/components/ui/number-ticker"

const stats = [
  { label: "Fatturato annuo", value: 1284650.9, format: "currency" as const, delta: "+18,2%", bars: [38, 52, 44, 61, 58, 72, 86] },
  { label: "Clienti attivi", value: 48213, format: "number" as const, delta: "+2.340", bars: [50, 54, 57, 60, 66, 70, 74] },
  { label: "Tasso di conversione", value: 12.8, format: "percent" as const, decimals: 1, delta: "+1,4 pt", bars: [62, 48, 70, 55, 66, 78, 82] },
]

export default function NumberTickerDemo() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-10">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand ring-1 ring-inset ring-brand/20">Community</span>
        <NumberTicker value={12500} prefix="+" glow className="font-display text-6xl font-semibold tracking-[-0.045em] md:text-7xl" />
        <p className="text-sm text-balance text-muted-foreground">team che costruiscono interfacce con Prompto&nbsp;UI</p>
      </div>

      <div className="grid overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)] sm:grid-cols-3">
        {stats.map((s, i) => (
          <div key={s.label} className="flex flex-col gap-3 border-b p-6 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0">
            <p className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">{s.label}</p>
            <NumberTicker
              value={s.value}
              format={s.format}
              decimals={s.decimals}
              delay={i * 120}
              className="font-display text-[28px] leading-none font-semibold tracking-[-0.03em]"
            />
            <div aria-hidden="true" className="flex h-8 items-end gap-1">
              {s.bars.map((h, j) => (
                <span
                  key={j}
                  className={j === s.bars.length - 1 ? "flex-1 rounded-[3px] bg-brand shadow-[0_0_10px_-2px_var(--brand)]" : "flex-1 rounded-[3px] bg-brand/15"}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <p className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 font-semibold text-success ring-1 ring-inset ring-success/20 tabular-nums">
                <TrendingUp className="size-3" aria-hidden="true" />
                {s.delta}
              </span>
              <span className="text-muted-foreground">rispetto al 2025</span>
            </p>
          </div>
        ))}
      </div>

      <a
        href="#"
        className="group mx-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-muted-foreground outline-none transition-colors duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25"
      >
        <NumberTicker value={3.2} decimals={1} suffix=" mln" className="font-semibold text-foreground" /> di download questo mese
        <ArrowUpRight className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" aria-hidden="true" />
      </a>
    </div>
  )
}
