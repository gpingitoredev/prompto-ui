import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DotPattern } from "@/components/ui/dot-pattern"

export default function DotPatternDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-4 md:grid-cols-[1.4fr_1fr]">
      <div className="relative isolate flex min-h-72 flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl bg-card px-6 py-12 text-center shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <DotPattern
          className="-z-10"
          glow={[[6, 3], [14, 5], [22, 2], [9, 11], [27, 9], [18, 13]]}
        />
        <span className="rounded-full bg-background/80 px-2.5 py-1 text-xs text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)] backdrop-blur">
          Versione 2.0
        </span>
        <h3 className="font-display text-3xl font-medium tracking-[-0.03em] text-balance">
          Il tuo prossimo progetto parte da qui.
        </h3>
        <Button>
          Esplora i componenti <ArrowRight />
        </Button>
      </div>

      <div className="grid gap-4">
        <div className="relative isolate flex min-h-32 items-end overflow-hidden rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
          <DotPattern fade="top" width={12} height={12} className="-z-10 fill-foreground/25" />
          <p className="text-sm font-medium">Sfumatura dall'alto</p>
        </div>
        <div className="relative isolate flex min-h-32 items-end overflow-hidden rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
          <DotPattern fade="edges" width={22} height={22} radius={1.5} className="-z-10 fill-brand/35" />
          <p className="text-sm font-medium">Punti violet, passo 22px</p>
        </div>
      </div>
    </div>
  )
}
