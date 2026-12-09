import { Kanban } from "@/components/ui/kanban"
import type { KanbanColumnData } from "@/components/ui/kanban"

const columns: KanbanColumnData[] = [
  {
    id: "todo",
    title: "Da fare",
    cards: [
      { id: "c1", title: "Ricerca utenti sul nuovo onboarding", description: "Intervistare 6 clienti attivi da meno di un mese.", tags: ["Ricerca"], priority: "media", assignee: "GR", meta: "18 dic" },
      { id: "c2", title: "Aggiornare la pagina dei prezzi", tags: ["Marketing", "Sito"], priority: "bassa", assignee: "LB" },
      { id: "c3", title: "Esportazione CSV dei report", description: "Richiesta da 14 clienti del piano Team.", tags: ["Prodotto"], priority: "alta", assignee: "MC" },
    ],
  },
  {
    id: "doing",
    title: "In corso",
    limit: 3,
    cards: [
      { id: "c4", title: "Nuovo selettore di date", description: "Supporto a intervalli e tastiera completa.", tags: ["Design system"], priority: "alta", assignee: "SF", meta: "oggi" },
      { id: "c5", title: "Migrazione a Tailwind v4", tags: ["Frontend"], priority: "media", assignee: "GR" },
    ],
  },
  {
    id: "review",
    title: "In revisione",
    cards: [{ id: "c6", title: "Notifiche email settimanali", tags: ["Backend"], priority: "media", assignee: "AT", meta: "2 commenti" }],
  },
  { id: "done", title: "Completato", cards: [{ id: "c7", title: "Dark mode per la dashboard", tags: ["Design"], priority: "bassa", assignee: "LB" }] },
]

export default function KanbanDemo() {
  return (
    <div className="w-full max-w-full">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-0.5">
          <h3 className="font-display text-[17px] leading-tight font-semibold tracking-[-0.02em]">Sprint 24 · Piattaforma</h3>
          <p className="text-[13px] text-muted-foreground">9 – 20 dicembre · 7 attività</p>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <kbd className="rounded-[5px] bg-muted px-1.5 py-0.5 font-sans text-[11px] font-semibold shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/40">Spazio</kbd>
          per prendere una card, poi le frecce per spostarla
        </p>
      </div>
      <Kanban defaultColumns={columns} />
    </div>
  )
}
