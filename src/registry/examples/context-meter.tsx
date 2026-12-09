import { useState } from "react"
import { ContextMeter } from "@/components/ui/context-meter"
import { Slider } from "@/components/ui/slider"

const card =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

const pricing = { input: 2.8, output: 14, outputTokens: 2_000 }

export default function ContextMeterDemo() {
  const [messages, setMessages] = useState(48_000)
  const breakdown = { system: 3_200, messages, files: 41_500, tools: 6_800 }

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      {/* Intestazione di una chat */}
      <div className={`${card} flex flex-col gap-4 p-4`}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-display text-[15px] font-semibold tracking-[-0.02em]">Analisi bilancio 2026</span>
            <span className="text-xs text-muted-foreground">3 file allegati · 24 messaggi</span>
          </div>
          <ContextMeter max={200_000} breakdown={breakdown} pricing={pricing} />
        </div>
        <div className="flex flex-col gap-2.5 rounded-xl bg-muted/40 p-3 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/15">
          <div className="flex items-baseline justify-between text-xs text-muted-foreground">
            <span>Token dei messaggi</span>
            <span className="font-semibold text-foreground tabular-nums">{messages.toLocaleString("it-IT")}</span>
          </div>
          <Slider thumbLabels={["Token dei messaggi"]} min={0} max={145_000} step={1000} value={[messages]} onValueChange={([v]) => setMessages(v)} />
        </div>
      </div>

      {/* Variante barra nei tre stati */}
      <div className={`${card} divide-y divide-border/70`}>
        {[
          { label: "Bozza contratto", hint: "Tutto a posto", b: { system: 3_200, messages: 22_000, files: 18_000 } },
          { label: "Ricerca di mercato", hint: "Si sta riempiendo", b: { system: 3_200, messages: 96_000, files: 54_000, tools: 9_000 } },
          { label: "Revisione codice", hint: "Quasi esaurito", b: { system: 3_200, messages: 121_000, files: 58_000, tools: 6_000 } },
        ].map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 flex-col">
              <span className="line-clamp-2 text-sm font-medium sm:truncate">{row.label}</span>
              <span className="text-xs text-muted-foreground">{row.hint}</span>
            </div>
            <ContextMeter variant="bar" max={200_000} breakdown={row.b} pricing={pricing} />
          </div>
        ))}
      </div>
    </div>
  )
}
