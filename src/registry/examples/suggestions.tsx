import { useState } from "react"
import { BarChart3, Code2, FileText, Lightbulb, Mail, Map, PenLine, Plane } from "lucide-react"
import { Suggestion, Suggestions } from "@/components/ui/suggestions"

const pillole = [
  { icon: <PenLine />, text: "Riscrivi questo testo in tono formale" },
  { icon: <Plane />, text: "Pianifica un weekend a Matera" },
  { icon: <Code2 />, text: "Spiegami gli hook di React" },
  { icon: <Mail />, text: "Scrivi un'email per chiedere un preventivo" },
  { icon: <Lightbulb />, text: "Idee per il nome di una startup" },
  { icon: <FileText />, text: "Riassumi un articolo scientifico" },
  { icon: <Map />, text: "Crea una tabella di marcia per imparare il design" },
]

const card = [
  { icon: <BarChart3 />, title: "Analizza le vendite", text: "Trova i trend del trimestre nel file Excel", prompt: "Analizza le vendite del trimestre e trova i trend principali" },
  { icon: <Mail />, title: "Rispondi a un cliente", text: "Bozza cortese per un ritardo di consegna", prompt: "Scrivi una risposta cortese a un cliente per un ritardo di consegna" },
  { icon: <Plane />, title: "Organizza un viaggio", text: "Tre giorni in Puglia con budget contenuto", prompt: "Organizza tre giorni in Puglia con un budget contenuto" },
  { icon: <Code2 />, title: "Correggi il codice", text: "Trova il bug in una funzione TypeScript", prompt: "Trova il bug in questa funzione TypeScript" },
]

export default function SuggestionsDemo() {
  const [scelto, setScelto] = useState<string | null>(null)
  return (
    <div className="flex w-full min-w-0 max-w-2xl flex-col gap-6">
      <section className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
        <h3 className="font-display text-lg font-semibold tracking-[-0.02em]">Da dove iniziamo oggi?</h3>
        <Suggestions aria-label="Idee per iniziare">
          {card.map((s) => (
            <Suggestion key={s.title} suggestion={s.prompt} icon={s.icon} description={s.text} onSelect={setScelto}>
              {s.title}
            </Suggestion>
          ))}
        </Suggestions>
      </section>

      <section className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
        <span className="text-xs font-medium text-muted-foreground">Pillole · sopra il campo di testo</span>
        <Suggestions>
          {pillole.map((s) => (
            <Suggestion key={s.text} suggestion={s.text} icon={s.icon} onSelect={setScelto} />
          ))}
        </Suggestions>
      </section>

      <p className="rounded-[10px] bg-muted/50 px-3 py-2 text-sm text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20" aria-live="polite">
        {scelto ? (
          <>
            Prompt scelto: <span className="font-medium text-foreground">{scelto}</span>
          </>
        ) : (
          "Scorri e scegli un suggerimento, anche con le frecce sinistra e destra della tastiera."
        )}
      </p>
    </div>
  )
}
