import { useEffect, useState } from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Reasoning, ReasoningContent, ReasoningStep, ReasoningSteps, ReasoningTrigger } from "@/components/ui/reasoning"

const steps = [
  { title: "Analizzo la richiesta", text: "L'utente vuole un itinerario di 3 giorni a Firenze con un budget contenuto." },
  { title: "Confronto le opzioni", text: "Musei principali, quartieri meno turistici, abbonamento Firenze Card." },
  { title: "Ottimizzo il percorso", text: "Raggruppo le tappe per zona per ridurre gli spostamenti a piedi." },
  { title: "Preparo la risposta", text: "Struttura giorno per giorno con costi stimati." },
]

export default function ReasoningDemo() {
  const [run, setRun] = useState(0)
  const [step, setStep] = useState(0)

  useEffect(() => {
    setStep(0)
    const id = window.setInterval(() => setStep((s) => (s >= steps.length ? s : s + 1)), 1400)
    return () => window.clearInterval(id)
  }, [run])

  const thinking = step < steps.length

  return (
    <div className="flex w-full max-w-xl flex-col gap-8">
      <div className="grid gap-3">
        <Reasoning isThinking={thinking}>
          <ReasoningTrigger />
          <ReasoningContent>
            <ReasoningSteps>
              {steps.slice(0, Math.min(step + 1, steps.length)).map((s, i) => (
                <ReasoningStep key={s.title} status={i < step ? "done" : "active"} title={s.title}>
                  {s.text}
                </ReasoningStep>
              ))}
            </ReasoningSteps>
          </ReasoningContent>
        </Reasoning>
        <Button variant="outline" size="sm" className="self-start" onClick={() => setRun((r) => r + 1)} disabled={thinking}>
          <RotateCcw /> Ripeti
        </Button>
      </div>

      <Reasoning duration={8} defaultOpen>
        <ReasoningTrigger />
        <ReasoningContent>
          Ho verificato che la data richiesta cade di domenica, quando molti musei statali sono gratuiti la prima del mese. Ho quindi suggerito di
          anticipare la visita agli Uffizi per evitare le code.
        </ReasoningContent>
      </Reasoning>
    </div>
  )
}
