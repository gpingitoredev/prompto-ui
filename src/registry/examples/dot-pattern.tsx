import { ArrowRight, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DotPattern } from "@/components/ui/dot-pattern"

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

export default function DotPatternDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-4 md:grid-cols-[1.4fr_1fr]">
      <div className={`${card} flex min-h-80 flex-col items-center justify-center gap-5 px-6 py-12 text-center`}>
        <DotPattern className="-z-10" glow={[[6, 3], [14, 5], [22, 2], [9, 11], [27, 9], [18, 13]]} />
        <div aria-hidden="true" className="absolute top-0 left-1/2 -z-10 h-40 w-72 -translate-x-1/2 rounded-full bg-brand/10 blur-3xl" />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1 text-xs font-semibold text-foreground/80 shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] backdrop-blur dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)]">
          <Sparkles className="size-3.5 text-brand" aria-hidden="true" />
          Versione 2.0 disponibile
        </span>
        <h3 className="max-w-sm font-display text-3xl font-semibold tracking-[-0.03em] text-balance">Il tuo prossimo progetto parte da qui.</h3>
        <p className="max-w-xs text-sm text-muted-foreground">Oltre 80 componenti pronti da copiare, già nello stile Prompto.</p>
        <Button variant="brand">
          Esplora i componenti <ArrowRight />
        </Button>
      </div>

      <div className="grid gap-4">
        <div className={`${card} flex min-h-36 items-end p-5`}>
          <DotPattern fade="top" width={12} height={12} className="-z-10 fill-foreground/25" />
          <Caption title="Sfumatura dall'alto" meta="12px" />
        </div>
        <div className={`${card} flex min-h-36 items-end p-5`}>
          <DotPattern fade="edges" width={22} height={22} radius={1.5} className="-z-10 fill-brand/35" glow={[[3, 1], [8, 2]]} />
          <Caption title="Punti violet con luci" meta="22px" />
        </div>
      </div>
    </div>
  )
}
