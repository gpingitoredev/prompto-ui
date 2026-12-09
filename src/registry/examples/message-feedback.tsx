import { useState } from "react"
import { MessageFeedback, type MessageFeedbackPayload } from "@/components/ui/message-feedback"

export default function MessageFeedbackDemo() {
  const [sent, setSent] = useState<MessageFeedbackPayload | null>(null)

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="text-sm leading-relaxed text-foreground/90">
        La scadenza per il saldo IMU 2026 è il 16 dicembre. Puoi pagare con modello F24 oppure, per importi fino a 12 €, l'imposta non è dovuta.
      </div>
      <MessageFeedback onSubmit={setSent} />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {sent
          ? sent.rating === "up"
            ? "Feedback positivo registrato."
            : `Feedback negativo: ${sent.reasons.length} motivi${sent.comment ? ` · “${sent.comment}”` : ""}`
          : "Premi 👎 per aprire il modulo con i motivi rapidi."}
      </p>
    </div>
  )
}
