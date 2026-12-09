import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"

const attendi = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export default function ToastDemo() {
  return (
    <div className="flex max-w-md flex-wrap items-center justify-center gap-2">
      <Button
        variant="outline"
        onClick={() =>
          toast("Evento creato", {
            description: "Venerdì 12 dicembre 2026 alle 18:30",
            action: { label: "Annulla", onClick: () => toast.info("Evento annullato") },
          })
        }
      >
        Predefinito
      </Button>
      <Button variant="outline" onClick={() => toast.success("Modifiche salvate", { description: "Il profilo è stato aggiornato." })}>
        Successo
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.error("Pagamento non riuscito", { description: "La carta è stata rifiutata. Riprova con un altro metodo." })}
      >
        Errore
      </Button>
      <Button variant="outline" onClick={() => toast.info("Nuova versione disponibile", { description: "Ricarica la pagina per aggiornare." })}>
        Info
      </Button>
      <Button variant="outline" onClick={() => toast.warning("Spazio quasi esaurito", { description: "Hai usato il 92% dei 10 GB inclusi." })}>
        Avviso
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.promise(attendi(2000), {
            loading: "Caricamento del file in corso…",
            success: "File «preventivo.pdf» caricato",
            error: "Caricamento non riuscito",
          })
        }
      >
        Promise
      </Button>
      <Toaster />
    </div>
  )
}
