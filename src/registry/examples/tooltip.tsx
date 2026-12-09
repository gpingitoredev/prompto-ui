import { Bold, Italic, Link2, Strikethrough, Underline } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

const strumenti = [
  { label: "Grassetto", icon: <Bold />, tasto: "⌘B" },
  { label: "Corsivo", icon: <Italic />, tasto: "⌘I" },
  { label: "Sottolineato", icon: <Underline />, tasto: "⌘U" },
  { label: "Barrato", icon: <Strikethrough />, tasto: "⌘⇧X" },
  { label: "Inserisci link", icon: <Link2 />, tasto: "⌘K" },
]

export default function TooltipDemo() {
  return (
    <div className="flex flex-col items-center gap-8">
      <div role="toolbar" aria-label="Formattazione" className="flex items-center gap-0.5 rounded-xl bg-card p-1 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        {strumenti.map((s) => (
          <Tooltip key={s.label}>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={s.label}>
                {s.icon}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {s.label} <Kbd>{s.tasto}</Kbd>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {(["top", "right", "bottom", "left"] as const).map((side) => (
          <Tooltip key={side} delayDuration={200}>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm">
                {{ top: "Sopra", right: "Destra", bottom: "Sotto", left: "Sinistra" }[side]}
              </Button>
            </TooltipTrigger>
            <TooltipContent side={side}>Tooltip posizionato {{ top: "sopra", right: "a destra", bottom: "sotto", left: "a sinistra" }[side]}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </div>
  )
}
