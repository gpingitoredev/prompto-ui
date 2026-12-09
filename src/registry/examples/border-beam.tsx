import { ArrowRight, Check, Copy, Terminal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BorderBeam } from "@/components/ui/border-beam"

const card =
  "relative rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

export default function BorderBeamDemo() {
  return (
    <div className="grid w-full max-w-3xl grid-cols-1 items-start gap-6 md:grid-cols-2">
      <div className={`${card} flex flex-col gap-5 p-6`}>
        <div className="flex items-center justify-between">
          <p className="font-display text-lg font-semibold tracking-[-0.02em]">Piano Pro</p>
          <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand ring-1 ring-inset ring-brand/20">Consigliato</span>
        </div>
        <div>
          <p className="flex items-baseline gap-1.5 font-display font-semibold tracking-[-0.04em] tabular-nums">
            <span className="text-5xl">24 €</span>
            <span className="font-sans text-sm font-medium tracking-normal text-muted-foreground">/ mese</span>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">Fatturato annualmente, IVA esclusa.</p>
        </div>
        <div className="h-px bg-border" />
        <ul className="flex flex-col gap-2.5 text-sm text-foreground/80">
          {["Tutti i blocchi e gli effetti", "Aggiornamenti per sempre", "Licenza per uso commerciale"].map((f) => (
            <li key={f} className="flex items-center gap-2.5">
              <span className="grid size-5 place-items-center rounded-full bg-brand/10 text-brand ring-1 ring-inset ring-brand/20">
                <Check className="size-3" strokeWidth={3} aria-hidden="true" />
              </span>
              {f}
            </li>
          ))}
        </ul>
        <Button variant="brand" className="w-full">
          Passa a Pro <ArrowRight />
        </Button>
        <BorderBeam size={110} duration={8} />
      </div>

      <div className={`${card} overflow-hidden`}>
        <div className="flex items-center gap-2 border-b bg-muted/40 px-4 py-2.5 text-xs font-medium text-muted-foreground">
          <span aria-hidden="true" className="flex gap-1.5 pr-1">
            <span className="size-2.5 rounded-full bg-foreground/12" />
            <span className="size-2.5 rounded-full bg-foreground/12" />
            <span className="size-2.5 rounded-full bg-foreground/12" />
          </span>
          <Terminal className="size-3.5" aria-hidden="true" /> Terminale
          <Button variant="ghost" size="icon-sm" className="ml-auto size-7" aria-label="Copia comando">
            <Copy className="size-3.5" />
          </Button>
        </div>
        <pre className="overflow-x-auto px-4 py-4 font-mono text-[13px] leading-relaxed">
          <span className="text-brand">$ </span>npx shadcn add prompto/border-beam{"\n"}
          <span className="text-muted-foreground">  Installazione delle dipendenze…</span>{"\n"}
          <span className="text-success">✓</span> Componente aggiunto in{" "}
          <span className="text-brand">components/ui</span>
        </pre>
        <BorderBeam size={70} duration={6} borderWidth={1} />
        <BorderBeam size={70} duration={6} delay={-3} borderWidth={1} reverse />
      </div>
    </div>
  )
}
