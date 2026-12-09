import { useState } from "react"
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, Bold, Italic, Kanban, LayoutGrid, List, Strikethrough, Underline } from "lucide-react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const periodi = [
  ["7g", "7 giorni"],
  ["30g", "30 giorni"],
  ["3m", "3 mesi"],
  ["12m", "12 mesi"],
] as const

export default function ToggleGroupDemo() {
  const [vista, setVista] = useState("griglia")
  const [periodo, setPeriodo] = useState("30g")

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-7">
      <ToggleGroup
        type="single"
        variant="segmented"
        value={periodo}
        onValueChange={(v) => v && setPeriodo(v)}
        aria-label="Periodo del report"
      >
        {periodi.map(([v, l]) => (
          <ToggleGroupItem key={v} value={v} className="tabular-nums">{l}</ToggleGroupItem>
        ))}
      </ToggleGroup>

      <ToggleGroup
        type="single"
        variant="segmented"
        size="sm"
        value={vista}
        onValueChange={(v) => v && setVista(v)}
        aria-label="Modalità di visualizzazione"
      >
        <ToggleGroupItem value="griglia"><LayoutGrid /> Griglia</ToggleGroupItem>
        <ToggleGroupItem value="elenco"><List /> Elenco</ToggleGroupItem>
        <ToggleGroupItem value="bacheca"><Kanban /> Bacheca</ToggleGroupItem>
      </ToggleGroup>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <ToggleGroup type="multiple" variant="outline" defaultValue={["grassetto", "corsivo"]} aria-label="Formattazione del testo">
          <ToggleGroupItem value="grassetto" aria-label="Grassetto"><Bold /></ToggleGroupItem>
          <ToggleGroupItem value="corsivo" aria-label="Corsivo"><Italic /></ToggleGroupItem>
          <ToggleGroupItem value="sottolineato" aria-label="Sottolineato"><Underline /></ToggleGroupItem>
          <ToggleGroupItem value="barrato" aria-label="Barrato"><Strikethrough /></ToggleGroupItem>
        </ToggleGroup>

        <ToggleGroup type="single" spacing={2} defaultValue="sinistra" aria-label="Allineamento">
          <ToggleGroupItem value="sinistra" aria-label="Allinea a sinistra"><AlignLeft /></ToggleGroupItem>
          <ToggleGroupItem value="centro" aria-label="Centra"><AlignCenter /></ToggleGroupItem>
          <ToggleGroupItem value="destra" aria-label="Allinea a destra"><AlignRight /></ToggleGroupItem>
          <ToggleGroupItem value="giustifica" aria-label="Giustifica" disabled><AlignJustify /></ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  )
}
