import { Check, CreditCard, House, MapPin, Package, Truck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Timeline, TimelineItem } from "@/components/ui/timeline"

export default function TimelineDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-6 md:grid-cols-[1.3fr_1fr]">
      <div className="rounded-2xl bg-card p-6 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-[17px] font-semibold tracking-[-0.02em]">Stato dell'ordine</h3>
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">#PRM-20481</p>
          </div>
          <Badge pulse>Consegna ven 12 dic</Badge>
        </div>
        <Timeline>
          <TimelineItem
            icon={<CreditCard />}
            title="Ordine confermato"
            date={<time dateTime="2026-12-08T10:24">8 dic, 10:24</time>}
            description="Pagamento ricevuto tramite carta."
          />
          <TimelineItem
            icon={<Package />}
            title="Pacco preparato"
            date={<time dateTime="2026-12-08T16:05">8 dic, 16:05</time>}
            description="2 articoli imballati nel magazzino di Bologna."
          />
          <TimelineItem
            icon={<Truck />}
            status="current"
            title="In transito"
            date={<time dateTime="2026-12-09T08:12">Oggi, 08:12</time>}
            description="Il corriere ha preso in carico la spedizione."
          >
            <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20">
              <div className="flex size-9 items-center justify-center rounded-[10px] bg-background text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-input/40">
                <MapPin className="size-4" />
              </div>
              <div className="min-w-0 text-sm">
                <p className="font-medium">Centro di smistamento Milano</p>
                <p className="text-xs text-muted-foreground">Tracciamento: <span className="font-mono">1Z 999 AA1 01 2345 6784</span></p>
              </div>
            </div>
          </TimelineItem>
          <TimelineItem icon={<House />} status="upcoming" title="Consegnato" description="Via Mazzini 14, 20123 Milano" />
        </Timeline>
      </div>

      <div className="rounded-2xl bg-card p-6 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <h3 className="mb-6 font-display text-[17px] font-semibold tracking-[-0.02em]">Attività recente</h3>
        <Timeline>
          <TimelineItem title="Giulia ha approvato il preventivo" date="2 min fa" />
          <TimelineItem status="current" title="Revisione del design" date="1 h fa" description="In attesa di feedback da Marco." />
          <TimelineItem status="error" title="Build non riuscita" date="ieri" description="Test di integrazione falliti su main." />
          <TimelineItem status="upcoming" title="Rilascio v2.4" date="lun 15 dic" />
        </Timeline>
        <p className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Check className="size-3.5 text-success" /> Sincronizzato pochi secondi fa
        </p>
      </div>
    </div>
  )
}
