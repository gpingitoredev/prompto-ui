import { useEffect, useState } from "react"
import { ConversationBar, type ConversationStatus } from "@/components/ui/conversation-bar"

export default function ConversationBarDemo() {
  const [status, setStatus] = useState<ConversationStatus>("disconnected")
  const [speaking, setSpeaking] = useState(false)
  const [sent, setSent] = useState<string[]>([])

  // Connessione simulata e turni dell'agente che si alternano a quelli dell'utente
  useEffect(() => {
    if (status === "connecting") {
      const t = window.setTimeout(() => setStatus("connected"), 1000)
      return () => window.clearTimeout(t)
    }
    if (status !== "connected") {
      setSpeaking(false)
      return
    }
    let on = true
    setSpeaking(true)
    const id = window.setInterval(() => {
      on = !on
      setSpeaking(on)
    }, 3200)
    return () => window.clearInterval(id)
  }, [status])

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {sent.length > 0 && (
        <ul aria-label="Messaggi inviati" className="flex flex-col items-end gap-1.5">
          {sent.slice(-3).map((m, i) => (
            <li key={i} className="max-w-[80%] rounded-2xl rounded-br-md bg-brand px-3 py-1.5 text-sm text-brand-foreground">
              {m}
            </li>
          ))}
        </ul>
      )}
      <ConversationBar
        agentName="Sofia · Assistenza"
        status={status}
        onStatusChange={setStatus}
        agentSpeaking={speaking}
        onSendMessage={(m) => setSent((s) => [...s, m])}
      />
      <p className="text-center text-xs text-muted-foreground">Avvia la chiamata, poi prova il microfono e la tastiera.</p>
    </div>
  )
}
