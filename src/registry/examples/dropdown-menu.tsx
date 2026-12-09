import { useState } from "react"
import { ChevronsUpDown, CreditCard, Keyboard, LifeBuoy, LogOut, MoreHorizontal, Pencil, Copy, Settings, Share2, Trash2, User, Users } from "lucide-react"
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

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="h-11 gap-3 pr-3 pl-2">
            <span className="flex size-7 items-center justify-center rounded-full bg-brand text-xs font-semibold text-brand-foreground">GR</span>
            <span className="flex flex-col items-start leading-tight">
              <span className="text-sm font-medium">Giulia Rossi</span>
              <span className="text-xs font-normal text-muted-foreground">giulia@studio.it</span>
            </span>
            <ChevronsUpDown className="ml-1 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-60">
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
          <Button variant="ghost" size="icon" aria-label="Altre azioni">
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
