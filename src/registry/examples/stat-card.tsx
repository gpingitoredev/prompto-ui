import { useState } from "react"
import { Clock, Euro, MoreHorizontal, RefreshCw, UserPlus, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StatCard } from "@/components/ui/stat-card"

export default function StatCardDemo() {
  const [loading, setLoading] = useState(false)

  const refresh = () => {
    setLoading(true)
    window.setTimeout(() => setLoading(false), 1400)
  }

  return (
    <div className="@container grid w-full max-w-5xl gap-4">
      <div className="flex items-center justify-between gap-4">
        <div className="grid gap-0.5">
          <h3 className="font-display text-[17px] leading-tight font-semibold tracking-[-0.02em]">Panoramica di dicembre</h3>
          <p className="text-[13px] text-muted-foreground" aria-live="polite">
            {loading ? "Aggiornamento in corso…" : "Aggiornato alle 09:41"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={refresh} disabled={loading}>
          <RefreshCw className={loading ? "motion-safe:animate-spin" : undefined} /> Aggiorna
        </Button>
      </div>
      <div className="grid gap-4 @lg:grid-cols-2 @4xl:grid-cols-4">
        <StatCard
          variant="brand"
          loading={loading}
          icon={<Euro />}
          label="Ricavi"
          value="€ 48.290"
          delta={12.4}
          data={[22, 28, 25, 31, 29, 36, 34, 41, 39, 46, 44, 52]}
          action={
            <button
              type="button"
              aria-label="Altre opzioni"
              className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 motion-safe:active:scale-[0.97] hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25"
            >
              <MoreHorizontal className="size-4" />
            </button>
          }
        />
        <StatCard loading={loading} icon={<Users />} label="Utenti attivi" value="2.847" delta={4.1} data={[40, 42, 41, 45, 44, 47, 49, 48, 52, 51, 54, 56]} />
        <StatCard
          loading={loading}
          icon={<UserPlus />}
          label="Nuove iscrizioni"
          value="312"
          delta={-8.3}
          data={[58, 54, 56, 50, 52, 47, 49, 44, 46, 41, 43, 39]}
        />
        <StatCard
          variant="muted"
          loading={loading}
          icon={<Clock />}
          label="Tempo di risposta"
          value="1,8 h"
          delta={-22}
          invertDelta
          comparison="rispetto alla settimana scorsa"
          data={[34, 31, 33, 28, 26, 27, 22, 21, 19, 18, 16, 15]}
        />
      </div>
    </div>
  )
}
