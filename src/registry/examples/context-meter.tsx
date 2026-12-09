import { useState } from "react"
import { ContextMeter } from "@/components/ui/context-meter"
import { Slider } from "@/components/ui/slider"

export default function ContextMeterDemo() {
  const [messages, setMessages] = useState(48_000)

  const breakdown = { system: 3_200, messages, files: 41_500, tools: 6_800 }
  const pricing = { input: 2.8, output: 14, outputTokens: 2_000 }

  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <div className="flex items-center justify-between rounded-2xl bg-card px-3 py-2 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]">
        <span className="px-1 text-sm font-medium">Analisi bilancio 2026</span>
        <ContextMeter max={200_000} breakdown={breakdown} pricing={pricing} />
      </div>

      <div className="flex items-center justify-between rounded-2xl bg-card px-3 py-2 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]">
        <span className="px-1 text-sm text-muted-foreground">Variante barra</span>
        <ContextMeter variant="bar" max={200_000} breakdown={breakdown} pricing={pricing} />
      </div>

      <div className="flex flex-col gap-3 text-xs text-muted-foreground">
        <span>
          Messaggi nella conversazione: <span className="font-semibold text-foreground tabular-nums">{messages.toLocaleString("it-IT")}</span> token
        </span>
        <Slider thumbLabels={["Token dei messaggi"]} min={0} max={145_000} step={1000} value={[messages]} onValueChange={([v]) => setMessages(v)} />
      </div>
    </div>
  )
}
