import { useState } from "react"
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, LayoutGrid, List, Strikethrough, Underline } from "lucide-react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export default function ToggleGroupDemo() {
  const [vista, setVista] = useState("griglia")
  const [periodo, setPeriodo] = useState("30g")

  return (
    <div className="flex flex-col items-center gap-8">
      <ToggleGroup type="multiple" variant="outline" defaultValue={["grassetto"]} aria-label="Formattazione del testo">
        <ToggleGroupItem value="grassetto" aria-label="Grassetto"><Bold /></ToggleGroupItem>
        <ToggleGroupItem value="corsivo" aria-label="Corsivo"><Italic /></ToggleGroupItem>
        <ToggleGroupItem value="sottolineato" aria-label="Sottolineato"><Underline /></ToggleGroupItem>
        <ToggleGroupItem value="barrato" aria-label="Barrato"><Strikethrough /></ToggleGroupItem>
      </ToggleGroup>

      <ToggleGroup type="single" defaultValue="sinistra" aria-label="Allineamento">
        <ToggleGroupItem value="sinistra" aria-label="Allinea a sinistra"><AlignLeft /></ToggleGroupItem>
        <ToggleGroupItem value="centro" aria-label="Centra"><AlignCenter /></ToggleGroupItem>
        <ToggleGroupItem value="destra" aria-label="Allinea a destra"><AlignRight /></ToggleGroupItem>
      </ToggleGroup>

      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        value={vista}
        onValueChange={(v) => v && setVista(v)}
        aria-label="Modalità di visualizzazione"
      >
        <ToggleGroupItem value="griglia"><LayoutGrid />Griglia</ToggleGroupItem>
        <ToggleGroupItem value="elenco"><List />Elenco</ToggleGroupItem>
      </ToggleGroup>

      <ToggleGroup
        type="single"
        size="sm"
        spacing={4}
        value={periodo}
        onValueChange={(v) => v && setPeriodo(v)}
        aria-label="Periodo"
        className="rounded-lg bg-muted p-1"
      >
        {[
          ["7g", "7 giorni"],
          ["30g", "30 giorni"],
          ["3m", "3 mesi"],
          ["12m", "12 mesi"],
        ].map(([v, l]) => (
          <ToggleGroupItem
            key={v}
            value={v}
            className="h-7 text-muted-foreground hover:bg-transparent data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm dark:data-[state=on]:bg-input/50"
          >
            {l}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
