import { useState } from "react"
import { RefreshCw } from "lucide-react"
import { ChatTypingIndicator } from "@/components/ui/chat-message"
import { EditableMessage, MessageBranch } from "@/components/ui/message-branch"

function PromptoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="12 12 80 76" className={className} aria-hidden="true">
      <path d="M14 14H34L64 50H44Z" fill="currentColor" />
      <path d="M44 50H64L34 86H14Z" fill="currentColor" fillOpacity="0.45" />
      <rect x="68" y="70.6" width="22" height="15.4" rx="2.5" className="fill-brand" />
    </svg>
  )
}

type Turn = { prompt: string; answers: string[] }

const canned = [
  "Per tre giorni a Napoli: il primo dedicalo al centro storico (Spaccanapoli, Cristo Velato, pizza da asporto), il secondo al Vomero e a Posillipo, il terzo a Pompei con il treno Circumvesuviana.",
  "Ti consiglio di dividere il viaggio per zone: centro antico e Decumani, poi lungomare e Castel dell'Ovo, infine un'escursione a Procida, perfetta fuori stagione.",
  "Se ami i musei, punta su MANN e Capodimonte nei primi due giorni e tieni il terzo per Ercolano, più piccola di Pompei ma conservata in modo straordinario.",
  "Versione rapida: giorno 1 centro storico, giorno 2 Napoli sotterranea e Quartieri Spagnoli, giorno 3 costiera con il traghetto per Sorrento.",
]

export default function MessageBranchDemo() {
  const [turns, setTurns] = useState<Turn[]>([
    { prompt: "Organizzami un itinerario di 3 giorni a Napoli", answers: [canned[0], canned[1], canned[2]] },
  ])
  const [turnIndex, setTurnIndex] = useState(0)
  const [answerIndex, setAnswerIndex] = useState<number[]>([2])
  const [loading, setLoading] = useState(false)
  const turn = turns[turnIndex]

  const generate = (onDone: (text: string) => void) => {
    setLoading(true)
    window.setTimeout(() => {
      setLoading(false)
      onDone(canned[Math.floor(Math.random() * canned.length)])
    }, 900)
  }

  const regenerate = () =>
    generate((text) => {
      setTurns((ts) => ts.map((t, i) => (i === turnIndex ? { ...t, answers: [...t.answers, text] } : t)))
      setAnswerIndex((a) => a.map((v, i) => (i === turnIndex ? turn.answers.length : v)))
    })

  const editPrompt = (prompt: string) => {
    const next = turns.length
    setTurns((ts) => [...ts, { prompt, answers: [] }])
    setAnswerIndex((a) => [...a, 0])
    setTurnIndex(next)
    generate((text) => setTurns((ts) => ts.map((t, i) => (i === next ? { ...t, answers: [text] } : t))))
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <EditableMessage
        value={turn.prompt}
        onSubmit={editPrompt}
        branch={{ index: turnIndex, total: turns.length, onIndexChange: setTurnIndex }}
      />
      <div className="flex gap-3">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] text-background shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_0_0_4px_color-mix(in_oklch,var(--brand)_14%,transparent)]">
          <PromptoMark className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          {loading || turn.answers.length === 0 ? (
            <div className="flex h-12 items-center">
              <ChatTypingIndicator label="Sto scrivendo una nuova risposta" />
            </div>
          ) : (
            <MessageBranch
              key={turnIndex}
              branches={turn.answers.map((a, i) => (
                <p key={i} className="text-[15px] leading-7 text-foreground/90">
                  {a}
                </p>
              ))}
              index={answerIndex[turnIndex]}
              onIndexChange={(i) => setAnswerIndex((a) => a.map((v, k) => (k === turnIndex ? i : v)))}
              footer={
                <button
                  type="button"
                  onClick={regenerate}
                  aria-label="Rigenera risposta"
                  title="Rigenera risposta"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.92]"
                >
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                </button>
              }
            />
          )}
        </div>
      </div>
      <p className="rounded-xl bg-muted/40 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/15">
        Premi la matita sul messaggio per modificarlo: l'invio crea un nuovo ramo. Anche rigenerando la risposta si aggiungono versioni.
      </p>
    </div>
  )
}
