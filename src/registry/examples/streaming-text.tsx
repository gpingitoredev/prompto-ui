import { useState } from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StreamingText } from "@/components/ui/streaming-text"

const testo =
  "Roma fu fondata, secondo la tradizione, il 21 aprile del 753 a.C. da Romolo. In pochi secoli passò da piccolo villaggio sul Palatino a capitale di un impero che si estendeva dalla Britannia all'Egitto."

const token = ["Il ", "Colosseo ", "poteva ", "ospitare ", "fino ", "a ", "50.000 ", "spettatori ", "e ", "veniva ", "coperto ", "dal ", "velarium", "."]

const card =
  "rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

function Status({ done, label }: { done: boolean; label: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <span className="min-w-0 font-display text-[13px] font-semibold tracking-[-0.02em]">{label}</span>
      <span
        className={`inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold ring-1 ring-inset transition-colors duration-300 ${
          done ? "bg-success/10 text-success ring-success/20 dark:bg-success/15" : "bg-brand/10 text-brand ring-brand/20 dark:bg-brand/15"
        }`}
      >
        <span aria-hidden className={`size-1.5 rounded-full bg-current ${done ? "" : "motion-safe:animate-pulse"}`} />
        {done ? "Completato" : "In scrittura…"}
      </span>
    </div>
  )
}

export default function StreamingTextDemo() {
  const [run, setRun] = useState(0)
  const [doneA, setDoneA] = useState(false)
  const [doneB, setDoneB] = useState(false)
  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <div className={card}>
        <Status done={doneA} label="Da stringa · 60 caratteri al secondo" />
        <p className="text-[15px] leading-7 text-foreground/90">
          <StreamingText key={`a${run}`} text={testo} speed={60} onComplete={() => setDoneA(true)} />
        </p>
      </div>
      <div className={card}>
        <Status done={doneB} label="Da token · un blocco ogni 120 ms" />
        <p className="text-[15px] leading-7 text-foreground/90">
          <StreamingText key={`b${run}`} chunks={token} interval={120} onComplete={() => setDoneB(true)} />
        </p>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => {
          setDoneA(false)
          setDoneB(false)
          setRun((r) => r + 1)
        }}
      >
        <RotateCcw /> {doneA && doneB ? "Riproduci di nuovo" : "Ricomincia"}
      </Button>
    </div>
  )
}
