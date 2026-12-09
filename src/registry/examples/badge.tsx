import { BadgeCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function BadgeDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge>Nuovo</Badge>
      <Badge variant="secondary">Secondario</Badge>
      <Badge variant="outline">Contorno</Badge>
      <Badge variant="destructive">Scaduto</Badge>
      <Badge variant="success"><BadgeCheck /> Verificato</Badge>
      <Badge className="h-5 min-w-5 rounded-full px-1 font-mono tabular-nums">8</Badge>
      <Badge className="h-5 min-w-5 rounded-full px-1 font-mono tabular-nums" variant="destructive">99+</Badge>
    </div>
  )
}
