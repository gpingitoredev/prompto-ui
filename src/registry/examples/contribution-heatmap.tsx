import { useMemo, useState } from "react"
import { ContributionHeatmap } from "@/components/ui/contribution-heatmap"
import type { ContributionDay } from "@/components/ui/contribution-heatmap"

// Generatore pseudo-casuale deterministico per dati di esempio stabili
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function generate(): ContributionDay[] {
  const rand = mulberry32(42)
  const today = new Date()
  const out: ContributionDay[] = []
  for (let i = 0; i < 371; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i)
    const weekend = d.getDay() === 0 || d.getDay() === 6
    const burst = Math.sin(i / 23) > 0.4 ? 2 : 1
    const r = rand()
    const count = r < (weekend ? 0.7 : 0.25) ? 0 : Math.round(rand() * (weekend ? 3 : 9) * burst)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
    out.push({ date: key, count })
  }
  return out
}

export default function ContributionHeatmapDemo() {
  const data = useMemo(generate, [])
  const [picked, setPicked] = useState<ContributionDay | null>(null)
  return (
    <div className="w-full max-w-[880px] rounded-2xl bg-card p-6 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
      <ContributionHeatmap data={data} onDayClick={setPicked} />
      <p className="mt-4 border-t pt-4 text-xs text-muted-foreground" aria-live="polite">
        {picked ? (
          <>
            Hai selezionato il <span className="font-mono text-foreground">{picked.date}</span>: {picked.count} contributi.
          </>
        ) : (
          "Passa sopra un giorno o usa le frecce per vedere i dettagli."
        )}
      </p>
    </div>
  )
}
