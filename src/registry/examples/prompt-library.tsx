import { useState } from "react"
import { BarChart3, Code2, FileSearch, Mail, Megaphone, PenLine, Presentation, Scale } from "lucide-react"
import { PromptLibrary, type PromptCategory, type PromptTemplate } from "@/components/ui/prompt-library"

const categories: PromptCategory[] = [
  { id: "scrittura", label: "Scrittura", icon: <PenLine /> },
  { id: "marketing", label: "Marketing", icon: <Megaphone /> },
  { id: "analisi", label: "Analisi", icon: <BarChart3 /> },
  { id: "sviluppo", label: "Sviluppo", icon: <Code2 /> },
]

const templates: PromptTemplate[] = [
  {
    id: "email-cliente",
    title: "Email a un cliente",
    description: "Risposta cortese e professionale",
    category: "scrittura",
    icon: <Mail />,
    prompt: "Scrivi un'email a {{cliente}} per {{obiettivo}}. Usa un tono {{tono}} e chiudi proponendo una chiamata la prossima settimana.",
    variables: {
      cliente: { label: "Cliente", placeholder: "es. Studio Rossi" },
      obiettivo: { label: "Obiettivo", placeholder: "es. confermare il preventivo" },
      tono: { label: "Tono", options: ["professionale", "cordiale", "diretto"] },
    },
  },
  {
    id: "post-linkedin",
    title: "Post LinkedIn",
    description: "Annuncio coinvolgente in 120 parole",
    category: "marketing",
    icon: <Megaphone />,
    prompt: "Scrivi un post LinkedIn di massimo 120 parole per annunciare {{novita}} di {{azienda}}. Apri con una domanda e chiudi con una call to action.",
    variables: { novita: { label: "Novità", placeholder: "es. il nuovo servizio di consulenza" }, azienda: { label: "Azienda" } },
  },
  {
    id: "riassunto-contratto",
    title: "Riassumi un contratto",
    description: "Clausole chiave e rischi",
    category: "analisi",
    icon: <Scale />,
    prompt: "Riassumi il contratto seguente in punti elenco, evidenziando durata, penali e clausole di recesso:\n\n{{testo}}",
    variables: { testo: { label: "Testo del contratto", multiline: true, placeholder: "Incolla qui il testo…" } },
  },
  {
    id: "analisi-vendite",
    title: "Analisi delle vendite",
    category: "analisi",
    icon: <FileSearch />,
    prompt: "Analizza le vendite di {{periodo}} e individua i tre prodotti con la crescita maggiore. Suggerisci due azioni concrete.",
    variables: { periodo: { label: "Periodo", options: ["questo mese", "Q3 2026", "anno in corso"] } },
  },
  {
    id: "pitch",
    title: "Scaletta per una presentazione",
    category: "scrittura",
    icon: <Presentation />,
    prompt: "Prepara la scaletta di una presentazione di {{minuti}} minuti su {{argomento}} per un pubblico di {{pubblico}}.",
  },
  {
    id: "code-review",
    title: "Revisione del codice",
    description: "Bug, sicurezza e leggibilità",
    category: "sviluppo",
    icon: <Code2 />,
    prompt: "Fai una revisione di questo codice {{linguaggio}}. Elenca bug, problemi di sicurezza e miglioramenti di leggibilità:\n\n{{codice}}",
    variables: { linguaggio: { options: ["TypeScript", "Python", "Go"] }, codice: { label: "Codice", multiline: true } },
  },
]

export default function PromptLibraryDemo() {
  const [sent, setSent] = useState<string | null>(null)
  return (
    <div className="flex w-full max-w-4xl flex-col gap-4">
      <PromptLibrary templates={templates} categories={categories} onUse={(p) => setSent(p)} />
      {sent && (
        <div className="rounded-2xl bg-brand/5 p-4 text-sm leading-relaxed whitespace-pre-wrap shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_20%,transparent)]" aria-live="polite">
          <span className="mb-1 block text-xs font-semibold text-brand">Prompt inviato</span>
          {sent}
        </div>
      )}
    </div>
  )
}
