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

const dateFmt = new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long" })

export default function ContributionHeatmapDemo() {
  const data = useMemo(generate, [])
  const [picked, setPicked] = useState<ContributionDay | null>(null)

  const stats = useMemo(() => {
    const chrono = [...data].reverse()
    let best = 0
    let run = 0
    for (const d of chrono) {
      run = d.count > 0 ? run + 1 : 0
      best = Math.max(best, run)
    }
    let current = 0
    for (const d of data) {
      if (d.count > 0) current++
      else break
    }
    return { active: data.filter((d) => d.count > 0).length, best, current }
  }, [data])

  const pickedDate = picked ? new Date(`${picked.date}T00:00:00`) : null

  return (
    <div className="w-full min-w-0 max-w-[880px] rounded-2xl bg-card p-5 sm:p-6 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
      <ContributionHeatmap data={data} onDayClick={setPicked} />
      <div className="mt-5 grid gap-4 border-t border-border/70 pt-5 sm:grid-cols-[repeat(3,auto)_1fr] sm:items-center sm:gap-8">
        {[
          ["Giorni attivi", stats.active],
          ["Serie attuale", `${stats.current} gg`],
          ["Serie più lunga", `${stats.best} gg`],
        ].map(([label, value]) => (
          <div key={label} className="grid gap-0.5">
            <span className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{label}</span>
            <span className="font-display text-lg font-semibold tracking-[-0.02em] tabular-nums">{value}</span>
          </div>
        ))}
        <p className="text-xs text-muted-foreground sm:text-right" aria-live="polite">
          {picked && pickedDate ? (
            <>
              <span className="font-semibold text-foreground first-letter:uppercase">{dateFmt.format(pickedDate)}</span>
              <span className="mx-1.5 text-border">·</span>
              <span className="tabular-nums">{picked.count === 1 ? "1 contributo" : `${picked.count} contributi`}</span>
            </>
          ) : (
            "Clicca un giorno o usa le frecce per esplorare."
          )}
        </p>
      </div>
    </div>
  )
}
