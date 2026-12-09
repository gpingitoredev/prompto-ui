import { useState } from "react"
import { BookOpen, FolderPlus, Lock, Search, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TreeView } from "@/components/ui/tree-view"
import type { TreeNode } from "@/components/ui/tree-view"

const git = (s: "M" | "A" | "U") => (
  <span
    className={
      s === "M"
        ? "font-mono font-semibold text-warning"
        : s === "A"
          ? "font-mono font-semibold text-success"
          : "font-mono font-semibold text-brand"
    }
    title={s === "M" ? "Modificato" : s === "A" ? "Aggiunto" : "Non tracciato"}
  >
    {s}
  </span>
)

const files: TreeNode[] = [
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
              { id: "card", name: "card.tsx", meta: git("M") },
              { id: "tree-view", name: "tree-view.tsx", meta: git("A") },
            ],
          },
          { id: "header", name: "header.tsx" },
        ],
      },
      { id: "lib", name: "lib", children: [{ id: "utils", name: "utils.ts" }] },
      { id: "app", name: "App.tsx" },
      { id: "css", name: "index.css", meta: git("M") },
    ],
  },
  { id: "public", name: "public", children: [{ id: "logo", name: "logo.svg" }, { id: "og", name: "og-image.png", meta: git("U") }] },
  { id: "pkg", name: "package.json" },
  { id: "readme", name: "README.md" },
]

const docs: TreeNode[] = [
  { id: "preferiti", name: "Preferiti", icon: <Star className="fill-warning/25 text-warning" />, meta: 3, children: [
    { id: "brief", name: "Brief campagna.md" },
    { id: "budget", name: "Budget Q1.json" },
    { id: "moodboard", name: "Moodboard.png" },
  ] },
  { id: "guide", name: "Guide del team", icon: <BookOpen />, meta: 12, children: [
    { id: "onboarding", name: "Onboarding.md" },
    { id: "tono", name: "Tono di voce.md" },
  ] },
  { id: "riservato", name: "Riservato", icon: <Lock />, disabled: true },
]

const shell =
  "w-full overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

export default function TreeViewDemo() {
  const [selected, setSelected] = useState<TreeNode | null>(null)
  return (
    <div className="grid w-full max-w-2xl items-start gap-6 sm:grid-cols-2">
      <div className={shell}>
        <div className="flex items-center justify-between border-b border-border/70 py-2 pr-2 pl-4">
          <p className="font-display text-sm font-semibold tracking-[-0.02em]">Esplora</p>
          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="icon-sm" aria-label="Cerca nei file"><Search /></Button>
            <Button variant="ghost" size="icon-sm" aria-label="Nuova cartella"><FolderPlus /></Button>
          </div>
        </div>
        <TreeView
          className="p-2"
          label="File del progetto"
          data={files}
          defaultExpanded={["src", "components", "ui"]}
          defaultSelectedId="tree-view"
          onSelect={setSelected}
        />
        <div className="flex items-center gap-2 border-t border-border/70 bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground" aria-live="polite">
          {selected ? (
            <>
              <span className="size-1.5 rounded-full bg-brand shadow-[0_0_6px_var(--brand)]" aria-hidden />
              <span className="truncate font-mono text-foreground">{selected.name}</span>
            </>
          ) : (
            <>Frecce per navigare · <kbd className="font-sans font-semibold">*</kbd> espande tutto</>
          )}
        </div>
      </div>

      <div className={shell}>
        <div className="border-b border-border/70 px-4 py-3">
          <p className="font-display text-sm font-semibold tracking-[-0.02em]">Documenti</p>
          <p className="text-xs text-muted-foreground">Studio Aurora · 15 file</p>
        </div>
        <TreeView className="p-2" label="Documenti" data={docs} guides={false} defaultExpanded={["preferiti"]} defaultSelectedId="brief" />
      </div>
    </div>
  )
}
