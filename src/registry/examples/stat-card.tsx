import { Clock, Euro, MoreHorizontal, UserPlus, Users } from "lucide-react"
import { StatCard } from "@/components/ui/stat-card"

export default function StatCardDemo() {
  return (
    <div className="grid w-full max-w-5xl gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        variant="brand"
        icon={<Euro />}
        label="Ricavi"
        value="€48.290"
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
      <StatCard icon={<Users />} label="Utenti attivi" value="2.847" delta={4.1} data={[40, 42, 41, 45, 44, 47, 49, 48, 52, 51, 54, 56]} />
      <StatCard
        icon={<UserPlus />}
        label="Nuove iscrizioni"
        value="312"
        delta={-8.3}
        data={[58, 54, 56, 50, 52, 47, 49, 44, 46, 41, 43, 39]}
      />
      <StatCard
        variant="muted"
        icon={<Clock />}
        label="Tempo di risposta"
        value="1,8 h"
        delta={-22}
        invertDelta
        comparison="rispetto alla settimana scorsa"
        data={[34, 31, 33, 28, 26, 27, 22, 21, 19, 18, 16, 15]}
      />
    </div>
  )
}
