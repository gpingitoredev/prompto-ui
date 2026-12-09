import { useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

const permessi = [
  { id: "leggere", nome: "Leggere i progetti" },
  { id: "commentare", nome: "Commentare e rivedere" },
  { id: "pubblicare", nome: "Pubblicare modifiche" },
]

export default function CheckboxDemo() {
  const [scelti, setScelti] = useState<string[]>(["leggere", "commentare"])
  const tutti = scelti.length === permessi.length
  const alcuni = scelti.length > 0 && !tutti

  return (
    <div className="grid w-full max-w-md gap-8">
      <div className="grid gap-4">
        <div className="flex items-center gap-3">
          <Checkbox id="cb-terms" />
          <Label htmlFor="cb-terms" className="font-medium">
            Accetto i termini e le condizioni
          </Label>
        </div>
        <div className="flex items-start gap-3">
          <Checkbox id="cb-notif" defaultChecked className="mt-px" />
          <div className="grid gap-1.5">
            <Label htmlFor="cb-notif">Notifiche via email</Label>
            <p className="text-[13px] text-muted-foreground">Un riepilogo ogni lunedì, niente spam.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Checkbox id="cb-dis" disabled defaultChecked />
          <Label htmlFor="cb-dis" className="font-medium">
            Backup automatico (incluso nel piano)
          </Label>
        </div>
      </div>

      <fieldset className="rounded-2xl bg-card p-1.5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <legend className="sr-only">Permessi del ruolo Editor</legend>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 hover:bg-muted/60">
          <Checkbox
            checked={tutti}
            indeterminate={alcuni}
            onChange={() => setScelti(tutti ? [] : permessi.map((p) => p.id))}
          />
          <span className="flex-1 font-display text-sm font-semibold tracking-[-0.01em]">Ruolo Editor</span>
          <span className="text-xs font-medium tabular-nums text-muted-foreground" aria-live="polite">
            {scelti.length} di {permessi.length}
          </span>
        </label>
        <div className="mx-3 my-1 h-px bg-border" />
        {permessi.map((p) => (
          <label key={p.id} className="flex cursor-pointer items-center gap-3 rounded-xl py-2.5 pr-3 pl-9 text-sm transition-colors duration-150 hover:bg-muted/60">
            <Checkbox
              checked={scelti.includes(p.id)}
              onChange={(e) => setScelti((s) => (e.target.checked ? [...s, p.id] : s.filter((x) => x !== p.id)))}
            />
            {p.nome}
          </label>
        ))}
      </fieldset>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] transition-[background-color,box-shadow] duration-200 hover:bg-muted/40 has-[:checked]:bg-brand/5 has-[:checked]:shadow-[0_0_0_1.5px_var(--brand),0_6px_18px_-8px_var(--brand)] dark:has-[:checked]:bg-brand/10">
        <Checkbox defaultChecked className="mt-px" />
        <div className="grid gap-1">
          <span className="text-sm font-semibold leading-none">Fatturazione annuale</span>
          <span className="text-[13px] text-muted-foreground">Risparmi il 20% rispetto al piano mensile.</span>
        </div>
      </label>
    </div>
  )
}
