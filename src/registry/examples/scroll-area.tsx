import { ScrollArea } from "@/components/ui/scroll-area"

const versioni = Array.from({ length: 30 }, (_, i) => {
  const n = 30 - i
  const d = new Date(2026, 11, 9 - i * 6)
  return {
    v: `v2.${n}.0`,
    data: d.toLocaleDateString("it-IT", { day: "numeric", month: "short" }),
    tipo: n % 5 === 0 ? "Major" : n % 2 === 0 ? "Funzioni" : "Correzioni",
  }
})

const opere = [
  { titolo: "Laguna all'alba", autore: "Elisa Fontana", tono: "from-chart-1/35 via-chart-2/15 to-chart-4/10" },
  { titolo: "Colline toscane", autore: "Paolo Neri", tono: "from-chart-2/35 via-chart-4/15 to-transparent" },
  { titolo: "Porto di Camogli", autore: "Anna Valli", tono: "from-chart-3/35 via-chart-1/15 to-transparent" },
  { titolo: "Dolomiti d'inverno", autore: "Luca Sartori", tono: "from-chart-4/45 via-chart-2/15 to-transparent" },
  { titolo: "Vicoli di Matera", autore: "Irene Costa", tono: "from-chart-5/35 via-chart-3/15 to-transparent" },
  { titolo: "Navigli di sera", autore: "Marco Ferri", tono: "from-chart-1/35 via-chart-5/15 to-transparent" },
]

const surface =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

export default function ScrollAreaDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className={`w-60 ${surface}`}>
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <h4 className="font-display text-sm font-semibold tracking-[-0.02em]">Changelog</h4>
          <span className="text-xs text-muted-foreground tabular-nums">{versioni.length} release</span>
        </div>
        <ScrollArea fade className="h-64" aria-label="Versioni rilasciate">
          <ul className="px-2 pb-2">
            {versioni.map((r, i) => (
              <li key={r.v} className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted/60 dark:hover:bg-input/20">
                <span className={`size-1.5 shrink-0 rounded-full ${i === 0 ? "bg-brand shadow-[0_0_0_3px_color-mix(in_oklch,var(--brand)_20%,transparent)]" : "bg-border"}`} />
                <span className="font-mono text-[13px] font-medium tabular-nums">{r.v}</span>
                <span className="ml-auto text-xs text-muted-foreground">{r.tipo} · {r.data}</span>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </div>

      <ScrollArea orientation="horizontal" fade className={`w-full max-w-md ${surface}`} aria-label="Opere in evidenza">
        <div className="flex gap-4 p-4">
          {opere.map((o) => (
            <figure key={o.titolo} className="shrink-0">
              <div className={`aspect-[3/4] w-36 rounded-xl bg-gradient-to-br shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.4)] ${o.tono}`} />
              <figcaption className="grid gap-0.5 pt-2.5">
                <span className="text-[13px] font-semibold">{o.titolo}</span>
                <span className="text-xs text-muted-foreground">{o.autore}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
