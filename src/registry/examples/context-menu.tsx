import { useState } from "react"
import { AppWindow, Copy, Download, FileText, FolderInput, Link2, Mail, MessageSquare, MousePointerClick, Pencil, Share2, Star, Trash2 } from "lucide-react"
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"

export default function ContextMenuDemo() {
  const [ultima, setUltima] = useState("Nessuna azione")
  const [preferito, setPreferito] = useState(true)
  const [estensioni, setEstensioni] = useState(false)
  const [ordine, setOrdine] = useState("data")
  const fai = (azione: string) => () => setUltima(azione)

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <ContextMenu>
        <ContextMenuTrigger className="group/area relative flex h-56 w-full flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-border bg-muted/30 transition-colors data-[state=open]:border-brand/40 data-[state=open]:bg-brand/[0.03]">
          <div className="flex w-56 items-center gap-3 rounded-xl bg-card p-3 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_8px_20px_-12px_rgb(0_0_0/0.15)] transition-transform duration-200 group-data-[state=open]/area:scale-[1.02] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)] motion-reduce:transition-none">
            <span className="flex size-10 items-center justify-center rounded-[10px] bg-brand/10 text-brand">
              <FileText className="size-5" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="flex items-center gap-1.5 truncate text-sm font-semibold">
                Preventivo-Rossi{estensioni && <span className="text-muted-foreground">.pdf</span>}
                {preferito && <Star className="size-3.5 fill-brand text-brand" aria-label="Preferito" />}
              </span>
              <span className="text-xs text-muted-foreground">248 KB · modificato oggi</span>
            </span>
          </div>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MousePointerClick className="size-3.5" aria-hidden="true" /> Clic destro o pressione prolungata
          </span>
        </ContextMenuTrigger>
        <ContextMenuContent className="w-60">
          <ContextMenuItem onSelect={fai("Apri")}>
            <FileText /> Apri <ContextMenuShortcut>↵</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <AppWindow /> Apri con
            </ContextMenuSubTrigger>
            <ContextMenuSubContent className="w-48">
              <ContextMenuItem onSelect={fai("Apri con Anteprima")}>Anteprima</ContextMenuItem>
              <ContextMenuItem onSelect={fai("Apri con Acrobat")}>Adobe Acrobat</ContextMenuItem>
              <ContextMenuItem onSelect={fai("Apri con Chrome")}>Google Chrome</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem disabled>Altra app…</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuItem onSelect={fai("Rinomina")}>
            <Pencil /> Rinomina <ContextMenuShortcut>F2</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onSelect={fai("Duplica")}>
            <Copy /> Duplica <ContextMenuShortcut>⌘D</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem onSelect={fai("Sposta in…")}>
            <FolderInput /> Sposta in…
          </ContextMenuItem>
          <ContextMenuItem onSelect={fai("Scarica")}>
            <Download /> Scarica <ContextMenuShortcut>⇧⌘S</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger>
              <Share2 /> Condividi
            </ContextMenuSubTrigger>
            <ContextMenuSubContent className="w-52">
              <ContextMenuItem onSelect={fai("Link copiato")}>
                <Link2 /> Copia link <ContextMenuShortcut>⌘L</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuItem onSelect={fai("Invia via email")}>
                <Mail /> Invia via email
              </ContextMenuItem>
              <ContextMenuItem onSelect={fai("Inviato su Slack")}>
                <MessageSquare /> Invia su Slack
              </ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
          <ContextMenuSeparator />
          <ContextMenuCheckboxItem checked={preferito} onCheckedChange={setPreferito}>
            Preferito
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem checked={estensioni} onCheckedChange={setEstensioni}>
            Mostra estensione
          </ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuLabel inset>Ordina per</ContextMenuLabel>
          <ContextMenuRadioGroup value={ordine} onValueChange={setOrdine}>
            <ContextMenuRadioItem value="nome">Nome</ContextMenuRadioItem>
            <ContextMenuRadioItem value="data">Data di modifica</ContextMenuRadioItem>
            <ContextMenuRadioItem value="dimensione">Dimensione</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive" onSelect={fai("Spostato nel cestino")}>
            <Trash2 /> Sposta nel cestino <ContextMenuShortcut>⌘⌫</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        Ultima azione: <span className="font-semibold text-foreground">{ultima}</span>
      </p>
    </div>
  )
}
