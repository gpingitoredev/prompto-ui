import { useEffect, useState } from "react"
import { CheckCircle2, FileText, HardDrive, RefreshCw } from "lucide-react"
import { Progress } from "@/components/ui/progress"

const percent = new Intl.NumberFormat("it-IT", { style: "percent", maximumFractionDigits: 0 })
const mb = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 })

const row = "flex flex-col gap-2.5 rounded-xl px-4 py-3.5"

export default function ProgressDemo() {
  const [value, setValue] = useState(13)

  useEffect(() => {
    const t = setInterval(() => setValue((v) => (v >= 100 ? 8 : Math.min(100, v + Math.round(Math.random() * 12 + 4)))), 900)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-start gap-3 rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-brand/10 text-brand ring-1 ring-brand/20 ring-inset">
          <FileText className="size-[18px]" aria-hidden="true" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="truncate font-semibold">Bilancio_2026.pdf</span>
            <span className="shrink-0 font-display text-sm font-semibold tabular-nums" aria-hidden="true">
              {percent.format(value / 100)}
            </span>
          </div>
          <Progress value={value} aria-label="Caricamento di Bilancio_2026.pdf" />
          <span className="text-xs text-muted-foreground tabular-nums">
            {value >= 100 ? "Caricamento completato" : `${mb.format((value / 100) * 24.6)} MB di ${mb.format(24.6)} MB`}
          </span>
        </div>
      </div>

      <div className={row}>
        <div className="flex items-center justify-between text-sm">
          <span className="inline-flex items-center gap-2 font-medium">
            <HardDrive className="size-4 text-muted-foreground" aria-hidden="true" /> Spazio di archiviazione
          </span>
          <span className="text-muted-foreground tabular-nums">7,2 GB di 10 GB</span>
        </div>
        <Progress value={72} variant="warning" aria-label="Spazio di archiviazione utilizzato" />
      </div>

      <div className={row}>
        <div className="flex items-center justify-between text-sm">
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="size-4 text-success" aria-hidden="true" /> Profilo completato
          </span>
          <span className="text-muted-foreground tabular-nums">{percent.format(1)}</span>
        </div>
        <Progress value={100} variant="success" className="h-1.5" aria-label="Profilo completato" />
      </div>

      <div className={row}>
        <span className="inline-flex items-center gap-2 text-sm font-medium">
          <RefreshCw className="size-4 text-brand motion-safe:animate-spin [animation-duration:2s]" aria-hidden="true" /> Sincronizzazione in corso…
        </span>
        <Progress aria-label="Sincronizzazione" className="h-1" />
      </div>
    </div>
  )
}
