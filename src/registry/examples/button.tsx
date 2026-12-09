import { ArrowRight, Loader2, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ButtonDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button>Continua <ArrowRight /></Button>
        <Button variant="secondary">Secondario</Button>
        <Button variant="outline">Contorno</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="destructive"><Trash2 /> Elimina</Button>
        <Button size="sm" variant="outline">Piccolo</Button>
        <Button size="lg">Grande</Button>
        <Button size="icon" variant="outline" aria-label="Aggiungi"><Plus /></Button>
        <Button disabled><Loader2 className="animate-spin" /> Attendi</Button>
      </div>
    </div>
  )
}
