import { ArrowRight, Check, Gauge, ShieldCheck, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SpotlightCard } from "@/components/ui/spotlight-card"

const features = [
  { icon: Sparkles, title: "Prompt AI pronti", text: "Ogni componente ha un prompt preciso da incollare nel tuo assistente." },
  { icon: Gauge, title: "Zero dipendenze", text: "Solo React e Tailwind: niente librerie di animazione da aggiornare." },
  { icon: ShieldCheck, title: "Accessibile davvero", text: "Tastiera, ARIA e riduzione del movimento curati in ogni dettaglio." },
]

const tile =
  "grid size-10 place-items-center rounded-xl bg-card bg-[linear-gradient(to_bottom,rgb(255_255_255/0.7),transparent)] text-brand shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.06),0_6px_14px_-8px_rgb(0_0_0/0.18)] transition-colors duration-300 group-hover/spotlight:bg-brand/10 dark:bg-input/30 dark:bg-none dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.06)]"

export default function SpotlightCardDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
      {features.map(({ icon: Icon, title, text }) => (
        <SpotlightCard key={title} className="gap-4 px-6">
          <span className={tile}>
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h3 className="font-display font-semibold tracking-[-0.02em]">{title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
          </div>
        </SpotlightCard>
      ))}

      <SpotlightCard size={420} intensity={18} className="gap-5 px-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold tracking-[-0.02em]">Pro</h3>
          <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand ring-1 ring-inset ring-brand/20">Più scelto</span>
        </div>
        <p className="flex items-baseline gap-1.5 font-display font-semibold tracking-[-0.04em] tabular-nums">
          <span className="text-4xl">29 €</span>
          <span className="font-sans text-sm font-medium tracking-normal text-muted-foreground">/ mese</span>
        </p>
        <ul className="flex flex-col gap-2.5 text-sm text-foreground/85">
          {["Blocchi illimitati", "Temi personalizzati", "Supporto prioritario"].map((f) => (
            <li key={f} className="flex items-center gap-2.5">
              <span className="grid size-5 place-items-center rounded-full bg-brand/10 text-brand ring-1 ring-inset ring-brand/20">
                <Check className="size-3" strokeWidth={3} aria-hidden="true" />
              </span>
              {f}
            </li>
          ))}
        </ul>
        <Button variant="brand" className="mt-auto w-full">
          Inizia la prova gratuita <ArrowRight />
        </Button>
      </SpotlightCard>
    </div>
  )
}
