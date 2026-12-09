import { Bold, Bookmark, Italic, Star, Underline } from "lucide-react"
import { Toggle } from "@/components/ui/toggle"

export default function ToggleDemo() {
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center gap-2">
        <Toggle aria-label="Grassetto" defaultPressed>
          <Bold />
        </Toggle>
        <Toggle aria-label="Corsivo">
          <Italic />
        </Toggle>
        <Toggle aria-label="Sottolineato" disabled>
          <Underline />
        </Toggle>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Toggle variant="outline" size="sm" className="data-[state=on]:[&_svg]:fill-warning data-[state=on]:[&_svg]:stroke-warning">
          <Star />
          Preferito
        </Toggle>
        <Toggle variant="outline" defaultPressed className="data-[state=on]:[&_svg]:fill-foreground">
          <Bookmark />
          Salvato
        </Toggle>
        <Toggle variant="outline" size="lg" aria-label="Corsivo grande">
          <Italic />
        </Toggle>
      </div>
    </div>
  )
}
