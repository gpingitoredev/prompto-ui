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
    <div className="grid w-full max-w-sm gap-6">
      <div className="grid gap-2">
        <Label htmlFor="ti-argomenti">Argomenti del progetto</Label>
        <TagInput id="ti-argomenti" value={tag} onValueChange={setTag} suggestions={suggerimenti} maxTags={5} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="ti-email">Invita per email</Label>
        <TagInput
          id="ti-email"
          placeholder="nome@esempio.it"
          transform={(t) => t.trim().toLowerCase()}
          validate={(t) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t) || "Inserisci un indirizzo email valido"}
          hint="Incolla più indirizzi separati da virgola"
        />
      </div>
    </div>
  )
}
