import { useState } from "react"
import { Label } from "@/components/ui/label"
import { TagInput } from "@/components/ui/tag-input"

const suggerimenti = [
  "Design", "Design system", "Sviluppo", "Marketing", "Prodotto", "Ricerca utenti", "Accessibilità",
  "Tipografia", "Animazioni", "Prototipazione", "Copywriting", "Strategia",
]

export default function TagInputDemo() {
  const [tag, setTag] = useState(["Design", "Accessibilità"])

  return (
    <div className="grid w-full max-w-md gap-7">
      <div className="grid gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <Label htmlFor="ti-argomenti">Argomenti del progetto</Label>
          <span className="text-xs text-muted-foreground">Fino a 5</span>
        </div>
        <TagInput id="ti-argomenti" value={tag} onValueChange={setTag} suggestions={suggerimenti} maxTags={5} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="ti-email">Invita il team per email</Label>
        <TagInput
          id="ti-email"
          defaultValue={["giulia@studio.it"]}
          placeholder="nome@azienda.it"
          transform={(t) => t.trim().toLowerCase()}
          validate={(t) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t) || "Inserisci un indirizzo email valido"}
          hint="Puoi incollare più indirizzi separati da virgola."
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="ti-bloccato" className="opacity-50">
          Etichette di sistema
        </Label>
        <TagInput id="ti-bloccato" defaultValue={["Fatture", "Clienti"]} disabled hint={false} />
      </div>
    </div>
  )
}
