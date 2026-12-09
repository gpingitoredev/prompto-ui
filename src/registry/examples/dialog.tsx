import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export default function DialogDemo() {
  const [open, setOpen] = useState(false)
  const [nome, setNome] = useState("Giulia Rossi")

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {/* Non controllato */}
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">Modifica profilo</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifica profilo</DialogTitle>
            <DialogDescription>Aggiorna le informazioni del tuo profilo. Clicca su salva quando hai finito.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-1">
            <div className="grid gap-2">
              <Label htmlFor="dialog-nome">Nome</Label>
              <Input id="dialog-nome" value={nome} onChange={(e) => setNome(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="dialog-utente">Nome utente</Label>
              <Input id="dialog-utente" defaultValue="@giuliarossi" />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Annulla</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button>Salva modifiche</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Controllato, contenuto lungo con scroll */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost">Leggi i termini</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Termini di servizio</DialogTitle>
            <DialogDescription>Ultimo aggiornamento: 2 dicembre 2026</DialogDescription>
          </DialogHeader>
          <div className="-mx-6 max-h-64 space-y-4 overflow-y-auto border-y border-border/70 px-6 py-4 text-sm leading-relaxed text-muted-foreground">
            {[
              "Utilizzando il servizio accetti di rispettare le presenti condizioni e tutte le leggi applicabili.",
              "I contenuti che pubblichi restano di tua proprietà: ci concedi solo la licenza necessaria per mostrarli.",
              "Possiamo aggiornare queste condizioni; ti avviseremo via email almeno 30 giorni prima.",
              "Puoi chiudere il tuo account in qualsiasi momento dalle impostazioni. I dati verranno eliminati entro 30 giorni.",
              "Il servizio è fornito così com'è, senza garanzie di disponibilità continua.",
            ].map((p, i) => (
              <p key={i}>
                <span className="font-medium text-foreground">{i + 1}.</span> {p}
              </p>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Rifiuta
            </Button>
            <Button onClick={() => setOpen(false)}>Accetta</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
