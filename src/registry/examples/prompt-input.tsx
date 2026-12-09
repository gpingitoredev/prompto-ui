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
      <div className="grid grid-cols-1 gap-2">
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
          <PromptInputToolbar className="max-sm:gap-1">
            <PromptInputTools className="max-sm:gap-0.5">
              <PromptInputAttachButton />
              <PromptInputButton aria-pressed={web} onClick={() => setWeb(!web)}>
                <Globe />
                <span className="hidden sm:inline">Cerca sul web</span>
              </PromptInputButton>
              <PromptInputModelSelect models={models} value={model} onValueChange={setModel} />
            </PromptInputTools>
            <PromptInputTools className="shrink-0 max-sm:gap-0.5">
              <PromptInputCounter className="max-sm:[&>span:not(.sr-only)]:sr-only" />
              <PromptInputMicButton />
              <PromptInputSubmit />
            </PromptInputTools>
          </PromptInputToolbar>
        </PromptInput>
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 px-1 text-xs text-muted-foreground" aria-live="polite">
          {status === "generating" ? (
            <>
              <span className="size-1.5 rounded-full bg-brand motion-safe:animate-pulse" aria-hidden />
              Generazione in corso… premi il pulsante stop per interrompere.
            </>
          ) : last ? (
            <>
              Inviato: <span className="truncate font-medium text-foreground">“{last}”</span>
            </>
          ) : (
            <>
              <Kbd>Invio</Kbd> per inviare · <Kbd>Maiusc</Kbd>+<Kbd>Invio</Kbd> per andare a capo · trascina qui i file
            </>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2">
        <span className="px-1 text-xs font-medium text-muted-foreground">Stato disabilitato</span>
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
    </div>
  )
}

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="inline-flex h-5 items-center rounded-[6px] bg-card px-1.5 font-sans text-[11px] font-medium text-foreground/80 shadow-[0_0_0_1px_var(--border),0_1px_0_var(--border)] dark:bg-input/30">
      {children}
    </kbd>
  )
}
