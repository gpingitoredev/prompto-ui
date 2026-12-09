import { useState } from "react"
import { Check, Copy, Globe, Link2, MapPin, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"

export default function PopoverDemo() {
  const [copiato, setCopiato] = useState(false)
  const [pubblico, setPubblico] = useState(true)
  const link = "https://prompto.dev/p/sito-vetrina"

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="data-[state=open]:bg-accent">
            <SlidersHorizontal /> Dimensioni
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <div className="grid gap-4">
            <PopoverHeader>
              <PopoverTitle>Dimensioni</PopoverTitle>
              <PopoverDescription>Imposta le dimensioni del livello selezionato.</PopoverDescription>
            </PopoverHeader>
            <div className="grid gap-2">
              {[
                { id: "larghezza", l: "Larghezza", v: "100%" },
                { id: "larghezza-max", l: "Larg. massima", v: "300px" },
                { id: "altezza", l: "Altezza", v: "25px" },
                { id: "altezza-max", l: "Alt. massima", v: "none" },
              ].map((f) => (
                <div key={f.id} className="grid grid-cols-3 items-center gap-4">
                  <Label htmlFor={`pop-${f.id}`} className="text-muted-foreground">{f.l}</Label>
                  <Input id={`pop-${f.id}`} defaultValue={f.v} className="col-span-2 h-8 font-mono text-xs tabular-nums" />
                </div>
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>

      <Popover onOpenChange={(o) => !o && setCopiato(false)}>
        <PopoverTrigger asChild>
          <Button>
            <Link2 /> Condividi
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-[22rem] p-0">
          <div className="p-4">
            <PopoverHeader>
              <PopoverTitle>Condividi il progetto</PopoverTitle>
              <PopoverDescription>{pubblico ? "Chiunque abbia il link potrà visualizzarlo." : "Solo i membri del team possono aprirlo."}</PopoverDescription>
            </PopoverHeader>
            <div className="mt-4 flex items-center gap-2">
              <Label htmlFor="pop-link" className="sr-only">Link</Label>
              <Input id="pop-link" defaultValue={link} readOnly disabled={!pubblico} className="h-8 font-mono text-xs" />
              <Button
                size="icon-sm"
                variant="outline"
                disabled={!pubblico}
                aria-label={copiato ? "Link copiato" : "Copia link"}
                onClick={() => {
                  void navigator.clipboard?.writeText(link)
                  setCopiato(true)
                }}
              >
                {copiato ? <Check className="text-brand" /> : <Copy />}
              </Button>
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-3 rounded-b-2xl border-t border-border/70 bg-muted/30 px-4 py-3 dark:bg-input/10">
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-[10px] bg-card text-brand shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-input/40">
              <Globe className="size-4" />
            </span>
            <span className="grid flex-1 leading-tight">
              <span className="text-sm font-semibold">Accesso pubblico</span>
              <span className="text-xs text-muted-foreground">{pubblico ? "Attivo · sola lettura" : "Disattivato"}</span>
            </span>
            <Switch checked={pubblico} onCheckedChange={setPubblico} aria-label="Accesso pubblico" />
          </label>
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger className="group cursor-pointer rounded-full outline-none focus-visible:ring-4 focus-visible:ring-brand/25" aria-label="Profilo di Sara Conti">
          <span className="grid size-9 place-items-center rounded-full bg-brand bg-[linear-gradient(to_bottom,rgb(255_255_255/0.2),transparent)] text-xs font-semibold text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_4px_12px_-4px_var(--brand)] transition-transform duration-150 motion-safe:group-active:scale-[0.94]">
            SC
          </span>
        </PopoverTrigger>
        <PopoverContent showArrow side="top" sideOffset={10} className="w-64">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-brand/10 font-display font-semibold text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent)]">SC</span>
            <PopoverHeader>
              <PopoverTitle>Sara Conti</PopoverTitle>
              <PopoverDescription className="flex items-center gap-1"><MapPin className="size-3" aria-hidden="true" />Milano · Product designer</PopoverDescription>
            </PopoverHeader>
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[["Progetti", "14"], ["Commenti", "212"], ["Team", "3"]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-muted/50 py-2 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25">
                <dd className="font-display text-base font-semibold tabular-nums">{v}</dd>
                <dt className="text-[11px] text-muted-foreground">{k}</dt>
              </div>
            ))}
          </dl>
          <PopoverClose asChild>
            <Button variant="outline" size="sm" className="mt-3 w-full">Apri profilo</Button>
          </PopoverClose>
        </PopoverContent>
      </Popover>
    </div>
  )
}
