import type { ReactNode } from "react"
import { AiLoader } from "@/components/ui/ai-loader"

export default function AiLoaderDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Tile title="Orb" hint="Presenza dell'assistente">
          <AiLoader variant="orb" size="lg" />
          <AiLoader variant="orb" size="sm" showLabel />
        </Tile>
        <Tile title="Shimmer" hint="Messaggi che ruotano">
          <AiLoader variant="shimmer" size="lg" />
          <AiLoader variant="shimmer" messages={["Leggo 12 fonti…", "Confronto i dati…", "Preparo la tabella…"]} />
        </Tile>
        <Tile title="Dots" hint="Risposta in scrittura">
          <AiLoader variant="dots" size="lg" />
          <AiLoader variant="dots" size="sm" showLabel messages={["Sto scrivendo…"]} />
        </Tile>
        <Tile title="Pulse ring" hint="Ascolto e voce">
          <AiLoader variant="pulse-ring" size="lg" />
          <AiLoader variant="pulse-ring" size="sm" showLabel messages={["Ascolto…", "Trascrivo…"]} />
        </Tile>
      </div>

      {/* Nel contesto: una risposta in arrivo dentro una conversazione */}
      <div className="flex flex-col gap-3 rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <div className="max-w-[80%] self-end rounded-2xl rounded-br-md bg-muted px-4 py-2.5 text-sm dark:bg-input/30">
          Confronta i prezzi dei tre fornitori e dimmi chi conviene.
        </div>
        <div className="flex items-center gap-3">
          <AiLoader variant="orb" size="sm" aria-label="L'assistente sta elaborando" />
          <AiLoader variant="shimmer" messages={["Leggo i tre listini…", "Calcolo il costo per unità…", "Scrivo il confronto…"]} />
        </div>
      </div>
    </div>
  )
}

function Tile({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
      <div className="flex min-h-36 flex-col items-start justify-center gap-5 bg-[radial-gradient(120%_90%_at_0%_0%,color-mix(in_oklch,var(--brand)_7%,transparent),transparent_60%)] px-5 py-6">
        {children}
      </div>
      <div className="flex items-baseline justify-between gap-3 border-t border-border/70 px-5 py-3">
        <span className="font-display text-[13px] font-semibold tracking-[-0.02em]">{title}</span>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </div>
    </div>
  )
}
