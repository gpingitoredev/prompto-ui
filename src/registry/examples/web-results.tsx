import { useEffect, useState } from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { WebResults, type WebResult } from "@/components/ui/web-results"

const queries = ["treni alta velocità Milano Napoli", "sciopero ferrovie dicembre 2026", "prezzi Frecciarossa Italo confronto"]

const results: WebResult[] = [
  {
    title: "Milano–Napoli in alta velocità: orari e durata del viaggio",
    url: "https://www.viaggiareintreno.it/milano-napoli",
    snippet: "Il collegamento più rapido impiega 4 ore e 15 minuti, con partenze ogni 30 minuti dalle 6 alle 20 da Milano Centrale.",
    date: "2026-11-28",
  },
  {
    title: "Sciopero nazionale del trasporto ferroviario: le fasce garantite",
    url: "https://notizie.mobilita.it/sciopero-treni-dicembre",
    snippet: "Lo sciopero è previsto dalle 21 di venerdì alle 21 di sabato. Garantiti i treni in partenza dalle 6 alle 9 e dalle 18 alle 21.",
    date: "2026-12-05",
  },
  {
    title: "Frecciarossa o Italo? Il confronto dei prezzi a dicembre",
    url: "https://www.risparmioviaggi.com/confronto-frecciarossa-italo",
    snippet: "Prenotando con tre settimane di anticipo le tariffe base partono da 29,90 €; sotto Natale i prezzi medi salgono del 40%.",
    date: "2026-11-30",
  },
  {
    title: "Carta Freccia: come accumulare punti sui viaggi lunghi",
    url: "https://guide.trenitalia-club.it/carta-freccia",
    snippet: "Ogni euro speso vale un punto; con 1.000 punti si ottiene un biglietto omaggio sulle tratte nazionali.",
    date: "2026-10-14",
  },
  {
    title: "Stazione di Napoli Centrale: servizi, parcheggi e collegamenti",
    url: "https://www.napolistazioni.it/centrale",
    snippet: "Metro linea 1 e 2, Circumvesuviana e bus per l'aeroporto partono direttamente dalla piazza Garibaldi.",
  },
]

export default function WebResultsDemo() {
  const [status, setStatus] = useState<"searching" | "done">("searching")
  const [round, setRound] = useState(0)

  useEffect(() => {
    setStatus("searching")
    const t = window.setTimeout(() => setStatus("done"), 2200)
    return () => window.clearTimeout(t)
  }, [round])

  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm">
          <span className="text-muted-foreground">Tu · </span>
          <span className="font-semibold">Conviene il treno per Napoli a dicembre?</span>
        </p>
        <Button variant="outline" size="sm" onClick={() => setRound((r) => r + 1)} disabled={status === "searching"}>
          <RotateCcw />
          Ripeti
        </Button>
      </div>
      <section className="grid gap-2">
        <span className="text-xs font-medium text-muted-foreground">Elenco · con le query eseguite</span>
        <WebResults status={status} queries={queries} results={results} maxVisible={3} />
      </section>
      <section className="grid gap-2 border-t border-border/70 pt-5">
        <span className="text-xs font-medium text-muted-foreground">Carosello · scorrimento orizzontale</span>
        <WebResults status={status} layout="carousel" results={results} />
      </section>
    </div>
  )
}
