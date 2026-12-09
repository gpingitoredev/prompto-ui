import { ArrowRight, Check, Gauge, ShieldCheck, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SpotlightCard } from "@/components/ui/spotlight-card"

const features = [
  { icon: Sparkles, title: "Prompt AI pronti", text: "Ogni componente ha un prompt preciso da incollare nel tuo assistente." },
  { icon: Gauge, title: "Zero dipendenze", text: "Solo React e Tailwind: niente librerie di animazione da aggiornare." },
  { icon: ShieldCheck, title: "Accessibile davvero", text: "Tastiera, ARIA e riduzione del movimento curati in ogni dettaglio." },
]

export default function SpotlightCardDemo() {
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
      {features.map(({ icon: Icon, title, text }) => (
        <SpotlightCard key={title} className="gap-4 px-6">
          <span className="grid size-10 place-items-center rounded-lg bg-card shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)] dark:bg-input/30">
            <Icon className="size-5 text-brand" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h3 className="font-display font-semibold tracking-[-0.02em]">{title}</h3>
            <p className="text-sm text-muted-foreground">{text}</p>
          </div>
        </SpotlightCard>
      ))}

      <SpotlightCard size={420} intensity={18} className="gap-5 px-6">
        <div className="flex items-baseline justify-between">
          <h3 className="font-display font-semibold tracking-[-0.02em]">Pro</h3>
          <span className="rounded-full bg-brand/12 px-2 py-0.5 text-xs font-medium text-brand">Più scelto</span>
        </div>
        <p className="font-display text-4xl font-medium tracking-[-0.04em]">
          29 € <span className="font-sans text-sm font-normal tracking-normal text-muted-foreground">/ mese</span>
        </p>
        <ul className="flex flex-col gap-2 text-sm">
          {["Blocchi illimitati", "Temi personalizzati", "Supporto prioritario"].map((f) => (
            <li key={f} className="flex items-center gap-2">
              <Check className="size-4 text-brand" />
              {f}
            </li>
          ))}
        </ul>
        <Button className="mt-auto w-full">
          Inizia la prova gratuita <ArrowRight />
        </Button>
      </SpotlightCard>
    </div>
  )
}
