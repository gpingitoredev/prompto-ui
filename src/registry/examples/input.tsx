import { AtSign, Euro, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { Label } from "@/components/ui/label"

export default function InputDemo() {
  return (
    <div className="grid w-full max-w-md gap-6">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input className="pr-12 pl-10" placeholder="Cerca progetti, persone, file…" aria-label="Cerca" />
        <Kbd className="absolute top-1/2 right-2.5 -translate-y-1/2">⌘K</Kbd>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="in-email">Email</Label>
          <div className="relative">
            <AtSign className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="in-email" type="email" className="pl-10" placeholder="giulia@studio.it" autoComplete="email" />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="in-budget">Budget mensile</Label>
          <div className="relative">
            <Euro className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="in-budget" type="number" inputMode="decimal" className="pr-14 pl-10" defaultValue={1250} aria-describedby="in-budget-unit" />
            <span id="in-budget-unit" className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-medium text-muted-foreground">
              / mese
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="in-url">Indirizzo del sito</Label>
        <div className="flex">
          <span className="inline-flex items-center rounded-l-[10px] bg-muted px-3 text-sm text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/40 dark:shadow-[inset_0_0_0_1px_var(--input)]">
            https://
          </span>
          <Input id="in-url" className="-ml-px rounded-l-none" placeholder="studio-bianchi.it" />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="in-cf">Codice fiscale</Label>
        <Input id="in-cf" aria-invalid defaultValue="RSSMRA80" className="font-mono uppercase tracking-wide" aria-describedby="in-cf-err" />
        <p id="in-cf-err" className="text-[13px] font-medium text-destructive">
          Il codice fiscale deve avere 16 caratteri.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="in-ro">ID workspace</Label>
          <Input id="in-ro" readOnly defaultValue="ws_8F2K91" className="font-mono text-muted-foreground" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="in-dis">Dominio (piano Pro)</Label>
          <Input id="in-dis" disabled placeholder="Non disponibile" />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="in-file">Logo aziendale</Label>
        <Input id="in-file" type="file" accept="image/*" />
      </div>
    </div>
  )
}
