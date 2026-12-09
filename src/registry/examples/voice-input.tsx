import { useState } from "react"
import { VoiceInput, VoiceWaveform } from "@/components/ui/voice-input"

export default function VoiceInputDemo() {
  const [ultima, setUltima] = useState<number | null>(null)
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex flex-col items-center gap-3">
        <VoiceInput maxDuration={60} onComplete={setUltima} />
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {ultima !== null ? `Nota vocale di ${ultima} s registrata` : "Premi il microfono per dettare (simulato)"}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <VoiceInput size="sm" defaultRecording />
        <VoiceInput size="lg" />
      </div>
      <VoiceWaveform className="h-10 text-muted-foreground" bars={40} />
    </div>
  )
}
