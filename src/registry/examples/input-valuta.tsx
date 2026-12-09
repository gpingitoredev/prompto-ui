import { useState } from "react"
import { Label } from "@/components/ui/label"
import { InputValuta, formatEuro } from "@/components/ui/input-valuta"

const preset = [50, 100, 250, 500]

export default function InputValutaDemo() {
  const [importo, setImporto] = useState<number | null>(1234.56)

  return (
    <div className="grid w-full max-w-sm gap-7">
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
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Importi rapidi">
          {preset.map((n) => {
            const active = importo === n
            return (
              <button
                key={n}
                type="button"
                aria-pressed={active}
                onClick={() => setImporto(n)}
                className="h-7 cursor-pointer rounded-full bg-muted/60 px-3 text-xs font-semibold text-muted-foreground tabular-nums shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-[background-color,color,box-shadow,transform] duration-150 hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97] aria-pressed:bg-brand/10 aria-pressed:text-brand aria-pressed:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_30%,transparent)] dark:bg-input/30"
              >
                {formatEuro(n, false)} €
              </button>
            )
          })}
          <span className="ml-auto text-xs text-muted-foreground">
            Valore: <span className="font-mono text-foreground tabular-nums">{importo === null ? "null" : importo}</span>
          </span>
        </div>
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
