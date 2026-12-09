import { useEffect, useMemo, useRef, useState } from "react"
import { Box, FileText, LayoutDashboard, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { all } from "./registry"
import { href } from "./router"
import { useI18n } from "./i18n"


export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [q, setQ] = useState("")
  const [i, setI] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const { t: dict, meta } = useI18n()
  const t = dict.search
  const g = dict.docs.guides

  const items = useMemo(() => {
    const list = [
      { title: g.intro, to: href("docs"), group: t.groupDocs, kind: "doc" },
      { title: g.explore, to: href("docs", "esplora"), group: t.groupDocs, kind: "doc" },
      { title: g.install, to: href("docs", "installazione"), group: t.groupDocs, kind: "doc" },
      { title: g.theme, to: href("docs", "tema"), group: t.groupDocs, kind: "doc" },
      { title: g.prompts, to: href("docs", "prompt-ai"), group: t.groupDocs, kind: "doc" },
      ...all.map((m) => ({
        title: meta(m).title,
        to: m.type === "ui" ? href("componenti", m.name) : href("blocchi", "vista", m.name),
        group: m.type === "ui" ? t.groupComponents : t.groupBlocks,
        kind: m.type,
      })),
    ]
    const s = q.trim().toLowerCase()
    return s ? list.filter((x) => x.title.toLowerCase().includes(s) || x.group.toLowerCase().includes(s)) : list
  }, [q, t, g, meta])

  useEffect(() => {
    if (open) {
      setQ("")
      setI(0)
      setTimeout(() => input.current?.focus(), 0)
    }
  }, [open])
  useEffect(() => setI(0), [q])

  if (!open) return null
  const go = (to: string) => {
    location.hash = to
    onOpenChange(false)
  }
  let last = ""

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[15vh] animate-fade" onMouseDown={() => onOpenChange(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.label}
        className="w-full max-w-lg overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-2xl animate-in"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") onOpenChange(false)
          if (e.key === "ArrowDown") { e.preventDefault(); setI((v) => Math.min(v + 1, items.length - 1)) }
          if (e.key === "ArrowUp") { e.preventDefault(); setI((v) => Math.max(v - 1, 0)) }
          if (e.key === "Enter" && items[i]) go(items[i].to)
        }}
      >
        <div className="flex h-12 items-center gap-2 border-b px-3">
          <Search className="size-4 shrink-0 opacity-50" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.placeholder}
            className="h-full w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className="max-h-80 overflow-y-auto p-1">
          {items.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">{t.empty}</p>}
          {items.map((it, idx) => {
            const head = it.group !== last ? (last = it.group) : null
            const Icon = it.kind === "ui" ? Box : it.kind === "block" ? LayoutDashboard : FileText
            return (
              <div key={it.to}>
                {head && <p className="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">{head}</p>}
                <button
                  onMouseMove={() => setI(idx)}
                  onClick={() => go(it.to)}
                  className={cn("flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm", idx === i && "bg-accent text-accent-foreground")}
                >
                  <Icon className="size-4 text-muted-foreground" />
                  {it.title}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
