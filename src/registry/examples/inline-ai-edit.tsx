import { useState } from "react"
import { InlineAiEdit, type InlineAiRewrite } from "@/components/ui/inline-ai-edit"

// Riscritture simulate: in produzione qui chiameresti il tuo modello (anche in streaming con un AsyncIterable).
const translations: Record<string, string> = {
  en: "We are pleased to inform you that the project will be delivered by the end of the month.",
  fr: "Nous avons le plaisir de vous informer que le projet sera livré d'ici la fin du mois.",
  de: "Wir freuen uns, Ihnen mitzuteilen, dass das Projekt bis Ende des Monats geliefert wird.",
  es: "Nos complace informarle de que el proyecto se entregará a finales de mes.",
}

const rewrite: InlineAiRewrite = async ({ action, text, language, tone }) => {
  await new Promise((r) => setTimeout(r, 450))
  switch (action) {
    case "improve":
      return "Siamo lieti di comunicarvi che il progetto sarà consegnato entro la fine del mese, nel pieno rispetto dei tempi concordati."
    case "shorten":
      return "Il progetto sarà consegnato entro fine mese."
    case "lengthen":
      return `${text.trim()} Il team ha completato le fasi di progettazione e sviluppo, e nelle prossime settimane ci dedicheremo ai test finali per garantire un risultato impeccabile.`
    case "fix":
      return text.replace(/\bpò\b/g, "po'").replace(/qual'è/g, "qual è").replace(/\s{2,}/g, " ")
    case "translate":
      return translations[language?.id ?? "en"]
    case "tone":
      return tone?.id === "casual"
        ? "Buone notizie: il progetto arriva entro fine mese!"
        : tone?.id === "friendly"
          ? "Ciao! Ti scriviamo con piacere per dirti che il progetto sarà pronto entro fine mese."
          : tone?.id === "confident"
            ? "Consegneremo il progetto entro la fine del mese, come previsto."
            : "Con la presente confermiamo che il progetto verrà consegnato entro la fine del mese corrente."
  }
}

export default function InlineAiEditDemo() {
  const [value, setValue] = useState(
    "Gentile cliente,\nvolevamo dirvi che il progetto sarà consegnato entro la fine del mese, un pò prima del previsto. Qual'è il momento migliore per sentirci?\n\nCordiali saluti,\nIl team Prompto"
  )
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
      <div className="flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3">
        <span className="font-display text-[15px] font-semibold tracking-[-0.02em]">Nuovo messaggio</span>
        <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand ring-1 ring-brand/20 ring-inset">Bozza</span>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 border-b border-border/70 px-4 py-2.5 text-[13px]">
        <dt className="text-muted-foreground">A</dt>
        <dd className="truncate">amministrazione@studioferri.it</dd>
        <dt className="text-muted-foreground">Oggetto</dt>
        <dd className="truncate font-medium">Consegna del progetto Aurora</dd>
      </dl>
      <div className="p-3">
        <InlineAiEdit value={value} onValueChange={setValue} onRewrite={rewrite} rows={8} />
      </div>
    </div>
  )
}
