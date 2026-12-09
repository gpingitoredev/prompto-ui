import type { ReactNode } from "react"
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react"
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

export default function SheetDemo() {
  return (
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
  )
}
