import { Sparkles } from "lucide-react"
import { SourceCitation, Sources, type Source } from "@/components/ui/sources"

const fonti: Source[] = [
  { title: "Il Rinascimento a Firenze: arte, mecenati e botteghe", url: "https://www.treccani.it/enciclopedia/rinascimento", description: "Panoramica storica sul ruolo dei Medici e delle botteghe artigiane nella Firenze del Quattrocento." },
  { title: "Galleria degli Uffizi — Collezioni", url: "https://www.uffizi.it/collezioni", description: "Le opere di Botticelli, Leonardo e Michelangelo conservate nel museo." },
  { title: "Brunelleschi e la cupola di Santa Maria del Fiore", url: "https://duomo.firenze.it/it/cupola", description: "Come fu costruita la più grande cupola in muratura mai realizzata." },
  { title: "Cosimo il Vecchio, banchiere e mecenate", url: "https://it.wikipedia.org/wiki/Cosimo_de%27_Medici", description: "Biografia del fondatore della dinastia politica dei Medici." },
]

export default function SourcesDemo() {
  return (
    <div className="w-full max-w-2xl rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] sm:p-6 dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
      <div className="mb-3 flex items-center gap-2.5">
        <span aria-hidden className="flex size-7 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_16px_-8px_var(--brand)]">
          <Sparkles className="size-3.5" />
        </span>
        <span className="font-display text-sm font-semibold tracking-[-0.02em]">Perché Firenze fu la culla del Rinascimento?</span>
      </div>
      <p className="text-[15px] leading-7 text-foreground/90">
        Firenze divenne il centro del Rinascimento grazie al mecenatismo dei Medici
        <SourceCitation index={1} source={fonti[0]} /> <SourceCitation index={4} source={fonti[3]} />, che finanziarono artisti come Botticelli e
        Michelangelo <SourceCitation index={2} source={fonti[1]} />. Simbolo dell'epoca è la cupola del Brunelleschi, completata nel 1436
        <SourceCitation index={3} source={fonti[2]} />.
      </p>
      <div className="mt-5 border-t border-border/70 pt-4">
        <Sources sources={fonti} />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Passa il mouse o usa Tab sulle citazioni numerate per l'anteprima della fonte.</p>
    </div>
  )
}
