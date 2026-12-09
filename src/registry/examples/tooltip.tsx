import { Bold, CircleHelp, Italic, Link2, Sparkles, Strikethrough, Underline } from "lucide-react"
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
      <div role="toolbar" aria-label="Formattazione" className="flex items-center gap-0.5 rounded-xl bg-card p-1 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_8px_20px_-12px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        {strumenti.map((s, i) => (
          <Tooltip key={s.label}>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={s.label} className={i === 4 ? "ml-1" : undefined}>
                {s.icon}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {s.label} <Kbd>{s.tasto}</Kbd>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6">
        <div className="flex items-center gap-1.5 text-sm font-medium">
          Margine lordo
          <Tooltip delayDuration={150}>
            <TooltipTrigger
              aria-label="Cos’è il margine lordo?"
              className="grid size-6 cursor-help place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25"
            >
              <CircleHelp className="size-4" />
            </TooltipTrigger>
            <TooltipContent variant="light" side="bottom" className="max-w-60 flex-col items-start gap-1">
              <span className="font-display text-[13px] font-semibold tracking-[-0.01em] text-foreground">Margine lordo</span>
              <span className="leading-relaxed text-muted-foreground">Ricavi meno il costo del venduto, diviso per i ricavi. Questo mese: <span className="font-semibold text-foreground tabular-nums">42,8%</span>.</span>
            </TooltipContent>
          </Tooltip>
        </div>

        <Tooltip delayDuration={150}>
          <TooltipTrigger asChild>
            <Button variant="outline" size="sm"><Sparkles className="text-brand" />Riscrivi con AI</Button>
          </TooltipTrigger>
          <TooltipContent variant="brand">Novità: riscrive il testo nel tuo tono <Kbd>⌘J</Kbd></TooltipContent>
        </Tooltip>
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
