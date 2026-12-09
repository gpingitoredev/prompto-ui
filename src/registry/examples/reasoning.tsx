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

const card =
  "rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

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
    <div className="grid w-full max-w-xl gap-5">
      <div className={card}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">
            <span className="text-muted-foreground">Tu · </span>Organizzami 3 giorni a Firenze spendendo poco
          </p>
          <Button variant="outline" size="sm" onClick={() => setRun((r) => r + 1)} disabled={thinking}>
            <RotateCcw /> Ripeti
          </Button>
        </div>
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
        <p className={`mt-3 text-sm leading-relaxed transition-opacity duration-500 ${thinking ? "opacity-0" : "opacity-100"}`} aria-hidden={thinking}>
          Ecco un itinerario a piedi in tre giorni: Duomo e San Lorenzo il primo, Oltrarno e Boboli il secondo, Uffizi con ingresso prenotato il terzo.
        </p>
      </div>

      <div className={card}>
        <Reasoning duration={8} defaultOpen>
          <ReasoningTrigger />
          <ReasoningContent>
            Ho verificato che la data richiesta cade la prima domenica del mese, quando molti musei statali sono gratuiti. Ho quindi suggerito di
            anticipare la visita agli Uffizi all'apertura per evitare le code.
          </ReasoningContent>
        </Reasoning>
      </div>
    </div>
  )
}
