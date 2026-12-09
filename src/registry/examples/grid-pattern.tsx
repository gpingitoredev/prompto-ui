import { GridPattern } from "@/components/ui/grid-pattern"

export default function GridPatternDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-4 md:grid-cols-2">
      <div className="relative isolate flex min-h-72 flex-col justify-end gap-2 overflow-hidden rounded-2xl bg-card p-6 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)] md:col-span-2">
        <GridPattern
          className="-z-10 [&_svg_rect]:fill-brand/10"
          fade="edges"
          squares={[[4, 1], [5, 2], [9, 1], [12, 3], [7, 4], [15, 2], [2, 3]]}
        />
        <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Infrastruttura</p>
        <h3 className="font-display text-2xl font-medium tracking-[-0.03em]">Distribuisci in 12 regioni europee.</h3>
        <p className="max-w-md text-sm text-muted-foreground">Latenza sotto i 40 ms da Milano, Francoforte e Parigi.</p>
      </div>

      <div className="relative isolate flex min-h-40 items-end overflow-hidden rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <GridPattern width={24} height={24} strokeDasharray="3 3" fade="top" className="-z-10" />
        <p className="text-sm font-medium">Linee tratteggiate, cella 24px</p>
      </div>
      <div className="relative isolate flex min-h-40 items-end overflow-hidden rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <GridPattern width={56} height={56} fade="bottom" className="-z-10 stroke-brand/20" />
        <p className="text-sm font-medium">Griglia ampia in violet</p>
      </div>
    </div>
  )
}
