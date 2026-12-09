import { useState } from "react"
import { CalendarDays, FileSpreadsheet, Mail, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ApprovalCard } from "@/components/ui/approval-card"

export default function ApprovalCardDemo() {
  const [round, setRound] = useState(0)
  const [log, setLog] = useState<string[]>([])
  const note = (s: string) => setLog((l) => [s, ...l].slice(0, 3))

  return (
    <div key={round} className="grid w-full max-w-5xl grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-4">
        <ApprovalCard
          risk="medium"
          icon={<Mail />}
          title="Invia email a 3 destinatari"
          description="Oggetto: “Preventivo aggiornato — progetto Aurora”"
          tool="gmail.send"
          params={[
            { label: "A", value: "giulia@studio.it, marco@studio.it, amministrazione@cliente.it" },
            { label: "Allegati", value: "preventivo-v3.pdf (240 KB)" },
            { label: "Corpo", value: "Buongiorno, in allegato il preventivo aggiornato con le modifiche concordate…" },
          ]}
          onDecision={(d) => note(`Email: ${d}`)}
        />
        <ApprovalCard
          risk="low"
          icon={<CalendarDays />}
          title="Leggi gli eventi del calendario di questa settimana"
          tool="calendar.read"
          defaultStatus="allow-always"
        />
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <ApprovalCard
          risk="high"
          title="Esegui un comando nel terminale"
          description="Elimina la cartella di build e reinstalla le dipendenze."
          tool="shell.exec"
          command="rm -rf dist node_modules && npm install"
          params={[{ label: "Cartella", value: "~/progetti/aurora", mono: true }]}
          defaultExpanded
          onDecision={(d) => note(`Comando: ${d}`)}
        />
        <ApprovalCard
          risk="medium"
          icon={<FileSpreadsheet />}
          title="Aggiorna 42 righe nel foglio “Ordini 2026”"
          tool="sheets.update"
          defaultStatus="deny"
        />
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="min-w-0 truncate text-xs text-muted-foreground" aria-live="polite">
            {log[0] ?? "Clicca su una scheda e premi Y, A o N."}
          </p>
          <Button variant="ghost" size="sm" onClick={() => setRound((r) => r + 1)}>
            <RotateCcw />
            Ripristina
          </Button>
        </div>
      </div>
    </div>
  )
}
