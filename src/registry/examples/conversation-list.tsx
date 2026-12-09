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
    <div className="flex h-[560px] w-full max-w-72 flex-col rounded-2xl bg-sidebar p-2.5 shadow-[0_0_0_1px_var(--sidebar-border)]">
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
      />
      {note && (
        <p role="status" className="mt-2 rounded-lg bg-brand/10 px-2.5 py-1.5 text-[12px] text-foreground/85">
          {note}
        </p>
      )}
    </div>
  )
}
