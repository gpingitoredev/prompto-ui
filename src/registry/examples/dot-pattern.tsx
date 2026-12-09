import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DotPattern } from "@/components/ui/dot-pattern"

export default function DotPatternDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-4 md:grid-cols-[1.4fr_1fr]">
      <div className="relative isolate flex min-h-72 flex-col items-center justify-center gap-4 overflow-hidden rounded-xl border bg-card px-6 py-12 text-center shadow-sm">
        <DotPattern
          className="-z-10"
          glow={[[6, 3], [14, 5], [22, 2], [9, 11], [27, 9], [18, 13]]}
        />
        <span className="rounded-full border bg-background/80 px-2.5 py-1 text-xs text-muted-foreground shadow-xs backdrop-blur">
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
        <div className="relative isolate flex min-h-32 items-end overflow-hidden rounded-xl border bg-card p-5 shadow-sm">
          <DotPattern fade="top" width={12} height={12} className="-z-10 fill-foreground/25" />
          <p className="text-sm font-medium">Sfumatura dall'alto</p>
        </div>
        <div className="relative isolate flex min-h-32 items-end overflow-hidden rounded-xl border bg-card p-5 shadow-sm">
          <DotPattern fade="edges" width={22} height={22} radius={1.5} className="-z-10 fill-brand/35" />
          <p className="text-sm font-medium">Punti violet, passo 22px</p>
        </div>
      </div>
    </div>
  )
}
