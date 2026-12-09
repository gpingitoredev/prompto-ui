import { useState } from "react"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

const piani = [
  { id: "base", nome: "Base", prezzo: "Gratis", descrizione: "Per progetti personali e prove." },
  { id: "pro", nome: "Pro", prezzo: "12 €/mese", descrizione: "Progetti illimitati e dominio personalizzato." },
  { id: "team", nome: "Team", prezzo: "39 €/mese", descrizione: "Collaborazione, ruoli e supporto prioritario." },
]

export default function RadioGroupDemo() {
  const [piano, setPiano] = useState("pro")

  return (
    <div className="grid w-full max-w-md gap-10">
      <div className="grid gap-3">
        <p className="text-sm font-medium">Densità dell'interfaccia</p>
        <RadioGroup defaultValue="comoda" aria-label="Densità dell'interfaccia">
          <div className="flex items-center gap-3">
            <RadioGroupItem value="predefinita" id="densita-1" />
            <Label htmlFor="densita-1">Predefinita</Label>
          </div>
          <div className="flex items-center gap-3">
            <RadioGroupItem value="comoda" id="densita-2" />
            <Label htmlFor="densita-2">Comoda</Label>
          </div>
          <div className="flex items-center gap-3">
            <RadioGroupItem value="compatta" id="densita-3" />
            <Label htmlFor="densita-3">Compatta</Label>
          </div>
          <div className="flex items-center gap-3">
            <RadioGroupItem value="ridotta" id="densita-4" disabled />
            <Label htmlFor="densita-4">Ridotta (presto disponibile)</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="grid gap-3">
        <div>
          <p className="text-sm font-medium">Piano di abbonamento</p>
          <p className="text-sm text-muted-foreground">Puoi cambiare piano in qualsiasi momento.</p>
        </div>
        <RadioGroup value={piano} onValueChange={setPiano} aria-label="Piano di abbonamento">
          {piani.map((p) => (
            <label
              key={p.id}
              htmlFor={`piano-${p.id}`}
              className="flex cursor-pointer items-start gap-3 rounded-xl bg-card p-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] transition-[background-color,box-shadow] duration-150 hover:bg-muted/40 has-[[data-state=checked]]:bg-brand/5 has-[[data-state=checked]]:shadow-[0_0_0_1.5px_var(--brand),0_4px_14px_-6px_var(--brand)] dark:has-[[data-state=checked]]:bg-brand/10"
            >
              <RadioGroupItem value={p.id} id={`piano-${p.id}`} className="mt-0.5" />
              <div className="grid flex-1 gap-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium leading-none">{p.nome}</span>
                  <span className="text-sm font-medium tabular-nums">{p.prezzo}</span>
                </div>
                <span className="text-sm text-muted-foreground">{p.descrizione}</span>
              </div>
            </label>
          ))}
        </RadioGroup>
      </div>
    </div>
  )
}
