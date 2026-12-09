import { useEffect, useState } from "react"
import { PhoneOff, Play } from "lucide-react"
import { BarVisualizer, barVisualizerLabelsIt, type BarVisualizerState } from "@/components/ui/bar-visualizer"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Button } from "@/components/ui/button"

const card =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

const stati: BarVisualizerState[] = ["connecting", "initializing", "listening", "thinking", "speaking"]
const nomi: Record<BarVisualizerState, string> = {
  connecting: "Connessione",
  initializing: "Avvio",
  listening: "Ascolto",
  thinking: "Pensa",
  speaking: "Parla",
}
// Sequenza di una conversazione tipica (stato, durata in ms)
const copione: [BarVisualizerState, number][] = [
  ["connecting", 2200],
  ["initializing", 1400],
  ["listening", 3200],
  ["thinking", 2000],
  ["speaking", 4200],
  ["listening", 2600],
]

export default function BarVisualizerDemo() {
  const [stato, setStato] = useState<BarVisualizerState>("speaking")
  const [auto, setAuto] = useState(false)

  useEffect(() => {
    if (!auto) return
    let i = 0
    let id = 0
    const next = () => {
      const [s, ms] = copione[i % copione.length]
      setStato(s)
      i++
      id = window.setTimeout(next, ms)
    }
    next()
    return () => window.clearTimeout(id)
  }, [auto])

  return (
    <div className="grid w-full max-w-2xl gap-5">
      <div className={`${card} flex flex-col items-center gap-6 px-5 pt-8 pb-5`}>
        <div className="flex flex-col items-center gap-1">
          <span className="font-display text-[15px] font-semibold tracking-[-0.02em]">Assistente Prompto</span>
          <span className="text-xs text-muted-foreground" aria-hidden>
            {barVisualizerLabelsIt.states[stato]}
          </span>
        </div>
        <BarVisualizer state={stato} barCount={9} size="lg" />
        <div className="flex w-full flex-wrap items-center justify-center gap-2 border-t border-border/70 pt-4">
          <ToggleGroup
            type="single"
            variant="segmented"
            size="sm"
            value={stato}
            onValueChange={(v) => {
              if (!v) return
              setAuto(false)
              setStato(v as BarVisualizerState)
            }}
            aria-label="Stato dell'agente"
          >
            {stati.map((s) => (
              <ToggleGroupItem key={s} value={s}>
                {nomi[s]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Button variant={auto ? "secondary" : "outline"} size="sm" onClick={() => setAuto((a) => !a)} aria-pressed={auto}>
            <Play /> {auto ? "Ferma conversazione" : "Simula conversazione"}
          </Button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        {(["listening", "thinking", "speaking"] as const).map((s, i) => (
          <div key={s} className={`${card} flex flex-col items-center gap-3 p-5`}>
            <BarVisualizer state={s} barCount={[5, 7, 15][i]} size="md" />
            <span className="text-xs text-muted-foreground">
              {[5, 7, 15][i]} barre · {nomi[s].toLowerCase()}
            </span>
          </div>
        ))}
      </div>

      <div className={`${card} flex items-center gap-3 p-2 pl-4`}>
        <BarVisualizer state={stato} barCount={5} size="sm" />
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{barVisualizerLabelsIt.states[stato]}</span>
        <Button variant="destructive" size="icon-sm" aria-label="Termina chiamata">
          <PhoneOff />
        </Button>
      </div>
    </div>
  )
}
