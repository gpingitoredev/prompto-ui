import { Globe2, Zap } from "lucide-react"
import { GridPattern } from "@/components/ui/grid-pattern"

const card =
  "relative isolate overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

function Caption({ title, meta }: { title: string; meta: string }) {
  return (
    <div className="flex w-full items-center justify-between gap-3">
      <p className="text-sm font-semibold">{title}</p>
      <span className="rounded-full bg-background/80 px-2 py-0.5 font-mono text-[10px] text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] backdrop-blur">{meta}</span>
    </div>
  )
}

export default function GridPatternDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-4 md:grid-cols-2">
      <div className={`${card} flex min-h-72 flex-col justify-end gap-2 p-6 md:col-span-2`}>
        <GridPattern
          animated
          className="-z-10 [&_svg_rect]:fill-brand/12"
          fade="edges"
          squares={[[4, 1], [5, 2], [9, 1], [12, 3], [7, 4], [15, 2], [2, 3]]}
        />
        <span className="mb-1 grid size-10 place-items-center rounded-xl bg-card text-brand shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.8),0_1px_2px_rgb(0_0_0/0.06),0_6px_14px_-8px_rgb(0_0_0/0.18)] dark:bg-input/30 dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.06)]">
          <Globe2 className="size-5" aria-hidden="true" />
        </span>
        <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">Infrastruttura</p>
        <h3 className="font-display text-2xl font-semibold tracking-[-0.03em]">Distribuisci in 12 regioni europee.</h3>
        <p className="max-w-md text-sm text-muted-foreground">
          Latenza sotto i <span className="font-semibold text-foreground tabular-nums">40 ms</span> da Milano, Francoforte e Parigi.
        </p>
      </div>

      <div className={`${card} flex min-h-40 items-end p-5`}>
        <GridPattern width={24} height={24} strokeDasharray="3 3" fade="top" className="-z-10" />
        <Caption title="Linee tratteggiate" meta="24px" />
      </div>
      <div className={`${card} flex min-h-40 items-end p-5`}>
        <GridPattern width={56} height={56} fade="bottom" className="-z-10 stroke-brand/20 [&_svg_rect]:fill-brand/10" squares={[[1, 0], [4, 1]]} animated />
        <div className="flex w-full items-center gap-2">
          <Zap className="size-4 text-brand" aria-hidden="true" />
          <Caption title="Griglia ampia in violet" meta="56px" />
        </div>
      </div>
    </div>
  )
}
