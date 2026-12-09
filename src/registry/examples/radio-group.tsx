import { useState } from "react"
import { Rocket, Truck, Zap } from "lucide-react"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

const piani = [
  { id: "base", nome: "Base", prezzo: "Gratis", descrizione: "Per progetti personali e prove." },
  { id: "pro", nome: "Pro", prezzo: "12 €/mese", descrizione: "Progetti illimitati e dominio personalizzato.", consigliato: true },
  { id: "team", nome: "Team", prezzo: "39 €/mese", descrizione: "Collaborazione, ruoli e supporto prioritario." },
]

const spedizioni = [
  { id: "standard", nome: "Standard", tempi: "3–5 giorni", Icona: Truck },
  { id: "express", nome: "Express", tempi: "24 ore", Icona: Zap },
  { id: "priority", nome: "Priority", tempi: "In giornata", Icona: Rocket },
]

const card =
  "cursor-pointer rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] transition-[background-color,box-shadow] duration-200 ease-out hover:bg-muted/40 dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)] has-[[data-state=checked]]:bg-brand/5 has-[[data-state=checked]]:shadow-[0_0_0_1.5px_var(--brand),0_6px_18px_-8px_var(--brand)] dark:has-[[data-state=checked]]:bg-brand/10 dark:has-[[data-state=checked]]:shadow-[0_0_0_1.5px_var(--brand),0_6px_18px_-8px_var(--brand)] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/20"

export default function RadioGroupDemo() {
  const [piano, setPiano] = useState("pro")

  return (
    <div className="grid w-full max-w-md gap-10">
      <div className="grid gap-3.5">
        <p id="rg-densita" className="text-[13px] font-semibold">
          Densità dell'interfaccia
        </p>
        <RadioGroup defaultValue="comoda" aria-labelledby="rg-densita">
          {[
            { v: "predefinita", t: "Predefinita" },
            { v: "comoda", t: "Comoda" },
            { v: "compatta", t: "Compatta" },
            { v: "ridotta", t: "Ridotta (presto disponibile)", disabled: true },
          ].map((o) => (
            <div key={o.v} className="flex items-center gap-3">
              <RadioGroupItem value={o.v} id={`densita-${o.v}`} disabled={o.disabled} />
              <Label htmlFor={`densita-${o.v}`} className="font-medium">
                {o.t}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      <div className="grid gap-3.5">
        <div className="grid gap-1">
          <p id="rg-piano" className="font-display text-base font-semibold tracking-[-0.02em]">
            Piano di abbonamento
          </p>
          <p className="text-[13px] text-muted-foreground">Puoi cambiare piano in qualsiasi momento.</p>
        </div>
        <RadioGroup value={piano} onValueChange={setPiano} aria-labelledby="rg-piano" className="gap-2.5">
          {piani.map((p) => (
            <label key={p.id} htmlFor={`piano-${p.id}`} className={`flex items-start gap-3 p-4 ${card}`}>
              <RadioGroupItem value={p.id} id={`piano-${p.id}`} className="mt-px" />
              <div className="grid flex-1 gap-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-semibold leading-none">
                    {p.nome}
                    {p.consigliato && (
                      <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand ring-1 ring-brand/20 ring-inset">
                        Consigliato
                      </span>
                    )}
                  </span>
                  <span className="font-display text-sm font-semibold tabular-nums tracking-[-0.01em]">{p.prezzo}</span>
                </div>
                <span className="text-[13px] text-muted-foreground">{p.descrizione}</span>
              </div>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="grid gap-3.5">
        <p id="rg-sped" className="text-[13px] font-semibold">
          Spedizione
        </p>
        <RadioGroup defaultValue="express" orientation="horizontal" aria-labelledby="rg-sped" className="grid-flow-row grid-cols-3 gap-2.5">
          {spedizioni.map(({ id, nome, tempi, Icona }) => (
            <label key={id} htmlFor={`sped-${id}`} className={`relative flex flex-col items-start gap-3 p-3.5 ${card}`}>
              <Icona className="size-5 text-muted-foreground transition-colors [label:has([data-state=checked])_&]:text-brand" aria-hidden="true" />
              <span className="grid gap-0.5">
                <span className="text-sm font-semibold">{nome}</span>
                <span className="text-xs text-muted-foreground">{tempi}</span>
              </span>
              <RadioGroupItem value={id} id={`sped-${id}`} className="absolute top-3.5 right-3.5" />
            </label>
          ))}
        </RadioGroup>
      </div>
    </div>
  )
}
