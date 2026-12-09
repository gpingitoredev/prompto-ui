import { useState } from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StreamingText } from "@/components/ui/streaming-text"

const testo =
  "Roma fu fondata, secondo la tradizione, il 21 aprile del 753 a.C. da Romolo. In pochi secoli passò da piccolo villaggio sul Palatino a capitale di un impero che si estendeva dalla Britannia all'Egitto."

const token = ["Il ", "Colosseo ", "poteva ", "ospitare ", "fino ", "a ", "50.000 ", "spettatori ", "e ", "veniva ", "coperto ", "dal ", "velarium", "."]

export default function StreamingTextDemo() {
  const [run, setRun] = useState(0)
  const [done, setDone] = useState(false)
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <div className="rounded-xl border bg-card p-5 shadow-xs">
        <p className="mb-2 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">Da stringa · 60 caratteri/s</p>
        <p className="text-[15px] leading-7">
          <StreamingText key={`a${run}`} text={testo} speed={60} onComplete={() => setDone(true)} />
        </p>
      </div>
      <div className="rounded-xl border bg-card p-5 shadow-xs">
        <p className="mb-2 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">Da token · un blocco ogni 120 ms</p>
        <p className="text-[15px] leading-7">
          <StreamingText key={`b${run}`} chunks={token} interval={120} />
        </p>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => {
          setDone(false)
          setRun((r) => r + 1)
        }}
      >
        <RotateCcw /> {done ? "Riproduci di nuovo" : "Ricomincia"}
      </Button>
    </div>
  )
}
