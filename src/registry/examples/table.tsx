import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type Stato = "pagata" | "in-attesa" | "scaduta"

const fatture: { numero: string; cliente: string; data: string; stato: Stato; metodo: string; importo: number }[] = [
  { numero: "FT-2026/001", cliente: "Studio Bianchi Architetti", data: "2026-11-04", stato: "pagata", metodo: "Bonifico", importo: 2450 },
  { numero: "FT-2026/002", cliente: "Trattoria Da Gino", data: "2026-11-09", stato: "in-attesa", metodo: "Carta", importo: 380.5 },
  { numero: "FT-2026/003", cliente: "Ferretti & Figli S.r.l.", data: "2026-11-12", stato: "scaduta", metodo: "Ri.Ba.", importo: 1290 },
  { numero: "FT-2026/004", cliente: "Libreria Il Gabbiano", data: "2026-11-18", stato: "pagata", metodo: "PayPal", importo: 145.9 },
  { numero: "FT-2026/005", cliente: "Cantina Colli Euganei", data: "2026-11-23", stato: "pagata", metodo: "Bonifico", importo: 3820 },
  { numero: "FT-2026/006", cliente: "Officina Moretti", data: "2026-12-01", stato: "in-attesa", metodo: "Bonifico", importo: 760 },
]

const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" })
const data = new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "short", year: "numeric" })

function StatoBadge({ stato }: { stato: Stato }) {
  if (stato === "pagata") return <Badge variant="success">Pagata</Badge>
  if (stato === "scaduta")
    return (
      <Badge variant="outline" className="border-destructive/30 text-destructive dark:border-destructive/40">
        <span className="size-1.5 rounded-full bg-destructive" aria-hidden="true" />
        Scaduta
      </Badge>
    )
  return (
    <Badge variant="outline" className="text-muted-foreground">
      <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
      In attesa
    </Badge>
  )
}

export default function TableDemo() {
  const totale = fatture.reduce((s, f) => s + f.importo, 0)
  return (
    <div className="w-full max-w-3xl">
      <Table>
        <TableCaption>Fatture emesse a novembre e dicembre 2026.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[120px]">Fattura</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead className="hidden sm:table-cell">Data</TableHead>
            <TableHead>Stato</TableHead>
            <TableHead className="hidden md:table-cell">Metodo</TableHead>
            <TableHead className="text-right">Importo</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {fatture.map((f) => (
            <TableRow key={f.numero}>
              <TableCell className="font-mono text-xs font-medium">{f.numero}</TableCell>
              <TableCell>{f.cliente}</TableCell>
              <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">{data.format(new Date(f.data))}</TableCell>
              <TableCell>
                <StatoBadge stato={f.stato} />
              </TableCell>
              <TableCell className="hidden text-muted-foreground md:table-cell">{f.metodo}</TableCell>
              <TableCell className="text-right font-medium tabular-nums">{euro.format(f.importo)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3} className="sm:hidden">Totale</TableCell>
            <TableCell colSpan={4} className="hidden sm:table-cell md:hidden">Totale</TableCell>
            <TableCell colSpan={5} className="hidden md:table-cell">Totale</TableCell>
            <TableCell className="text-right tabular-nums">{euro.format(totale)}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}
