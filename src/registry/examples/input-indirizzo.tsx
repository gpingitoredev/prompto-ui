import { useState } from "react"
import { InputIndirizzo, formatIndirizzo, type Indirizzo } from "@/components/ui/input-indirizzo"

export default function InputIndirizzoDemo() {
  const [salvato, setSalvato] = useState<Indirizzo | null>(null)

  return (
    <div className="grid w-full max-w-xl gap-6">
      <InputIndirizzo
        legend="Indirizzo di spedizione"
        name="spedizione"
        onValueChange={(v, r) => setSalvato(r.valid ? v : null)}
      />
      <p className="text-xs text-muted-foreground">
        {salvato ? (
          <>
            Pronto per la spedizione: <span className="text-foreground">{formatIndirizzo(salvato)}</span>
          </>
        ) : (
          "Scrivi «Bol» nel comune: la provincia si compila da sola."
        )}
      </p>
    </div>
  )
}
