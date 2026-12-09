import { useState } from "react"
import { Check, Copy, Link2, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"

export default function PopoverDemo() {
  const [copiato, setCopiato] = useState(false)
  const link = "https://prompto.dev/p/sito-vetrina"

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">
            <SlidersHorizontal /> Dimensioni
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <div className="grid gap-4">
            <PopoverHeader>
              <PopoverTitle>Dimensioni</PopoverTitle>
              <PopoverDescription>Imposta le dimensioni del livello.</PopoverDescription>
            </PopoverHeader>
            <div className="grid gap-2">
              {[
                { id: "larghezza", l: "Larghezza", v: "100%" },
                { id: "larghezza-max", l: "Larg. massima", v: "300px" },
                { id: "altezza", l: "Altezza", v: "25px" },
                { id: "altezza-max", l: "Alt. massima", v: "none" },
              ].map((f) => (
                <div key={f.id} className="grid grid-cols-3 items-center gap-4">
                  <Label htmlFor={`pop-${f.id}`}>{f.l}</Label>
                  <Input id={`pop-${f.id}`} defaultValue={f.v} className="col-span-2 h-8" />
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
        <PopoverContent align="end" className="w-[22rem]">
          <PopoverHeader>
            <PopoverTitle>Condividi il progetto</PopoverTitle>
            <PopoverDescription>Chiunque abbia il link potrà visualizzarlo.</PopoverDescription>
          </PopoverHeader>
          <div className="mt-4 flex items-center gap-2">
            <Label htmlFor="pop-link" className="sr-only">Link</Label>
            <Input id="pop-link" defaultValue={link} readOnly className="h-8 font-mono text-xs" />
            <Button
              size="icon-sm"
              variant="outline"
              aria-label={copiato ? "Link copiato" : "Copia link"}
              onClick={() => {
                void navigator.clipboard?.writeText(link)
                setCopiato(true)
              }}
            >
              {copiato ? <Check className="text-brand" /> : <Copy />}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
