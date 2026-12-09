import { useState } from "react"
import { Code2, FileText, Lightbulb, Mail, Map, PenLine, Plane } from "lucide-react"
import { Suggestion, Suggestions } from "@/components/ui/suggestions"

const items = [
  { icon: <PenLine />, text: "Riscrivi questo testo in tono formale" },
  { icon: <Plane />, text: "Pianifica un weekend a Matera" },
  { icon: <Code2 />, text: "Spiegami gli hook di React" },
  { icon: <Mail />, text: "Scrivi un'email per chiedere un preventivo" },
  { icon: <Lightbulb />, text: "Idee per il nome di una startup" },
  { icon: <FileText />, text: "Riassumi un articolo scientifico" },
  { icon: <Map />, text: "Crea una tabella di marcia per imparare il design" },
]

export default function SuggestionsDemo() {
  const [scelto, setScelto] = useState<string | null>(null)
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Suggestions>
        {items.map((s) => (
          <Suggestion key={s.text} suggestion={s.text} icon={s.icon} onSelect={setScelto} />
        ))}
      </Suggestions>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {scelto ? <>Hai scelto: <span className="font-medium text-foreground">{scelto}</span></> : "Scorri e scegli un suggerimento (anche con le frecce ← →)."}
      </p>
    </div>
  )
}
