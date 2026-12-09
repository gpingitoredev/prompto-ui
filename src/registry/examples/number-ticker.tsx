import { ArrowUpRight, TrendingUp } from "lucide-react"
import { NumberTicker } from "@/components/ui/number-ticker"

const stats = [
  { label: "Fatturato annuo", value: 1284650.9, format: "currency" as const, delta: "+18,2%" },
  { label: "Clienti attivi", value: 48213, format: "number" as const, delta: "+2.340" },
  { label: "Tasso di conversione", value: 12.8, format: "percent" as const, decimals: 1, delta: "+1,4 pt" },
]

export default function NumberTickerDemo() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <NumberTicker
          value={12500}
          prefix="+"
          className="font-display text-6xl font-medium tracking-[-0.04em] md:text-7xl"
        />
        <p className="text-sm text-muted-foreground">team che costruiscono interfacce con Prompto UI</p>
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
              className="font-display text-3xl font-semibold tracking-[-0.03em]"
            />
            <p className="inline-flex items-center gap-1 text-xs font-medium text-success">
              <TrendingUp className="size-3.5" />
              {s.delta}
              <span className="font-normal text-muted-foreground">rispetto al 2025</span>
            </p>
          </div>
        ))}
      </div>

      <a
        href="#"
        className="group mx-auto inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <NumberTicker value={3.2} decimals={1} suffix=" mln" className="font-medium text-foreground" /> di download questo mese
        <ArrowUpRight className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
      </a>
    </div>
  )
}
