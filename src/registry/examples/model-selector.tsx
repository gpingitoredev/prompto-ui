import { useState } from "react"
import { ArrowUp, Feather, Paperclip, Zap } from "lucide-react"
import { ModelSelector, type Model } from "@/components/ui/model-selector"

const modelli: Model[] = [
  { id: "pro", name: "Prompto Pro", description: "Il più capace: ragionamento profondo, codice e analisi complesse.", badge: "capable", speed: 2, cost: 5, icon: <PromptoMark /> },
  { id: "flash", name: "Prompto Flash", description: "Risposte quasi istantanee per le attività di tutti i giorni.", badge: "fast", speed: 5, cost: 2, icon: <Zap /> },
  { id: "mini", name: "Prompto Mini", description: "Leggero ed economico, ideale per grandi volumi.", badge: "cheap", speed: 4, cost: 1, icon: <Feather /> },
  { id: "ultra", name: "Prompto Ultra", description: "Disponibile con il piano Team.", speed: 1, cost: 5, icon: <PromptoMark />, disabled: true },
]

export default function ModelSelectorDemo() {
  const [modello, setModello] = useState("pro")
  const attivo = modelli.find((m) => m.id === modello)

  return (
    <div className="grid w-full max-w-xl gap-6">
      <section className="grid gap-2">
        <span className="text-xs font-medium text-muted-foreground">Campo · impostazioni dell'assistente</span>
        <div className="flex flex-wrap items-center gap-3">
          <ModelSelector models={modelli} value={modello} onValueChange={setModello} />
          <p className="text-sm text-muted-foreground" aria-live="polite">
            Attivo: <span className="font-semibold text-foreground">{attivo?.name}</span>
          </p>
        </div>
      </section>

      <section className="grid gap-2">
        <span className="text-xs font-medium text-muted-foreground">Compatto · barra del composer</span>
        <div className="rounded-2xl bg-card p-2 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
          <p className="px-2 pt-1.5 pb-3 text-sm text-muted-foreground">Riassumi il report trimestrale in cinque punti…</p>
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Allega file" className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[10px] text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25">
              <Paperclip className="size-4" />
            </button>
            <ModelSelector models={modelli} defaultValue="flash" variant="ghost" />
            <button type="button" aria-label="Invia" className="ml-auto inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-brand text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_8px_24px_-8px_var(--brand)] outline-none transition-transform focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.94]">
              <ArrowUp className="size-4" />
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-2">
        <span className="text-xs font-medium text-muted-foreground">Disabilitato</span>
        <ModelSelector models={modelli} defaultValue="mini" disabled className="w-fit" />
      </section>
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
