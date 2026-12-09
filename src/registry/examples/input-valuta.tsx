import { useState } from "react"
import { Label } from "@/components/ui/label"
import { InputValuta, formatEuro } from "@/components/ui/input-valuta"

export default function InputValutaDemo() {
  const [importo, setImporto] = useState<number | null>(1234.56)

  return (
    <div className="grid w-full max-w-sm gap-8">
      <div className="grid gap-2">
        <Label htmlFor="valuta-importo">Importo del bonifico</Label>
        <InputValuta
          id="valuta-importo"
          value={importo}
          onValueChange={setImporto}
          min={1}
          max={15000}
          description="Da 1,00 € a 15.000,00 € · il punto diventa virgola"
        />
        <p className="text-xs text-muted-foreground">
          Valore in uscita:{" "}
          <span className="font-mono text-foreground">{importo === null ? "null" : importo}</span>
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="valuta-budget">Budget mensile (solo euro interi)</Label>
        <InputValuta id="valuta-budget" cents={false} defaultValue={2500} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="valuta-max">Rimborso spese (massimo {formatEuro(500)} €)</Label>
        <InputValuta id="valuta-max" max={500} defaultValue={620} />
      </div>
    </div>
  )
}
