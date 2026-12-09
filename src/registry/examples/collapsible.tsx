import { useState } from "react"
import { FileCode2, FolderGit2, GitBranch, Star } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleChevron, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

const file = [
  { nome: "src/app/layout.tsx", righe: "+42 −8" },
  { nome: "src/components/fattura.tsx", righe: "+118 −3" },
  { nome: "src/lib/iva.ts", righe: "+27 −0" },
]

export default function CollapsibleDemo() {
  const [aperto, setAperto] = useState(true)

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <Collapsible open={aperto} onOpenChange={setAperto} variant="card">
        <CollapsibleTrigger>
          <span className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-[10px] bg-brand/10 text-brand">
              <FolderGit2 className="size-4.5" aria-hidden="true" />
            </span>
            <span className="flex flex-col">
              <span>fatturazione-elettronica</span>
              <span className="text-xs font-normal text-muted-foreground">3 file modificati · ramo feature/iva</span>
            </span>
          </span>
          <CollapsibleChevron />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="flex flex-col gap-1 rounded-xl bg-muted/50 p-1.5 shadow-[inset_0_0_0_1px_var(--border)]">
            {file.map((f) => (
              <li key={f.nome} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors hover:bg-background">
                <FileCode2 className="size-4 text-muted-foreground" aria-hidden="true" />
                <span className="flex-1 truncate font-mono text-[13px]">{f.nome}</span>
                <span className="font-mono text-xs text-muted-foreground">{f.righe}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <GitBranch className="size-3.5" aria-hidden="true" /> Ultimo commit 12 minuti fa da Marco Bianchi
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Collapsible>
        <CollapsibleTrigger>
          <span className="flex items-center gap-2">
            Preferiti <Badge className="h-5 px-2">4</Badge>
          </span>
          <CollapsibleChevron />
        </CollapsibleTrigger>
        <CollapsibleContent innerClassName="px-3 pt-1 pb-2">
          <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
            {["Report trimestrale Q3", "Bozza contratto Milano", "Roadmap prodotto 2027", "Presentazione investitori"].map((p) => (
              <li key={p} className="flex items-center gap-2">
                <Star className="size-3.5 text-brand" aria-hidden="true" /> {p}
              </li>
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>

      <Collapsible disabled>
        <CollapsibleTrigger>
          Archivio 2023 (sola lettura)
          <CollapsibleChevron />
        </CollapsibleTrigger>
        <CollapsibleContent>Contenuto non disponibile.</CollapsibleContent>
      </Collapsible>
    </div>
  )
}
