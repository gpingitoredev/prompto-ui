import { useState } from "react"
import { Truck } from "lucide-react"
import { InputIndirizzo, formatIndirizzo, type Indirizzo } from "@/components/ui/input-indirizzo"

export default function InputIndirizzoDemo() {
  const [salvato, setSalvato] = useState<Indirizzo | null>(null)

  return (
    <div className="grid w-full max-w-xl gap-5 rounded-2xl bg-card p-6 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
      <InputIndirizzo
        legend="Indirizzo di spedizione"
        name="spedizione"
        onValueChange={(v, r) => setSalvato(r.valid ? v : null)}
      />
      <p className="flex items-center gap-2 border-t border-border/70 pt-4 text-xs text-muted-foreground" aria-live="polite">
        <Truck aria-hidden="true" className={`size-3.5 shrink-0 ${salvato ? "text-brand" : ""}`} />
        {salvato ? (
          <span>
            Consegna stimata in 24/48 h a <span className="font-medium text-foreground">{salvato.comune} ({salvato.provincia})</span>
            <span className="sr-only">: {formatIndirizzo(salvato)}</span>
          </span>
        ) : (
          "Scrivi «Bol» nel comune: la provincia si compila da sola."
        )}
      </p>
    </div>
  )
}
