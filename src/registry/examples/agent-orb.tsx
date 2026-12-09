import { useState } from "react"
import { AgentOrb, type AgentCallStatus } from "@/components/ui/agent-orb"

export default function AgentOrbDemo() {
  const [status, setStatus] = useState<AgentCallStatus>("idle")
  const [calls, setCalls] = useState<number[]>([])

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <AgentOrb
        name="Aurora"
        subtitle="Prenotazioni · Trattoria Da Rita"
        onStatusChange={setStatus}
        onCallEnd={(s) => setCalls((c) => [s, ...c].slice(0, 3))}
      />
      <p className="text-center text-[13px] text-muted-foreground">
        Stato: <span className="font-mono text-foreground">{status}</span>
        {calls.length > 0 && <> · Ultime chiamate: {calls.map((s) => `${s}s`).join(", ")}</>}
      </p>
    </div>
  )
}
