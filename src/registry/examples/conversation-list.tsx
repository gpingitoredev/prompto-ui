import { useState } from "react"
import { ConversationList, type Conversation } from "@/components/ui/conversation-list"

const now = new Date()
const ago = (days: number, hours = 0) => new Date(now.getTime() - days * 86_400_000 - hours * 3_600_000)

const initial: Conversation[] = [
  { id: "1", title: "Piano editoriale per il blog di gennaio", updatedAt: ago(0, 1), pinned: true },
  { id: "2", title: "Correzione bug sul carrello", updatedAt: ago(0, 2) },
  { id: "3", title: "Itinerario di 3 giorni a Napoli", updatedAt: ago(0, 5) },
  { id: "4", title: "Email di sollecito al fornitore", updatedAt: ago(1, 3) },
  { id: "5", title: "Riassunto del verbale di assemblea", updatedAt: ago(1, 8) },
  { id: "6", title: "Ricetta del ragù per 8 persone", updatedAt: ago(3) },
  { id: "7", title: "Confronto mutuo fisso o variabile", updatedAt: ago(5), pinned: true },
  { id: "8", title: "Traduzione del contratto in inglese", updatedAt: ago(12) },
  { id: "9", title: "Idee per il nome della startup", updatedAt: ago(24) },
  { id: "10", title: "Domande per il colloquio da frontend", updatedAt: ago(48) },
]

export default function ConversationListDemo() {
  const [items, setItems] = useState(initial)
  const [active, setActive] = useState("2")
  const [note, setNote] = useState("")

  return (
    <div className="flex h-[600px] w-full max-w-72 flex-col gap-3 rounded-2xl bg-sidebar p-2.5 shadow-[0_0_0_1px_var(--sidebar-border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--sidebar-border),inset_0_1px_0_rgb(255_255_255/0.05)]">
      <div className="flex items-center gap-2 px-1.5 pt-1">
        <span className="flex size-7 items-center justify-center rounded-[9px] bg-foreground text-background shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.2)]">
          <svg viewBox="12 12 80 76" className="size-3.5" aria-hidden="true">
            <path d="M14 14H34L64 50H44Z" fill="currentColor" />
            <path d="M44 50H64L34 86H14Z" fill="currentColor" fillOpacity="0.45" />
            <rect x="68" y="70.6" width="22" height="15.4" rx="2.5" className="fill-brand" />
          </svg>
        </span>
        <span className="font-display text-[15px] font-semibold tracking-[-0.02em]">Prompto</span>
      </div>
      <ConversationList
        conversations={items}
        activeId={active}
        now={now}
        onSelect={setActive}
        onNewChat={() => {
          const id = String(Date.now())
          setItems((list) => [{ id, title: "Nuova conversazione", updatedAt: new Date() }, ...list])
          setActive(id)
        }}
        onRename={(id, title) => setItems((list) => list.map((c) => (c.id === id ? { ...c, title } : c)))}
        onTogglePin={(id, pinned) => setItems((list) => list.map((c) => (c.id === id ? { ...c, pinned } : c)))}
        onShare={(id) => setNote(`Link di condivisione creato per “${items.find((c) => c.id === id)?.title}”`)}
        onDelete={(id) => setItems((list) => list.filter((c) => c.id !== id))}
        className="flex-1"
      />
      {note && (
        <p role="status" className="rounded-[10px] bg-brand/10 px-2.5 py-1.5 text-[12px] text-foreground/85 ring-1 ring-brand/20 ring-inset">
          {note}
        </p>
      )}
      <div className="flex items-center gap-2.5 border-t border-sidebar-border px-1.5 pt-2.5">
        <span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-semibold shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/40">GR</span>
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-[13px] font-semibold">Giulia Romano</span>
          <span className="truncate text-[11px] text-muted-foreground">Piano Pro</span>
        </span>
      </div>
    </div>
  )
}
