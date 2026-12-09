import type { ReactNode } from "react"
import { AiLoader } from "@/components/ui/ai-loader"

export default function AiLoaderDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <Tile title="Orb">
        <AiLoader variant="orb" size="lg" />
        <AiLoader variant="orb" size="sm" showLabel />
      </Tile>
      <Tile title="Shimmer">
        <AiLoader variant="shimmer" size="lg" />
        <AiLoader variant="shimmer" messages={["Leggo 12 fonti…", "Confronto i dati…", "Preparo la tabella…"]} />
      </Tile>
      <Tile title="Dots">
        <AiLoader variant="dots" size="lg" />
        <AiLoader variant="dots" size="sm" showLabel messages={["Sto scrivendo…"]} />
      </Tile>
      <Tile title="Pulse ring">
        <AiLoader variant="pulse-ring" size="lg" />
        <AiLoader variant="pulse-ring" size="sm" showLabel messages={["Ascolto…", "Trascrivo…"]} />
      </Tile>
    </div>
  )
}

function Tile({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-5 rounded-2xl bg-card p-5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]">
      <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</span>
      <div className="flex min-h-14 flex-col items-start justify-center gap-4">{children}</div>
    </div>
  )
}
