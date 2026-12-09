import { useState } from "react"
import { ArrowDownWideNarrow, ChevronDown, ChevronsUpDown, CreditCard, Keyboard, LifeBuoy, LogOut, MoreHorizontal, Pencil, Copy, Settings, Share2, Sparkles, Trash2, User, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function DropdownMenuDemo() {
  const [barraStato, setBarraStato] = useState(true)
  const [pannello, setPannello] = useState(false)
  const [densita, setDensita] = useState("comoda")
  const [ordine, setOrdine] = useState("recenti")
  const ordini: Record<string, string> = { recenti: "Più recenti", nome: "Nome (A–Z)", dimensione: "Dimensione" }

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="h-12 gap-3 rounded-xl pr-3 pl-2 data-[state=open]:bg-accent">
            <span className="flex size-8 items-center justify-center rounded-full bg-brand bg-[linear-gradient(to_bottom,rgb(255_255_255/0.2),transparent)] text-xs font-semibold text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_2px_8px_-2px_var(--brand)]">GR</span>
            <span className="flex flex-col items-start leading-tight">
              <span className="text-sm font-semibold">Giulia Rossi</span>
              <span className="text-xs font-normal text-muted-foreground">giulia@studio.it</span>
            </span>
            <ChevronsUpDown className="ml-1 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64">
          <div className="mb-1 flex items-center gap-2.5 rounded-lg bg-muted/50 px-2.5 py-2 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25">
            <Sparkles className="size-4 text-brand" aria-hidden="true" />
            <div className="grid text-xs leading-tight">
              <span className="font-semibold">Piano Team</span>
              <span className="text-muted-foreground tabular-nums">8 di 10 posti usati</span>
            </div>
          </div>
          <DropdownMenuLabel>Il mio account</DropdownMenuLabel>
          <DropdownMenuGroup>
            <DropdownMenuItem>
              <User /> Profilo <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <CreditCard /> Fatturazione <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings /> Impostazioni <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Keyboard /> Scorciatoie <DropdownMenuShortcut>⌘K</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Vista</DropdownMenuLabel>
          <DropdownMenuCheckboxItem checked={barraStato} onCheckedChange={setBarraStato}>
            Barra di stato
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked={pannello} onCheckedChange={setPannello}>
            Pannello laterale
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Densità</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={densita} onValueChange={setDensita}>
            <DropdownMenuRadioItem value="compatta">Compatta</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="comoda">Comoda</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="ampia">Ampia</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <Users /> Invita nel team
          </DropdownMenuItem>
          <DropdownMenuItem>
            <LifeBuoy /> Assistenza
          </DropdownMenuItem>
          <DropdownMenuItem disabled>API (presto)</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <LogOut /> Esci <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="data-[state=open]:bg-accent">
            <ArrowDownWideNarrow className="text-muted-foreground" /> {ordini[ordine]}
            <ChevronDown className="text-muted-foreground transition-transform duration-200 in-data-[state=open]:rotate-180" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-52">
          <DropdownMenuLabel>Ordina per</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={ordine} onValueChange={setOrdine}>
            {Object.entries(ordini).map(([v, l]) => (
              <DropdownMenuRadioItem key={v} value={v} closeOnSelect>{l}</DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Altre azioni" className="data-[state=open]:bg-accent">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem>
            <Pencil /> Rinomina
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Copy /> Duplica <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Share2 /> Condividi
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <Trash2 /> Elimina <DropdownMenuShortcut>⌫</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
