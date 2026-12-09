import { ArrowRight, Check, Copy, Terminal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BorderBeam } from "@/components/ui/border-beam"

export default function BorderBeamDemo() {
  return (
    <div className="grid w-full max-w-3xl items-start gap-6 md:grid-cols-2">
      <div className="relative flex flex-col gap-5 rounded-2xl bg-card p-6 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <div className="flex items-center justify-between">
          <p className="font-display font-semibold tracking-[-0.02em]">Piano Pro</p>
          <span className="rounded-full bg-brand/12 px-2 py-0.5 text-xs font-medium text-brand">Consigliato</span>
        </div>
        <p className="font-display text-4xl font-medium tracking-[-0.04em]">
          24 € <span className="font-sans text-sm font-normal tracking-normal text-muted-foreground">/ mese</span>
        </p>
        <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
          {["Tutti i blocchi e gli effetti", "Aggiornamenti per sempre", "Licenza per uso commerciale"].map((f) => (
            <li key={f} className="flex items-center gap-2">
              <Check className="size-4 text-brand" /> {f}
            </li>
          ))}
        </ul>
        <Button className="w-full">
          Passa a Pro <ArrowRight />
        </Button>
        <BorderBeam size={110} duration={8} />
      </div>

      <div className="relative overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <div className="flex items-center gap-2 border-b px-4 py-2.5 text-xs text-muted-foreground">
          <Terminal className="size-3.5" /> Terminale
          <Button variant="ghost" size="icon-sm" className="ml-auto size-7" aria-label="Copia comando">
            <Copy className="size-3.5" />
          </Button>
        </div>
        <pre className="overflow-x-auto px-4 py-4 font-mono text-[13px] leading-relaxed">
          <span className="text-muted-foreground">$ </span>npx shadcn add prompto/border-beam{"\n"}
          <span className="text-success">✓</span> Componente aggiunto in{" "}
          <span className="text-brand">components/ui</span>
        </pre>
        <BorderBeam size={70} duration={6} borderWidth={1} />
        <BorderBeam size={70} duration={6} delay={-3} borderWidth={1} reverse />
      </div>
    </div>
  )
}
