import { BadgeCheck, Clock, Sparkles, TriangleAlert } from "lucide-react"
import { Badge } from "@/components/ui/badge"

const rows = [
  { cliente: "Studio Bianchi", importo: "€ 1.240,00", stato: <Badge variant="success" dot>Pagata</Badge> },
  { cliente: "Rossi & Figli S.r.l.", importo: "€ 860,50", stato: <Badge variant="warning"><Clock /> In attesa</Badge> },
  { cliente: "Ferretti Design", importo: "€ 2.100,00", stato: <Badge variant="destructive"><TriangleAlert /> Scaduta</Badge> },
]

export default function BadgeDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-7">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge>Nuovo</Badge>
        <Badge variant="brand"><Sparkles /> Pro</Badge>
        <Badge variant="solid">Beta</Badge>
        <Badge variant="secondary">Bozza</Badge>
        <Badge variant="outline">v2.4.0</Badge>
        <Badge variant="success"><BadgeCheck /> Verificato</Badge>
        <Badge variant="destructive" pulse>In diretta</Badge>
      </div>

      <div className="w-full divide-y divide-border/70 rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        {rows.map((r) => (
          <div key={r.cliente} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <span className="min-w-0 flex-1 leading-snug font-medium">{r.cliente}</span>
            <span className="shrink-0 tabular-nums whitespace-nowrap text-muted-foreground">{r.importo}</span>
            <span className="flex w-24 shrink-0 justify-end sm:w-28">{r.stato}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4 text-sm">
        <span className="inline-flex items-center gap-2 font-medium">
          Messaggi <Badge className="h-5 min-w-5 px-1.5 tabular-nums">8</Badge>
        </span>
        <span className="inline-flex items-center gap-2 font-medium">
          Errori <Badge variant="destructive" className="h-5 min-w-5 px-1.5 tabular-nums">99+</Badge>
        </span>
      </div>
    </div>
  )
}
