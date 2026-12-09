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
    <div className="w-full max-w-xl">
      <InlineAiEdit value={value} onValueChange={setValue} onRewrite={rewrite} rows={8} />
    </div>
  )
}
