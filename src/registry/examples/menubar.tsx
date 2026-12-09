import { useState } from "react"
import { FilePlus2, FolderOpen, Printer, Redo2, Save, Scissors, Search, Undo2, Copy, ClipboardPaste, Share, Download } from "lucide-react"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar"

export default function MenubarDemo() {
  const [comando, setComando] = useState("—")
  const [righello, setRighello] = useState(true)
  const [griglia, setGriglia] = useState(false)
  const [stato, setStato] = useState(true)
  const [zoom, setZoom] = useState("100")
  const [profilo, setProfilo] = useState("giulia")
  const esegui = (nome: string) => () => setComando(nome)

  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-muted/40 shadow-[0_0_0_1px_var(--border),0_12px_32px_-16px_rgb(0_0_0/0.18)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]">
      <div className="flex items-center gap-3 border-b bg-card px-2 py-2 sm:px-3">
        <div className="hidden gap-1.5 sm:flex" aria-hidden="true">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>
        <Menubar className="h-9 min-w-0 gap-0 shadow-none sm:gap-0.5 dark:shadow-none [&>[data-slot=menubar-trigger]]:px-2 sm:[&>[data-slot=menubar-trigger]]:px-3" aria-label="Menu dell'editor">
          <MenubarMenu>
            <MenubarTrigger className="font-display font-semibold">Bozza</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={esegui("Informazioni")}>Informazioni su Bozza</MenubarItem>
              <MenubarItem onSelect={esegui("Preferenze")}>
                Preferenze… <MenubarShortcut>⌘,</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem variant="destructive" onSelect={esegui("Esci")}>
                Esci da Bozza <MenubarShortcut>⌘Q</MenubarShortcut>
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={esegui("Nuovo documento")}>
                <FilePlus2 /> Nuovo documento <MenubarShortcut>⌘N</MenubarShortcut>
              </MenubarItem>
              <MenubarItem onSelect={esegui("Apri")}>
                <FolderOpen /> Apri… <MenubarShortcut>⌘O</MenubarShortcut>
              </MenubarItem>
              <MenubarSub>
                <MenubarSubTrigger inset>Apri recenti</MenubarSubTrigger>
                <MenubarSubContent className="w-56">
                  <MenubarItem onSelect={esegui("Apri Relazione Q3")}>Relazione Q3.bozza</MenubarItem>
                  <MenubarItem onSelect={esegui("Apri Verbale")}>Verbale assemblea.bozza</MenubarItem>
                  <MenubarItem onSelect={esegui("Apri Lettera")}>Lettera fornitori.bozza</MenubarItem>
                  <MenubarSeparator />
                  <MenubarItem onSelect={esegui("Cronologia svuotata")}>Svuota elenco</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
              <MenubarSeparator />
              <MenubarItem onSelect={esegui("Salva")}>
                <Save /> Salva <MenubarShortcut>⌘S</MenubarShortcut>
              </MenubarItem>
              <MenubarSub>
                <MenubarSubTrigger>
                  <Download /> Esporta come
                </MenubarSubTrigger>
                <MenubarSubContent>
                  <MenubarItem onSelect={esegui("Esporta PDF")}>PDF</MenubarItem>
                  <MenubarItem onSelect={esegui("Esporta Word")}>Word (.docx)</MenubarItem>
                  <MenubarItem onSelect={esegui("Esporta Markdown")}>Markdown</MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
              <MenubarItem onSelect={esegui("Condividi")}>
                <Share /> Condividi…
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem onSelect={esegui("Stampa")}>
                <Printer /> Stampa… <MenubarShortcut>⌘P</MenubarShortcut>
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Modifica</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onSelect={esegui("Annulla")}>
                <Undo2 /> Annulla <MenubarShortcut>⌘Z</MenubarShortcut>
              </MenubarItem>
              <MenubarItem disabled>
                <Redo2 /> Ripristina <MenubarShortcut>⇧⌘Z</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem onSelect={esegui("Taglia")}>
                <Scissors /> Taglia <MenubarShortcut>⌘X</MenubarShortcut>
              </MenubarItem>
              <MenubarItem onSelect={esegui("Copia")}>
                <Copy /> Copia <MenubarShortcut>⌘C</MenubarShortcut>
              </MenubarItem>
              <MenubarItem onSelect={esegui("Incolla")}>
                <ClipboardPaste /> Incolla <MenubarShortcut>⌘V</MenubarShortcut>
              </MenubarItem>
              <MenubarSeparator />
              <MenubarSub>
                <MenubarSubTrigger>
                  <Search /> Trova
                </MenubarSubTrigger>
                <MenubarSubContent className="w-56">
                  <MenubarItem onSelect={esegui("Trova")}>
                    Trova… <MenubarShortcut>⌘F</MenubarShortcut>
                  </MenubarItem>
                  <MenubarItem onSelect={esegui("Trova e sostituisci")}>
                    Trova e sostituisci <MenubarShortcut>⌥⌘F</MenubarShortcut>
                  </MenubarItem>
                  <MenubarItem onSelect={esegui("Trova successivo")}>
                    Trova successivo <MenubarShortcut>⌘G</MenubarShortcut>
                  </MenubarItem>
                </MenubarSubContent>
              </MenubarSub>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Vista</MenubarTrigger>
            <MenubarContent>
              <MenubarCheckboxItem checked={righello} onCheckedChange={setRighello}>
                Righello <MenubarShortcut>⌘R</MenubarShortcut>
              </MenubarCheckboxItem>
              <MenubarCheckboxItem checked={griglia} onCheckedChange={setGriglia}>
                Griglia
              </MenubarCheckboxItem>
              <MenubarCheckboxItem checked={stato} onCheckedChange={setStato}>
                Barra di stato
              </MenubarCheckboxItem>
              <MenubarSeparator />
              <MenubarLabel inset>Zoom</MenubarLabel>
              <MenubarRadioGroup value={zoom} onValueChange={setZoom}>
                <MenubarRadioItem value="75">75%</MenubarRadioItem>
                <MenubarRadioItem value="100">100%</MenubarRadioItem>
                <MenubarRadioItem value="150">150%</MenubarRadioItem>
              </MenubarRadioGroup>
              <MenubarSeparator />
              <MenubarItem inset onSelect={esegui("Schermo intero")}>
                Schermo intero <MenubarShortcut>⌃⌘F</MenubarShortcut>
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>Profili</MenubarTrigger>
            <MenubarContent>
              <MenubarRadioGroup value={profilo} onValueChange={setProfilo}>
                <MenubarRadioItem value="giulia">Giulia Rossi</MenubarRadioItem>
                <MenubarRadioItem value="marco">Marco Bianchi</MenubarRadioItem>
                <MenubarRadioItem value="sara">Sara Conti</MenubarRadioItem>
              </MenubarRadioGroup>
              <MenubarSeparator />
              <MenubarItem inset onSelect={esegui("Gestisci profili")}>
                Gestisci profili…
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      </div>
      <div className="relative h-40 bg-background">
        {righello && <div aria-hidden="true" className="h-5 border-b bg-[repeating-linear-gradient(to_right,var(--border)_0_1px,transparent_1px_12px)] bg-muted/40" />}
        {griglia && (
          <div aria-hidden="true" className="absolute inset-0 top-5 bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(to_right,var(--border)_1px,transparent_1px)] bg-[size:24px_24px] opacity-60" />
        )}
        <div className="relative p-5" style={{ fontSize: `${Number(zoom) / 100}rem` }}>
          <p className="font-display font-semibold tracking-[-0.02em]">Relazione trimestrale</p>
          <p className="mt-1 text-[0.85em] text-muted-foreground">Usa le frecce per muoverti tra i menu, Invio per aprirli, Esc per chiuderli.</p>
        </div>
      </div>
      {stato && (
        <div className="flex items-center justify-between border-t bg-card px-4 py-1.5 text-xs text-muted-foreground">
          <span aria-live="polite">
            Ultimo comando: <span className="font-semibold text-foreground">{comando}</span>
          </span>
          <span className="font-mono">{zoom}%</span>
        </div>
      )}
    </div>
  )
}
