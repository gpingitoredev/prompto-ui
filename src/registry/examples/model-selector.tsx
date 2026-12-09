import { useState } from "react"
import { Feather, Sparkles, Zap } from "lucide-react"
import { ModelSelector, type Model } from "@/components/ui/model-selector"

const modelli: Model[] = [
  { id: "pro", name: "Prompto Pro", description: "Il più capace: ragionamento profondo, codice e analisi complesse.", badge: "capable", speed: 2, cost: 5, icon: <Sparkles /> },
  { id: "flash", name: "Prompto Flash", description: "Risposte quasi istantanee per le attività di tutti i giorni.", badge: "fast", speed: 5, cost: 2, icon: <Zap /> },
  { id: "mini", name: "Prompto Mini", description: "Leggero ed economico, ideale per grandi volumi.", badge: "cheap", speed: 4, cost: 1, icon: <Feather /> },
  { id: "ultra", name: "Prompto Ultra", description: "Disponibile con il piano Team.", speed: 1, cost: 5, icon: <Sparkles />, disabled: true },
]

export default function ModelSelectorDemo() {
  const [modello, setModello] = useState("pro")
  return (
    <div className="flex flex-col items-start gap-4">
      <ModelSelector models={modelli} value={modello} onValueChange={setModello} />
      <ModelSelector models={modelli} defaultValue="flash" variant="ghost" />
      <p className="text-sm text-muted-foreground">
        Modello attivo: <span className="font-medium text-foreground">{modelli.find((m) => m.id === modello)?.name}</span>
      </p>
    </div>
  )
}
