import { ArrowBigUp, Command, CornerDownLeft, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

export default function KbdDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-8">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <KbdGroup>
          <Kbd>
            <Command />
          </Kbd>
          <Kbd>
            <ArrowBigUp />
          </Kbd>
          <Kbd>P</Kbd>
        </KbdGroup>
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <span className="text-sm text-muted-foreground">+</span>
          <Kbd>C</Kbd>
        </KbdGroup>
        <Kbd>Esc</Kbd>
        <Kbd>
          <CornerDownLeft /> Invio
        </Kbd>
      </div>

      <div className="relative w-full">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Cerca nella documentazione…" aria-label="Cerca nella documentazione" className="pr-16 pl-9" />
        <KbdGroup className="absolute top-1/2 right-2 -translate-y-1/2">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Premi <Kbd>⌘</Kbd> <Kbd>S</Kbd> per salvare o <Kbd>Esc</Kbd> per annullare.
      </p>

      <Button variant="outline" size="sm" className="pr-1.5">
        Salva bozza
        <Kbd>⌘ S</Kbd>
      </Button>
    </div>
  )
}
