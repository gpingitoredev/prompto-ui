import { ArrowBigUp, Command, CornerDownLeft, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

const shortcuts = [
  { label: "Apri la palette dei comandi", keys: ["⌘", "K"] },
  { label: "Nuovo documento", keys: ["⌘", "N"] },
  { label: "Mostra le scorciatoie", keys: ["?"] },
  { label: "Cambia tema", keys: [<Command key="c" aria-label="Command" />, <ArrowBigUp key="s" aria-label="Maiusc" />, "L"] },
]

export default function KbdDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-6">
      <div className="relative w-full">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Cerca nella documentazione…" aria-label="Cerca nella documentazione" className="pr-16 pl-10" />
        <KbdGroup className="absolute top-1/2 right-2.5 -translate-y-1/2">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </div>

      <dl className="w-full divide-y divide-border/70 rounded-2xl bg-card px-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        {shortcuts.map((s) => (
          <div key={s.label} className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-sm text-foreground/85">{s.label}</dt>
            <dd>
              <KbdGroup>
                {s.keys.map((k, i) => (
                  <Kbd key={i}>{k}</Kbd>
                ))}
              </KbdGroup>
            </dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="outline" size="sm" className="pr-1.5">
          Salva bozza <Kbd>⌘ S</Kbd>
        </Button>
        <Button size="sm" className="pr-1.5">
          Invia <Kbd className="bg-none bg-primary-foreground/15 text-primary-foreground/80 shadow-none dark:bg-primary-foreground/10"><CornerDownLeft /></Kbd>
        </Button>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Premi <Kbd>Esc</Kbd> per chiudere qualsiasi finestra.
      </p>
    </div>
  )
}
