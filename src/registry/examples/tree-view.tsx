import { useState } from "react"
import { TreeView } from "@/components/ui/tree-view"
import type { TreeNode } from "@/components/ui/tree-view"

const data: TreeNode[] = [
  {
    id: "src",
    name: "src",
    children: [
      {
        id: "components",
        name: "components",
        children: [
          {
            id: "ui",
            name: "ui",
            children: [
              { id: "button", name: "button.tsx" },
              { id: "card", name: "card.tsx" },
              { id: "tree-view", name: "tree-view.tsx", meta: <span className="rounded-full bg-brand/10 px-2 py-0.5 font-semibold text-brand ring-1 ring-brand/20 ring-inset">Nuovo</span> },
            ],
          },
          { id: "header", name: "header.tsx" },
        ],
      },
      { id: "lib", name: "lib", children: [{ id: "utils", name: "utils.ts" }] },
      { id: "app", name: "App.tsx" },
      { id: "css", name: "index.css", meta: "M" },
    ],
  },
  { id: "public", name: "public", children: [{ id: "logo", name: "logo.svg" }, { id: "og", name: "og-image.png" }] },
  { id: "pkg", name: "package.json" },
  { id: "readme", name: "README.md" },
]

export default function TreeViewDemo() {
  const [selected, setSelected] = useState<TreeNode | null>(null)
  return (
    <div className="w-full max-w-xs overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">Esplora</p>
        <p className="font-mono text-xs text-muted-foreground">prompto-ui</p>
      </div>
      <TreeView
        className="p-2"
        data={data}
        defaultExpanded={["src", "components", "ui"]}
        defaultSelectedId="tree-view"
        onSelect={setSelected}
      />
      <div className="border-t border-border/70 px-4 py-2.5 text-xs text-muted-foreground" aria-live="polite">
        {selected ? <>Selezionato: <span className="font-mono text-foreground">{selected.name}</span></> : "Usa le frecce per navigare"}
      </div>
    </div>
  )
}
