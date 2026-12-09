import { Skeleton } from "@/components/ui/skeleton"

const card =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

export default function SkeletonDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-[1.2fr_1fr]" role="status" aria-label="Caricamento contenuti">
      {/* Articolo */}
      <div className={`${card} flex flex-col gap-4 p-4`}>
        <Skeleton className="aspect-video w-full rounded-xl" />
        <div className="flex flex-col gap-2 px-1">
          <Skeleton className="h-3 w-16 rounded-full" />
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-5/6" />
        </div>
        <div className="flex items-center justify-between px-1 pt-1">
          <div className="flex items-center gap-2.5">
            <Skeleton className="size-8 rounded-full" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-2.5 w-16" />
            </div>
          </div>
          <Skeleton className="h-8 w-20 rounded-[10px]" />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {/* Statistica */}
        <div className={`${card} flex flex-col gap-3 p-5`}>
          <Skeleton className="h-3 w-24 rounded-full" />
          <Skeleton className="h-8 w-32" />
          <div className="flex h-12 items-end gap-1.5">
            {[40, 65, 50, 80, 60, 90, 72].map((h, i) => (
              <Skeleton key={i} className="flex-1 rounded-[4px]" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>

        {/* Lista */}
        <div className={`${card} flex flex-col divide-y divide-border`}>
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="size-9 rounded-[10px]" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-3 w-3/5" />
                <Skeleton className="h-2.5 w-2/5" />
              </div>
              <Skeleton className="h-5 w-12 rounded-full" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Caricamento in corso…</span>
    </div>
  )
}
