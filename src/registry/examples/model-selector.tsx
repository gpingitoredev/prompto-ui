import { useState } from "react"
import { Feather, Zap } from "lucide-react"
import { ModelSelector, type Model } from "@/components/ui/model-selector"

const modelli: Model[] = [
  { id: "pro", name: "Prompto Pro", description: "Il più capace: ragionamento profondo, codice e analisi complesse.", badge: "capable", speed: 2, cost: 5, icon: <PromptoMark /> },
  { id: "flash", name: "Prompto Flash", description: "Risposte quasi istantanee per le attività di tutti i giorni.", badge: "fast", speed: 5, cost: 2, icon: <Zap /> },
  { id: "mini", name: "Prompto Mini", description: "Leggero ed economico, ideale per grandi volumi.", badge: "cheap", speed: 4, cost: 1, icon: <Feather /> },
  { id: "ultra", name: "Prompto Ultra", description: "Disponibile con il piano Team.", speed: 1, cost: 5, icon: <PromptoMark />, disabled: true },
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

function PromptoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="12 12 80 76" className={className} aria-hidden="true">
      <path d="M14 14H34L64 50H44Z" fill="currentColor" />
      <path d="M44 50H64L34 86H14Z" fill="currentColor" fillOpacity="0.45" />
      <rect x="68" y="70.6" width="22" height="15.4" rx="2.5" className="fill-brand" />
    </svg>
  )
}
