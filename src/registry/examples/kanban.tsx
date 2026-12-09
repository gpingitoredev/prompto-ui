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
      <Kanban defaultColumns={columns} />
      <p className="mt-3 text-xs text-muted-foreground">
        Trascina le card con il mouse oppure seleziona una card con Tab, premi Spazio e usa le frecce.
      </p>
    </div>
  )
}
