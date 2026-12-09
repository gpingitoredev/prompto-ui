import { useState } from "react"
import { Calculator, FileDown, RotateCcw, Table2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FollowUps } from "@/components/ui/follow-ups"

const questions = [
  "Quali sono le differenze tra regime forfettario e ordinario?",
  "Come si calcola l'acconto IRPEF di novembre?",
  "Mostrami un esempio con un fatturato di 45.000 €",
  "Quali spese posso dedurre come libero professionista?",
]

export default function FollowUpsDemo() {
  const [round, setRound] = useState(0)
  const [asked, setAsked] = useState<string | null>(null)

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <div className="text-sm leading-relaxed text-foreground/90">
        Con il regime forfettario paghi un'imposta sostitutiva del 15% (5% per i primi cinque anni) su un reddito calcolato applicando il coefficiente di
        redditività al fatturato, senza dedurre le spese effettive.
      </div>
      <FollowUps key={round} items={questions} onSelect={(q) => setAsked(q.label)} />
      <FollowUps
        key={`chips-${round}`}
        variant="chips"
        labels={{ title: "Prova anche" }}
        items={[
          { id: "pdf", label: "Esporta in PDF", icon: <FileDown /> },
          { id: "tab", label: "Crea una tabella di confronto", icon: <Table2 /> },
          { id: "sim", label: "Simula 3 scenari", icon: <Calculator /> },
        ]}
        onSelect={(q) => setAsked(q.label)}
      />
      <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3">
        <p className="min-w-0 text-xs text-pretty text-muted-foreground sm:truncate" aria-live="polite">
          {asked ? `Domanda inviata: “${asked}”` : "Scegli una domanda per continuare la conversazione."}
        </p>
        <Button variant="ghost" size="sm" className="shrink-0" onClick={() => setRound((r) => r + 1)}>
          <RotateCcw />
          Rivedi animazione
        </Button>
      </div>
    </div>
  )
}
