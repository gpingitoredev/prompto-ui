import { useState } from "react"
import { Code2, Database, PenTool, Palette, Server, Smartphone } from "lucide-react"
import { Combobox, type ComboboxOption } from "@/components/ui/combobox"
import { Label } from "@/components/ui/label"

const citta: ComboboxOption[] = [
  { value: "milano", label: "Milano", description: "Lombardia", group: "Nord" },
  { value: "torino", label: "Torino", description: "Piemonte", group: "Nord" },
  { value: "venezia", label: "Venezia", description: "Veneto", group: "Nord" },
  { value: "bologna", label: "Bologna", description: "Emilia-Romagna", group: "Nord" },
  { value: "firenze", label: "Firenze", description: "Toscana", group: "Centro" },
  { value: "roma", label: "Roma", description: "Lazio", group: "Centro" },
  { value: "perugia", label: "Perugia", description: "Umbria", group: "Centro" },
  { value: "napoli", label: "Napoli", description: "Campania", group: "Sud e isole" },
  { value: "bari", label: "Bari", description: "Puglia", group: "Sud e isole" },
  { value: "palermo", label: "Palermo", description: "Sicilia", group: "Sud e isole" },
  { value: "cagliari", label: "Cagliari", description: "Sardegna", group: "Sud e isole" },
]

const competenze: ComboboxOption[] = [
  { value: "react", label: "React", icon: <Code2 />, keywords: ["frontend"] },
  { value: "typescript", label: "TypeScript", icon: <Code2 /> },
  { value: "design", label: "Design di interfacce", icon: <Palette />, keywords: ["ui", "ux"] },
  { value: "figma", label: "Figma", icon: <PenTool /> },
  { value: "node", label: "Node.js", icon: <Server />, keywords: ["backend"] },
  { value: "sql", label: "PostgreSQL", icon: <Database />, keywords: ["database"] },
  { value: "mobile", label: "Sviluppo mobile", icon: <Smartphone />, disabled: true },
]

const persone = [
  "Giulia Bianchi", "Marco Rossi", "Sara Esposito", "Luca Romano", "Chiara Colombo", "Matteo Ricci",
  "Francesca Marino", "Alessandro Greco", "Elena Bruno", "Davide Gallo", "Martina Conti", "Simone De Luca",
]

// Simula una ricerca lato server con latenza
const cercaPersone = (q: string) =>
  new Promise<ComboboxOption[]>((resolve) =>
    setTimeout(() => {
      const n = q.trim().toLowerCase()
      resolve(
        persone
          .filter((p) => p.toLowerCase().includes(n))
          .map((p) => ({ value: p.toLowerCase().replace(/\s/g, "-"), label: p, description: `${p.split(" ")[0].toLowerCase()}@esempio.it` }))
      )
    }, 700)
  )

export default function ComboboxDemo() {
  const [sede, setSede] = useState<string | null>("bologna")
  const [skill, setSkill] = useState<string[]>(["react", "figma"])

  return (
    <div className="grid w-full max-w-sm gap-6">
      <div className="grid gap-2">
        <Label htmlFor="cb-sede">Sede di lavoro</Label>
        <Combobox id="cb-sede" options={citta} value={sede} onValueChange={setSede} placeholder="Cerca una città…" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="cb-skill">Competenze</Label>
        <Combobox
          id="cb-skill"
          multiple
          creatable
          options={competenze}
          value={skill}
          onValueChange={setSkill}
          placeholder="Aggiungi competenze…"
          emptyMessage="Nessuna competenza trovata"
        />
        <p className="text-xs text-muted-foreground">Digita una voce che non esiste per crearla.</p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="cb-persona">Assegna a</Label>
        <Combobox id="cb-persona" loadOptions={cercaPersone} placeholder="Cerca un collega…" emptyMessage="Nessun collega trovato" />
      </div>
    </div>
  )
}
