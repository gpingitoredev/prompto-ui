import { useState } from "react"
import { Link2, UserPlus } from "lucide-react"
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

const membri = [
  { nome: "Giulia Rossi", email: "giulia@aurora.it", ruolo: "Proprietaria" },
  { nome: "Marco Bianchi", email: "marco@aurora.it", ruolo: "Editor" },
]

export default function DialogDemo() {
  const [open, setOpen] = useState(false)
  const [nome, setNome] = useState("Giulia Rossi")
  const [copiato, setCopiato] = useState(false)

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
            <DialogDescription>Aggiorna le informazioni visibili al tuo team. Clicca su salva quando hai finito.</DialogDescription>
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

      {/* Con icona, elenco e azione secondaria */}
      <Dialog onOpenChange={() => setCopiato(false)}>
        <DialogTrigger asChild>
          <Button variant="brand"><UserPlus />Invita nel team</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="items-center sm:items-start">
            <span
              aria-hidden="true"
              className="mb-2 grid size-11 place-items-center rounded-xl bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent),0_8px_24px_-10px_var(--brand)]"
            >
              <UserPlus className="size-5" />
            </span>
            <DialogTitle>Invita nel team</DialogTitle>
            <DialogDescription>Le persone invitate potranno modificare tutti i progetti di “Studio Aurora”.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="dialog-invito">Email</Label>
            <div className="flex gap-2">
              <Input id="dialog-invito" type="email" placeholder="nome@azienda.it" data-autofocus />
              <Button>Invia</Button>
            </div>
          </div>
          <ul className="grid gap-1" aria-label="Membri attuali">
            {membri.map((m) => (
              <li key={m.email} className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-accent/60">
                <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-muted text-xs font-semibold text-foreground/80 shadow-[inset_0_0_0_1px_var(--border)]">
                  {m.nome.split(" ").map((p) => p[0]).join("")}
                </span>
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate text-sm font-semibold">{m.nome}</span>
                  <span className="truncate text-xs text-muted-foreground">{m.email}</span>
                </span>
                <span className="text-xs font-medium text-muted-foreground">{m.ruolo}</span>
              </li>
            ))}
          </ul>
          <DialogFooter className="border-t border-border/70 pt-4 sm:justify-between">
            <Button variant="ghost" onClick={() => setCopiato(true)} aria-live="polite">
              <Link2 />{copiato ? "Link copiato" : "Copia link di invito"}
            </Button>
            <DialogClose asChild>
              <Button variant="outline">Fatto</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Controllato, contenuto lungo con scroll */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost">Leggi i termini</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-xl" closeOnOutsideClick={false}>
          <DialogHeader>
            <DialogTitle>Termini di servizio</DialogTitle>
            <DialogDescription>Ultimo aggiornamento: 2 dicembre 2026</DialogDescription>
          </DialogHeader>
          <div className="-mx-6 max-h-64 space-y-4 overflow-y-auto border-y border-border/70 bg-muted/25 px-6 py-4 text-sm leading-relaxed text-muted-foreground">
            {[
              "Utilizzando il servizio accetti di rispettare le presenti condizioni e tutte le leggi applicabili.",
              "I contenuti che pubblichi restano di tua proprietà: ci concedi solo la licenza necessaria per mostrarli.",
              "Possiamo aggiornare queste condizioni; ti avviseremo via email almeno 30 giorni prima.",
              "Puoi chiudere il tuo account in qualsiasi momento dalle impostazioni. I dati verranno eliminati entro 30 giorni.",
              "Il servizio è fornito così com'è, senza garanzie di disponibilità continua.",
            ].map((p, i) => (
              <p key={i} className="flex gap-3">
                <span className="font-display font-semibold text-brand tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span>{p}</span>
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
