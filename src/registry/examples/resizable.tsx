import * as React from "react"
import { FileCodeIcon, FileTextIcon, FolderIcon, PanelLeftIcon, TerminalIcon } from "lucide-react"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

const files = [
  { name: "app", folder: true },
  { name: "page.tsx", icon: FileCodeIcon, active: true },
  { name: "layout.tsx", icon: FileCodeIcon },
  { name: "fatture.ts", icon: FileCodeIcon },
  { name: "LEGGIMI.md", icon: FileTextIcon },
]

export default function ResizableExample() {
  const [sidebarClosed, setSidebarClosed] = React.useState(false)
  const [layout, setLayout] = React.useState<number[]>([22, 50, 28])

  return (
    <div className="w-full max-w-3xl">
      <div className="h-[420px] overflow-x-auto overflow-y-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]">
        <div className="h-full min-w-[600px]">
        <ResizablePanelGroup direction="horizontal" onLayout={setLayout}>
          <ResizablePanel defaultSize={22} minSize={16} maxSize={35} collapsible onCollapse={setSidebarClosed} className="bg-muted/40 dark:bg-input/10">
            <div className="flex h-full flex-col">
              <div className="flex h-10 items-center gap-2 px-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <PanelLeftIcon className="size-3.5" aria-hidden="true" /> Esplora
              </div>
              <ul className="flex flex-col gap-0.5 px-2 text-[13px]">
                {files.map((f) => {
                  const Icon = f.folder ? FolderIcon : f.icon!
                  return (
                    <li
                      key={f.name}
                      className={
                        f.active
                          ? "flex items-center gap-2 rounded-lg bg-brand/10 px-2 py-1.5 font-medium text-brand"
                          : `flex items-center gap-2 rounded-lg px-2 py-1.5 text-foreground/80 ${f.folder ? "" : "pl-6"}`
                      }
                    >
                      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{f.name}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel defaultSize={50} minSize={30}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={68} minSize={25}>
                <div className="flex h-full flex-col">
                  <div className="flex h-10 items-center gap-2 border-b border-border/60 px-4 text-[13px] font-medium">
                    <FileCodeIcon className="size-3.5 text-brand" aria-hidden="true" /> page.tsx
                  </div>
                  <pre className="flex-1 overflow-auto p-4 font-mono text-[12.5px] leading-relaxed text-muted-foreground">
                    <span className="text-brand">export default</span> <span className="text-foreground">function</span> Fatture() {"{"}
                    {"\n"}  <span className="text-foreground">const</span> totale = somma(righe)
                    {"\n"}  <span className="text-foreground">return</span> {"<"}Riepilogo totale={"{"}totale{"}"} /{">"}
                    {"\n"}
                    {"}"}
                  </pre>
                </div>
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize={32} minSize={15} collapsible className="bg-muted/30 dark:bg-black/20">
                <div className="flex h-full flex-col">
                  <div className="flex h-9 items-center gap-2 px-4 text-xs font-medium text-muted-foreground">
                    <TerminalIcon className="size-3.5" aria-hidden="true" /> Terminale
                  </div>
                  <div className="flex-1 overflow-auto px-4 pb-3 font-mono text-[12px] leading-relaxed">
                    <p className="text-muted-foreground">$ pnpm dev</p>
                    <p>
                      <span className="text-brand">✓</span> Pronto in 412 ms su <span className="underline">localhost:5173</span>
                    </p>
                  </div>
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel defaultSize={28} minSize={20}>
            <div className="flex h-full flex-col gap-3 p-4">
              <p className="font-display text-sm font-semibold tracking-[-0.02em]">Anteprima</p>
              <div className="rounded-xl bg-muted/50 p-3 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20">
                <p className="text-xs text-muted-foreground">Totale fatture</p>
                <p className="font-display text-2xl font-semibold tracking-[-0.02em] tabular-nums">€ 18.420</p>
              </div>
              <div className="space-y-2">
                {[72, 48, 86].map((w, i) => (
                  <div key={i} className="h-2 rounded-full bg-muted dark:bg-input/40">
                    <div className="h-full rounded-full bg-brand/70" style={{ width: `${w}%` }} />
                  </div>
                ))}
              </div>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <p>
          Trascina le maniglie, usa le frecce con il focus, <span className="font-medium text-foreground">doppio clic</span> per ripristinare. Invio chiude la barra laterale.
        </p>
        <p className="font-mono tabular-nums">
          {sidebarClosed ? "barra chiusa · " : ""}
          {layout.map((n) => `${Math.round(n)}%`).join(" · ")}
        </p>
      </div>
    </div>
  )
}
