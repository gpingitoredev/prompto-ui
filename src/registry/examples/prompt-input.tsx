import { useState } from "react"
import { Globe } from "lucide-react"
import {
  PromptInput,
  PromptInputAttachButton,
  PromptInputAttachments,
  PromptInputButton,
  PromptInputCounter,
  PromptInputMicButton,
  PromptInputModelSelect,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  type PromptInputStatus,
} from "@/components/ui/prompt-input"

const models = [
  { value: "prompto-pro", label: "Prompto Pro", description: "Ragionamento profondo" },
  { value: "prompto-flash", label: "Prompto Flash", description: "Risposte immediate" },
  { value: "prompto-mini", label: "Prompto Mini", description: "Leggero ed economico" },
]

export default function PromptInputDemo() {
  const [model, setModel] = useState("prompto-pro")
  const [status, setStatus] = useState<PromptInputStatus>("idle")
  const [web, setWeb] = useState(false)
  const [last, setLast] = useState<string | null>(null)

  return (
    <div className="flex w-full max-w-2xl flex-col gap-8">
      <div className="grid gap-2">
        <PromptInput
          status={status}
          maxLength={2000}
          onSubmit={({ text, files }) => {
            setLast(files.length ? `${text} (+${files.length} allegati)` : text)
            setStatus("generating")
            window.setTimeout(() => setStatus("idle"), 3500)
          }}
          onStop={() => setStatus("idle")}
        >
          <PromptInputAttachments />
          <PromptInputTextarea placeholder="Chiedi a Prompto di scrivere, analizzare o pianificare…" />
          <PromptInputToolbar>
            <PromptInputTools>
              <PromptInputAttachButton />
              <PromptInputButton aria-pressed={web} onClick={() => setWeb(!web)}>
                <Globe />
                <span className="hidden sm:inline">Cerca sul web</span>
              </PromptInputButton>
              <PromptInputModelSelect models={models} value={model} onValueChange={setModel} />
            </PromptInputTools>
            <PromptInputTools>
              <PromptInputCounter />
              <PromptInputMicButton />
              <PromptInputSubmit />
            </PromptInputTools>
          </PromptInputToolbar>
        </PromptInput>
        <p className="px-1 text-xs text-muted-foreground">
          {status === "generating" ? "Generazione in corso… premi ■ per interrompere." : last ? `Inviato: “${last}”` : "Invio per inviare · Maiusc+Invio per andare a capo · trascina qui i file"}
        </p>
      </div>

      <PromptInput disabled>
        <PromptInputTextarea placeholder="Hai raggiunto il limite di messaggi. Riprova alle 18:00." />
        <PromptInputToolbar>
          <PromptInputTools>
            <PromptInputAttachButton />
          </PromptInputTools>
          <PromptInputSubmit />
        </PromptInputToolbar>
      </PromptInput>
    </div>
  )
}
