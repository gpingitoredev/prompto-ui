import { SourceCitation, Sources, type Source } from "@/components/ui/sources"

const fonti: Source[] = [
  { title: "Il Rinascimento a Firenze: arte, mecenati e botteghe", url: "https://www.treccani.it/enciclopedia/rinascimento", description: "Panoramica storica sul ruolo dei Medici e delle botteghe artigiane nella Firenze del Quattrocento." },
  { title: "Galleria degli Uffizi — Collezioni", url: "https://www.uffizi.it/collezioni", description: "Le opere di Botticelli, Leonardo e Michelangelo conservate nel museo." },
  { title: "Brunelleschi e la cupola di Santa Maria del Fiore", url: "https://duomo.firenze.it/it/cupola", description: "Come fu costruita la più grande cupola in muratura mai realizzata." },
  { title: "Cosimo il Vecchio, banchiere e mecenate", url: "https://it.wikipedia.org/wiki/Cosimo_de%27_Medici", description: "Biografia del fondatore della dinastia politica dei Medici." },
]

export default function SourcesDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <p className="text-[15px] leading-7">
        Firenze divenne il centro del Rinascimento grazie al mecenatismo dei Medici
        <SourceCitation index={1} source={fonti[0]} /> <SourceCitation index={4} source={fonti[3]} />, che finanziarono artisti come Botticelli e
        Michelangelo <SourceCitation index={2} source={fonti[1]} />. Simbolo dell'epoca è la cupola del Brunelleschi, completata nel 1436
        <SourceCitation index={3} source={fonti[2]} />.
      </p>
      <Sources sources={fonti} />
    </div>
  )
}
