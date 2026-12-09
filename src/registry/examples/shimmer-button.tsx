import { ArrowRight, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ShimmerButton } from "@/components/ui/shimmer-button"

export default function ShimmerButtonDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-10">
      <div className="flex w-full flex-col items-center gap-5 rounded-2xl bg-card px-6 py-10 text-center shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)] dark:bg-input/30">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_oklch,var(--brand)_18%,transparent)] motion-safe:animate-pulse" />
          <span className="font-semibold text-foreground">Novità</span> 11 effetti animati
        </span>
        <h3 className="max-w-md font-display text-3xl font-semibold tracking-[-0.03em] text-balance">
          Interfacce che si muovono con garbo.
        </h3>
        <p className="max-w-sm text-sm text-balance text-muted-foreground">
          Effetti curati, senza librerie di animazione. Copia il file e sei pronto.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <ShimmerButton size="lg">
            Inizia gratis <ArrowRight />
          </ShimmerButton>
          <Button variant="ghost" size="lg">Guarda la demo</Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <span className="w-full text-center text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Varianti e dimensioni</span>
        <ShimmerButton variant="brand"><Sparkles /> Genera con AI</ShimmerButton>
        <ShimmerButton size="sm" shimmerDuration={2.2}>Prenota una chiamata</ShimmerButton>
        <ShimmerButton disabled>Non disponibile</ShimmerButton>
      </div>
    </div>
  )
}
