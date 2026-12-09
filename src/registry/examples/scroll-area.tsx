import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

const versioni = Array.from({ length: 40 }, (_, i) => `v1.${40 - i}.0-beta`)

const opere = [
  { titolo: "Laguna all'alba", autore: "Elisa Fontana", tono: "from-chart-1/30 to-chart-1/5" },
  { titolo: "Colline toscane", autore: "Paolo Neri", tono: "from-chart-2/30 to-chart-2/5" },
  { titolo: "Porto di Camogli", autore: "Anna Valli", tono: "from-chart-3/30 to-chart-3/5" },
  { titolo: "Dolomiti d'inverno", autore: "Luca Sartori", tono: "from-chart-4/30 to-chart-4/5" },
  { titolo: "Vicoli di Matera", autore: "Irene Costa", tono: "from-chart-5/30 to-chart-5/5" },
  { titolo: "Navigli di sera", autore: "Marco Ferri", tono: "from-chart-1/30 to-chart-2/5" },
]

export default function ScrollAreaDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-8">
      <ScrollArea className="h-72 w-48 rounded-xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]" aria-label="Versioni">
        <div className="p-4">
          <h4 className="mb-4 font-display text-sm leading-none font-semibold tracking-[-0.02em]">Versioni</h4>
          {versioni.map((v, i) => (
            <div key={v}>
              <div className="text-sm">{v}</div>
              {i < versioni.length - 1 && <Separator className="my-2" decorative />}
            </div>
          ))}
        </div>
      </ScrollArea>

      <ScrollArea orientation="horizontal" className="w-full max-w-md rounded-xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]" aria-label="Opere in evidenza">
        <div className="flex gap-4 p-4">
          {opere.map((o) => (
            <figure key={o.titolo} className="shrink-0">
              <div className={`aspect-[3/4] w-36 rounded-lg ring-1 ring-border ring-inset bg-gradient-to-br ${o.tono}`} />
              <figcaption className="pt-2 text-xs text-muted-foreground">
                {o.titolo} di <span className="font-semibold text-foreground">{o.autore}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
