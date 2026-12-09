import { Bell, CircleCheck, CircleX, Info, TriangleAlert, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"

const attendi = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

const triggers = [
  {
    label: "Predefinito",
    icon: Bell,
    tone: "text-foreground/70",
    run: () =>
      toast("Evento creato", {
        description: "Venerdì 12 dicembre 2026 alle 18:30",
        action: { label: "Annulla", onClick: () => toast.info("Evento annullato") },
      }),
  },
  {
    label: "Successo",
    icon: CircleCheck,
    tone: "text-success",
    run: () => toast.success("Modifiche salvate", { description: "Il profilo è stato aggiornato." }),
  },
  {
    label: "Errore",
    icon: CircleX,
    tone: "text-destructive",
    run: () => toast.error("Pagamento non riuscito", { description: "La carta è stata rifiutata. Riprova con un altro metodo." }),
  },
  {
    label: "Info",
    icon: Info,
    tone: "text-brand",
    run: () => toast.info("Nuova versione disponibile", { description: "Ricarica la pagina per aggiornare." }),
  },
  {
    label: "Avviso",
    icon: TriangleAlert,
    tone: "text-warning",
    run: () => toast.warning("Spazio quasi esaurito", { description: "Hai usato il 92% dei 10 GB inclusi." }),
  },
  {
    label: "Promise",
    icon: Upload,
    tone: "text-brand",
    run: () =>
      toast.promise(attendi(2000), {
        loading: "Caricamento del file in corso…",
        success: "File «preventivo.pdf» caricato",
        error: "Caricamento non riuscito",
      }),
  },
]

export default function ToastDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
      <div>
        <p className="font-display font-semibold tracking-[-0.02em]">Prova le notifiche</p>
        <p className="text-sm text-muted-foreground">Compaiono in basso a destra. Passa sopra la pila per espanderla.</p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {triggers.map(({ label, icon: Icon, tone, run }) => (
          <Button key={label} variant="outline" className="justify-start" onClick={run}>
            <Icon className={tone} aria-hidden="true" />
            {label}
          </Button>
        ))}
      </div>
      <Toaster />
    </div>
  )
}
