import { useRef, useState } from "react"
import { CalendarDays, Database, FileSpreadsheet, FileText, Languages, ListChecks, Mail, Wand2, Zap } from "lucide-react"
import { AiComposer, type AiComposerMention, type AiComposerMessage, type AiComposerStatus } from "@/components/ui/ai-composer"
import type { SlashCommand } from "@/components/ui/slash-command-menu"

const commands: SlashCommand[] = [
  { id: "riassumi", label: "Riassumi", description: "Sintesi in 5 punti chiave", icon: <ListChecks />, group: "Scrittura" },
  { id: "migliora", label: "Migliora", description: "Più chiaro, stesso significato", icon: <Wand2 />, group: "Scrittura" },
  { id: "traduci", label: "Traduci", description: "In una qualsiasi lingua", icon: <Languages />, group: "Scrittura" },
  { id: "email", label: "Email", description: "Bozza pronta da inviare", icon: <Mail />, group: "Azioni" },
  { id: "riunione", label: "Pianifica riunione", description: "Trova uno slot libero", icon: <CalendarDays />, group: "Azioni" },
]

const mentions: AiComposerMention[] = [
  { id: "giulia", label: "Giulia Romano", type: "person", description: "Product designer", avatar: "https://i.pravatar.cc/80?img=47" },
  { id: "marco", label: "Marco Bianchi", type: "person", description: "Engineering lead", avatar: "https://i.pravatar.cc/80?img=12" },
  { id: "luca", label: "Luca Ferri", type: "person", description: "Vendite" },
  { id: "brief", label: "brief-q3.pdf", type: "file", description: "2,4 MB · ieri", icon: <FileText /> },
  { id: "budget", label: "budget-2026.xlsx", type: "file", description: "180 KB · 3 giorni fa", icon: <FileSpreadsheet /> },
  { id: "crm", label: "CRM", type: "tool", description: "Clienti e trattative", icon: <Database /> },
]

const models = [
  { id: "pro", label: "Prompto Pro", description: "Ragionamento profondo", icon: <PromptoMark /> },
  { id: "flash", label: "Prompto Flash", description: "Risposte immediate", icon: <Zap /> },
]

export default function AiComposerDemo() {
  const [status, setStatus] = useState<AiComposerStatus>("idle")
  const [last, setLast] = useState<AiComposerMessage | null>(null)
  const timer = useRef(0)

  const send = (m: AiComposerMessage) => {
    setLast(m)
    setStatus("generating")
    timer.current = window.setTimeout(() => setStatus("idle"), 3000)
  }
  const stop = () => {
    window.clearTimeout(timer.current)
    setStatus("idle")
  }

  return (
    <div className="flex w-full max-w-3xl flex-col gap-10 py-4">
      {/* Floating */}
      <div className="flex flex-col gap-3">
        <Caption title="Floating" hint="Campo principale, con strumenti e modello" />
        <AiComposer
          variant="floating"
          status={status}
          onSubmit={send}
          onStop={stop}
          commands={commands}
          mentions={mentions}
          models={models}
          defaultActiveTools={["web"]}
        />
        <p className="px-2 text-center text-xs text-muted-foreground" aria-live="polite">
          {status === "generating"
            ? "Generazione in corso… premi ■ per interrompere."
            : last
              ? `Inviato: “${last.text || "(solo allegati)"}” · ${last.mentions.length} menzioni · strumenti: ${last.tools.join(", ") || "nessuno"} · ${last.model}`
              : "Digita / per i comandi, @ per menzionare persone e file."}
        </p>
      </div>

      {/* Docked */}
      <div className="flex flex-col gap-3">
        <Caption title="Docked" hint="Ancorato in fondo a una conversazione" />
        <div className="overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
          <div className="flex items-center gap-2.5 border-b border-border/70 px-5 py-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-[9px] bg-brand/10 text-brand ring-1 ring-brand/20 ring-inset">
              <PromptoMark className="size-3.5" />
            </span>
            <span className="min-w-0 font-display text-sm font-semibold tracking-[-0.02em]">Scaletta riunione di lunedì</span>
            <span className="ml-auto shrink-0 rounded-full whitespace-nowrap bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-border ring-inset">Prompto Pro</span>
          </div>
          <div className="flex flex-col gap-3 p-5 text-sm">
            <div className="max-w-[80%] self-end rounded-2xl rounded-br-md bg-muted px-4 py-2.5 dark:bg-input/30">Puoi preparare la scaletta della riunione di lunedì?</div>
            <div className="max-w-[85%] leading-relaxed text-foreground/90">
              Certo! Ecco una proposta in quattro punti: aggiornamento sul Q3, roadmap del prodotto, budget 2026 e prossimi passi.
            </div>
          </div>
          <AiComposer variant="docked" commands={commands} mentions={mentions} models={models} onSubmit={() => {}} />
        </div>
      </div>

      {/* Compact */}
      <div className="flex flex-col gap-3">
        <Caption title="Compact" hint="Per commenti, sidebar e risposte rapide" />
        <div className="grid gap-4 sm:grid-cols-2">
          <AiComposer variant="compact" mentions={mentions} onSubmit={() => {}} />
          <AiComposer variant="compact" disabled onSubmit={() => {}} />
        </div>
      </div>
    </div>
  )
}

function Caption({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex items-baseline gap-2 px-1">
      <span className="font-display text-[13px] font-semibold tracking-[-0.02em]">{title}</span>
      <span className="text-xs text-muted-foreground">{hint}</span>
    </div>
  )
}

/** Marchio Prompto: identità dell'assistente. */
function PromptoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="12 12 80 76" className={className} aria-hidden="true">
      <path d="M14 14H34L64 50H44Z" fill="currentColor" />
      <path d="M44 50H64L34 86H14Z" fill="currentColor" fillOpacity="0.45" />
      <rect x="68" y="70.6" width="22" height="15.4" rx="2.5" className="fill-brand" />
    </svg>
  )
}
