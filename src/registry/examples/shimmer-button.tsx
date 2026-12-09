import { ArrowRight, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ShimmerButton } from "@/components/ui/shimmer-button"

export default function ShimmerButtonDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-10">
      <div className="flex w-full flex-col items-center gap-5 rounded-2xl border bg-card px-6 py-10 text-center shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-2.5 py-1 text-xs text-muted-foreground shadow-xs">
          <span className="size-1.5 rounded-full bg-brand" /> Novità: 11 effetti animati
        </span>
        <h3 className="font-display text-3xl font-medium tracking-[-0.03em] text-balance">
          Interfacce che si muovono con garbo.
        </h3>
        <p className="max-w-sm text-sm text-muted-foreground">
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
        <ShimmerButton variant="brand"><Sparkles /> Genera con AI</ShimmerButton>
        <ShimmerButton size="sm" shimmerDuration={2.2}>Prenota una chiamata</ShimmerButton>
        <ShimmerButton disabled>Non disponibile</ShimmerButton>
      </div>
    </div>
  )
}
