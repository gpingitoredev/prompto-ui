import { useState } from "react"
import { Download, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"

type Stato = "consegnato" | "in-lavorazione" | "spedito" | "annullato"

interface Ordine {
  id: string
  cliente: string
  email: string
  citta: string
  data: Date
  stato: Stato
  totale: number
}

const nomi = [
  ["Giulia Rossi", "Milano"], ["Marco Bianchi", "Torino"], ["Chiara Esposito", "Napoli"], ["Luca Romano", "Roma"],
  ["Francesca Colombo", "Bergamo"], ["Alessandro Ricci", "Bologna"], ["Sara Marino", "Palermo"], ["Davide Greco", "Bari"],
  ["Elena Bruno", "Firenze"], ["Matteo Gallo", "Genova"], ["Martina Conti", "Verona"], ["Federico De Luca", "Padova"],
  ["Valentina Mancini", "Trieste"], ["Simone Costa", "Cagliari"], ["Alessia Giordano", "Perugia"], ["Andrea Rizzo", "Lecce"],
  ["Beatrice Lombardi", "Trento"], ["Nicolò Moretti", "Ancona"], ["Ilaria Barbieri", "Parma"], ["Tommaso Fontana", "Modena"],
  ["Giorgia Santoro", "Salerno"], ["Riccardo Mariani", "Pisa"], ["Aurora Rinaldi", "Brescia"], ["Gabriele Caruso", "Catania"],
] as const
const stati: Stato[] = ["consegnato", "spedito", "in-lavorazione", "consegnato", "annullato", "consegnato", "spedito"]

const ordini: Ordine[] = nomi.map(([cliente, citta], i) => ({
  id: `ORD-${(4821 + i * 7).toString()}`,
  cliente,
  email: `${cliente.toLowerCase().replace(/ /g, ".").normalize("NFD").replace(/[̀-ͯ]/g, "")}@esempio.it`,
  citta,
  data: new Date(2026, 10, 2 + ((i * 5) % 36)),
  stato: stati[i % stati.length],
  totale: Math.round(((i * 7919) % 1800) + 39.9 + (i % 3) * 0.5) + (i % 2 ? 0.9 : 0),
}))

const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" })
const data = new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "short", year: "numeric" })

const statoUi: Record<Stato, { label: string; variant: "success" | "default" | "warning" | "secondary" }> = {
  consegnato: { label: "Consegnato", variant: "success" },
  spedito: { label: "Spedito", variant: "default" },
  "in-lavorazione": { label: "In lavorazione", variant: "warning" },
  annullato: { label: "Annullato", variant: "secondary" },
}

const initials = (n: string) => n.split(" ").map((p) => p[0]).slice(0, 2).join("")

const columns: DataTableColumn<Ordine>[] = [
  {
    id: "id",
    header: "Ordine",
    accessor: (o) => o.id,
    sortable: true,
    cell: (o) => <span className="font-mono text-xs text-muted-foreground">{o.id}</span>,
  },
  {
    id: "cliente",
    header: "Cliente",
    accessor: (o) => o.cliente,
    sortable: true,
    hideable: false,
    cell: (o) => (
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[radial-gradient(120%_120%_at_20%_0%,color-mix(in_oklch,var(--brand)_24%,transparent),color-mix(in_oklch,var(--brand)_6%,transparent))] font-display text-[11px] font-semibold text-brand">
          {initials(o.cliente)}
        </span>
        <div className="flex flex-col">
          <span className="font-medium">{o.cliente}</span>
          <span className="text-xs text-muted-foreground">{o.email}</span>
        </div>
      </div>
    ),
  },
  { id: "citta", header: "Città", accessor: (o) => o.citta, sortable: true, className: "text-muted-foreground" },
  {
    id: "data",
    header: "Data",
    accessor: (o) => o.data,
    sortable: true,
    cell: (o) => <span className="text-muted-foreground tabular-nums">{data.format(o.data)}</span>,
  },
  {
    id: "stato",
    header: "Stato",
    accessor: (o) => statoUi[o.stato].label,
    sortable: true,
    cell: (o) => (
      <Badge variant={statoUi[o.stato].variant} dot>
        {statoUi[o.stato].label}
      </Badge>
    ),
  },
  {
    id: "totale",
    header: "Totale",
    accessor: (o) => o.totale,
    sortable: true,
    searchable: false,
    align: "right",
    cell: (o) => <span className={`font-semibold tabular-nums ${o.stato === "annullato" ? "text-muted-foreground line-through decoration-muted-foreground/50" : ""}`}>{euro.format(o.totale)}</span>,
  },
]

export default function DataTableDemo() {
  const [selezionati, setSelezionati] = useState<string[]>([])
  return (
    <div className="w-full max-w-4xl">
      <DataTable
        label="Ordini recenti"
        data={ordini}
        columns={columns}
        getRowId={(o) => o.id}
        selectedIds={selezionati}
        onSelectionChange={setSelezionati}
        searchPlaceholder="Cerca per cliente, email, città…"
        initialSort={{ id: "data", direction: "desc" }}
        pageSize={5}
        toolbar={
          <>
            {selezionati.length > 0 ? (
              <Button variant="outline" size="sm">
                <Download />
                <span className="hidden sm:inline">Esporta ({selezionati.length})</span>
              </Button>
            ) : null}
            <Button size="sm" variant="brand">
              <Plus />
              <span className="hidden sm:inline">Nuovo ordine</span>
            </Button>
          </>
        }
      />
    </div>
  )
}
