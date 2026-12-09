import { useState, type ReactNode } from "react"
import { Sparkles } from "lucide-react"
import { MessageFeedback, type MessageFeedbackPayload } from "@/components/ui/message-feedback"

function AssistantMessage({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  return (
    <div className="flex gap-3">
      <span
        aria-hidden
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_16px_-8px_var(--brand)]"
      >
        <Sparkles className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-sm font-semibold tracking-[-0.02em]">Prompto</span>
          <span className="text-xs text-muted-foreground tabular-nums">09:42</span>
        </div>
        <div className="text-sm leading-relaxed text-foreground/90">{children}</div>
        {footer}
      </div>
    </div>
  )
}

export default function MessageFeedbackDemo() {
  const [sent, setSent] = useState<MessageFeedbackPayload | null>(null)

  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <AssistantMessage footer={<MessageFeedback onSubmit={setSent} />}>
        La scadenza per il saldo IMU 2026 è il <strong className="font-semibold text-foreground">16 dicembre</strong>. Puoi pagare con modello F24;
        se l'importo complessivo è inferiore a 12&nbsp;€, l'imposta non è dovuta.
      </AssistantMessage>

      <div className="h-px bg-[linear-gradient(90deg,transparent,var(--border),transparent)]" />

      <AssistantMessage footer={<MessageFeedback defaultValue="up" />}>
        Ecco la bozza dell'email per il cliente: tono cordiale, tre punti chiave e una call-to-action finale per fissare la demo.
      </AssistantMessage>

      <p className="rounded-[10px] bg-muted/50 px-3 py-2 text-xs text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20" aria-live="polite">
        {sent
          ? sent.rating === "up"
            ? "Feedback positivo registrato."
            : `Feedback negativo inviato · ${sent.reasons.length} ${sent.reasons.length === 1 ? "motivo" : "motivi"}${sent.comment ? ` · “${sent.comment}”` : ""}`
          : "Premi il pollice in giù sul primo messaggio per aprire il modulo con i motivi rapidi."}
      </p>
    </div>
  )
}
