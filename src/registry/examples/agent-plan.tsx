import { useEffect, useState } from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AgentPlan, type PlanStep, type PlanStepStatus } from "@/components/ui/agent-plan"

type Script = { id: string; title: string; ms: number; outcome?: PlanStepStatus; error?: string; description?: string; substeps?: Script[] }

const script: Script[] = [
  { id: "leggi", title: "Leggo il repository", ms: 900, description: "142 file analizzati in src/" },
  {
    id: "test",
    title: "Eseguo i test esistenti",
    ms: 600,
    substeps: [
      { id: "unit", title: "Test unitari", ms: 1100 },
      { id: "e2e", title: "Test end-to-end", ms: 900, outcome: "skipped" },
    ],
  },
  { id: "fix", title: "Correggo il calcolo dell'IVA in checkout.ts", ms: 1600 },
  { id: "lint", title: "Controllo i tipi con tsc", ms: 1000, outcome: "error", error: "2 errori in src/cart/totals.ts: Type 'string' is not assignable to type 'number'." },
  { id: "rilint", title: "Correggo gli errori e ricontrollo", ms: 1300 },
  { id: "pr", title: "Apro la pull request", ms: 800 },
]

type Run = Record<string, { status: PlanStepStatus; startedAt?: number; duration?: number }>

// Ordine di esecuzione piatto: padre, poi i suoi sotto-passi
const order = script.flatMap((s) => [s, ...(s.substeps ?? [])])

export default function AgentPlanDemo() {
  const [run, setRun] = useState<Run>({})
  const [round, setRound] = useState(0)

  useEffect(() => {
    setRun({})
    const timers: number[] = []
    let t = 400
    for (const s of order) {
      const start = t
      timers.push(window.setTimeout(() => setRun((r) => ({ ...r, [s.id]: { status: "running", startedAt: Date.now() } })), start))
      t += s.outcome === "skipped" ? 300 : s.ms
      const end = t
      timers.push(
        window.setTimeout(() => setRun((r) => ({ ...r, [s.id]: { status: s.outcome ?? "done", duration: end - start } })), end)
      )
      // I passi padre si concludono dopo l'ultimo sotto-passo
      if (s.substeps) {
        const total = s.substeps.reduce((a, c) => a + (c.outcome === "skipped" ? 300 : c.ms), 0)
        timers.pop()
        timers.push(window.setTimeout(() => setRun((r) => ({ ...r, [s.id]: { status: "done", duration: s.ms + total } })), end + total))
      }
    }
    return () => timers.forEach(window.clearTimeout)
  }, [round])

  const toStep = (s: Script): PlanStep => ({
    id: s.id,
    title: s.title,
    description: s.description,
    error: s.error,
    status: run[s.id]?.status ?? "pending",
    startedAt: run[s.id]?.startedAt,
    duration: run[s.id]?.duration,
    substeps: s.substeps?.map(toStep),
  })

  return (
    <div className="grid w-full max-w-4xl grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-3">
        <AgentPlan title="Correzione del bug sul carrello" steps={script.map(toStep)} />
        <Button variant="outline" size="sm" className="w-fit" onClick={() => setRound((r) => r + 1)}>
          <RotateCcw />
          Riavvia il piano
        </Button>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <AgentPlan title="Traduzione delle schede prodotto" defaultOpen={false} steps={completed} />
        <AgentPlan title="Migrazione del database" steps={failed} />
      </div>
    </div>
  )
}

const completed: PlanStep[] = [
  { id: "c1", title: "Esporto 48 schede dal CMS", status: "done", duration: 2300 },
  { id: "c2", title: "Traduco in inglese e tedesco", status: "done", duration: 14800 },
  { id: "c3", title: "Verifico la terminologia del glossario", status: "done", duration: 3100 },
]

const failed: PlanStep[] = [
  { id: "f1", title: "Backup della tabella ordini", status: "done", duration: 4200, description: "1,2 GB salvati su storage" },
  {
    id: "f2",
    title: "Applico la migrazione 0042",
    status: "error",
    duration: 860,
    error: "Vincolo violato: la colonna customer_id contiene 3 valori nulli.",
  },
  { id: "f3", title: "Ricostruisco gli indici", status: "pending" },
]
