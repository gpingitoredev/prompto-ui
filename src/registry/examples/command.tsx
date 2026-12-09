import { useState } from "react"
import {
  Calculator, CalendarDays, Search, CreditCard, FilePlus2, FolderOpen, LayoutDashboard, LogOut, Moon, Settings, User, Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, useCommandShortcut,
} from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"

export default function CommandDemo() {
  const [aperto, setAperto] = useState(false)
  const [ultima, setUltima] = useState<string | null>(null)
  useCommandShortcut(() => setAperto((o) => !o))

  const esegui = (azione: string) => {
    setUltima(azione)
    setAperto(false)
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <Command label="Comandi rapidi">
        <CommandInput placeholder="Scrivi un comando o cerca…" />
        <CommandList>
          <CommandEmpty>Nessun comando trovato.</CommandEmpty>
          <CommandGroup heading="Suggerimenti">
            <CommandItem icon={<CalendarDays />} onSelect={setUltima}>Calendario</CommandItem>
            <CommandItem icon={<Calculator />} keywords={["conti", "somma"]} onSelect={setUltima}>Calcolatrice</CommandItem>
            <CommandItem icon={<LayoutDashboard />} onSelect={setUltima}>Dashboard</CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Impostazioni">
            <CommandItem icon={<User />} shortcut={["⌘", "P"]} onSelect={setUltima}>Profilo</CommandItem>
            <CommandItem icon={<CreditCard />} shortcut={["⌘", "B"]} keywords={["fatture", "pagamenti"]} onSelect={setUltima}>Fatturazione</CommandItem>
            <CommandItem icon={<Settings />} shortcut={["⌘", ","]} onSelect={setUltima}>Preferenze</CommandItem>
            <CommandItem icon={<Users />} disabled>Gestione team</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>

      <div className="flex flex-col items-center gap-2">
        <Button variant="outline" onClick={() => setAperto(true)} className="h-10 w-72 justify-start gap-2.5 pr-2 pl-3 font-medium text-muted-foreground">
          <Search className="text-muted-foreground" />
          <span className="flex-1 text-left">Cerca o esegui un comando…</span>
          <span className="flex gap-1"><Kbd>⌘</Kbd><Kbd>K</Kbd></span>
        </Button>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {ultima ? <>Ultimo comando: <span className="font-semibold text-brand">{ultima}</span></> : "Prova a cercare “fatt” o “clc”, oppure premi ⌘K"}
        </p>
      </div>

      <CommandDialog open={aperto} onOpenChange={setAperto}>
        <CommandInput placeholder="Cosa vuoi fare?" trailing={<Kbd>Esc</Kbd>} />
        <CommandList className="max-h-96">
          <CommandEmpty>Nessun comando trovato.</CommandEmpty>
          <CommandGroup heading="Azioni rapide">
            <CommandItem icon={<FilePlus2 />} shortcut={["⌘", "N"]} onSelect={esegui}>Nuovo documento</CommandItem>
            <CommandItem icon={<FolderOpen />} shortcut={["⌘", "O"]} onSelect={esegui}>Apri progetto</CommandItem>
            <CommandItem icon={<Moon />} keywords={["tema", "scuro", "dark"]} onSelect={esegui}>Cambia tema</CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Vai a">
            <CommandItem icon={<LayoutDashboard />} onSelect={esegui}>Dashboard</CommandItem>
            <CommandItem icon={<CalendarDays />} onSelect={esegui}>Calendario</CommandItem>
            <CommandItem icon={<CreditCard />} onSelect={esegui}>Fatturazione</CommandItem>
            <CommandItem icon={<Settings />} onSelect={esegui}>Impostazioni</CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Account">
            <CommandItem icon={<LogOut />} onSelect={esegui}>Esci</CommandItem>
          </CommandGroup>
        </CommandList>
        <div className="flex items-center justify-between border-t border-border/70 bg-muted/30 px-3.5 py-2 text-[11px] font-medium text-muted-foreground dark:bg-input/10">
          <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> per navigare</span>
          <span className="flex items-center gap-1.5"><Kbd>↵</Kbd> per eseguire</span>
        </div>
      </CommandDialog>
    </div>
  )
}
