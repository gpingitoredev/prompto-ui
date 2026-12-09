import { useState, type ReactNode } from "react"
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Minus, Plus, ShoppingBag } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  type SheetSide,
} from "@/components/ui/sheet"

const lati: { side: SheetSide; label: string; icon: ReactNode }[] = [
  { side: "top", label: "Sopra", icon: <ArrowUp /> },
  { side: "right", label: "Destra", icon: <ArrowRight /> },
  { side: "bottom", label: "Sotto", icon: <ArrowDown /> },
  { side: "left", label: "Sinistra", icon: <ArrowLeft /> },
]

const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" })

const prodottiIniziali = [
  { id: "lampada", nome: "Lampada Arco", variante: "Ottone · 40 cm", prezzo: 129, qta: 1, tinta: "from-amber-200 to-amber-400" },
  { id: "vaso", nome: "Vaso Duna", variante: "Ceramica sabbia", prezzo: 48, qta: 2, tinta: "from-stone-200 to-stone-400" },
  { id: "plaid", nome: "Plaid Lana Merino", variante: "Salvia", prezzo: 89, qta: 1, tinta: "from-emerald-200 to-emerald-400" },
]

function Carrello() {
  const [prodotti, setProdotti] = useState(prodottiIniziali)
  const pezzi = prodotti.reduce((n, p) => n + p.qta, 0)
  const totale = prodotti.reduce((n, p) => n + p.qta * p.prezzo, 0)
  const cambia = (id: string, d: number) =>
    setProdotti((ps) => ps.map((p) => (p.id === id ? { ...p, qta: Math.max(1, Math.min(9, p.qta + d)) } : p)))

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="brand">
          <ShoppingBag /> Carrello
          <span className="ml-0.5 rounded-full bg-white/20 px-1.5 text-xs font-bold tabular-nums">{pezzi}</span>
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Il tuo carrello</SheetTitle>
          <SheetDescription>
            <span className="tabular-nums">{pezzi}</span> articoli · spedizione gratuita sopra i 150 €
          </SheetDescription>
        </SheetHeader>
        <SheetBody className="py-2">
          <ul className="grid gap-1">
            {prodotti.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-accent/50">
                <span aria-hidden="true" className={cn("size-14 shrink-0 rounded-xl bg-gradient-to-br shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06),inset_0_1px_0_rgb(255_255_255/0.5)]", p.tinta)} />
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <span className="truncate text-sm font-semibold">{p.nome}</span>
                  <span className="truncate text-xs text-muted-foreground">{p.variante}</span>
                  <span className="text-sm font-semibold tabular-nums">{euro.format(p.prezzo)}</span>
                </div>
                <div role="group" aria-label={`Quantità di ${p.nome}`} className="flex items-center rounded-full bg-muted/60 p-0.5 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30">
                  <Button variant="ghost" size="icon-sm" className="size-7 rounded-full" aria-label="Diminuisci" disabled={p.qta === 1} onClick={() => cambia(p.id, -1)}>
                    <Minus className="size-3.5" />
                  </Button>
                  <span className="w-5 text-center text-sm font-semibold tabular-nums" aria-live="polite">{p.qta}</span>
                  <Button variant="ghost" size="icon-sm" className="size-7 rounded-full" aria-label="Aumenta" onClick={() => cambia(p.id, 1)}>
                    <Plus className="size-3.5" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </SheetBody>
        <SheetFooter className="gap-3 border-t border-border/70 pt-5">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-muted-foreground">Totale</span>
            <span className="font-display text-xl font-semibold tracking-[-0.02em] tabular-nums" aria-live="polite">{euro.format(totale)}</span>
          </div>
          <Button variant="brand" size="lg">Vai al pagamento</Button>
          <SheetClose asChild>
            <Button variant="ghost">Continua lo shopping</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export default function SheetDemo() {
  return (
    <div className="flex flex-col items-center gap-6">
      <Carrello />
      <div className="grid grid-cols-2 gap-2">
        {lati.map(({ side, label, icon }) => {
          const wide = side === "top" || side === "bottom"
          const col = wide ? "mx-auto w-full max-w-2xl" : undefined
          return (
            <Sheet key={side}>
              <SheetTrigger asChild>
                <Button variant="outline" className="w-32">
                  {icon} {label}
                </Button>
              </SheetTrigger>
              <SheetContent side={side}>
                <SheetHeader className={col}>
                  <SheetTitle>Impostazioni notifiche</SheetTitle>
                  <SheetDescription>Scegli come e quando vuoi essere avvisato.</SheetDescription>
                </SheetHeader>
                <SheetBody className={cn("grid gap-5 py-2", col)}>
                  <div className="grid gap-2">
                    <Label htmlFor={`sheet-email-${side}`}>Email per gli avvisi</Label>
                    <Input id={`sheet-email-${side}`} type="email" defaultValue="giulia@studio.it" />
                  </div>
                  {[
                    { id: "commenti", t: "Commenti", d: "Quando qualcuno risponde a un tuo commento.", on: true },
                    { id: "menzioni", t: "Menzioni", d: "Quando vieni citato in un progetto.", on: true },
                    { id: "novita", t: "Novità di prodotto", d: "Una email al mese, niente spam.", on: false },
                  ].map((o) => (
                    <div key={o.id} className="flex items-start justify-between gap-4">
                      <div className="grid gap-0.5">
                        <Label htmlFor={`sheet-${o.id}-${side}`}>{o.t}</Label>
                        <p className="text-sm text-muted-foreground">{o.d}</p>
                      </div>
                      <Switch id={`sheet-${o.id}-${side}`} defaultChecked={o.on} />
                    </div>
                  ))}
                </SheetBody>
                <SheetFooter className={cn(col, wide && "sm:flex-row-reverse sm:justify-start")}>
                  <SheetClose asChild>
                    <Button>Salva preferenze</Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button variant="outline">Annulla</Button>
                  </SheetClose>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          )
        })}
      </div>
    </div>
  )
}
