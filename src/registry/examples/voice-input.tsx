import { useState } from "react"
import { VoiceInput, VoiceWaveform } from "@/components/ui/voice-input"

const card =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

export default function VoiceInputDemo() {
  const [ultima, setUltima] = useState<number | null>(null)
  const [micNegato, setMicNegato] = useState(false)
  return (
    <div className="grid w-full max-w-xl gap-5">
      <div className={`${card} flex items-center gap-3 p-2 pl-4`}>
        <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground" aria-live="polite">
          {ultima !== null ? (
            <>
              Nota vocale di <span className="font-semibold text-foreground tabular-nums">{ultima} s</span> pronta da inviare
            </>
          ) : (
            "Premi il microfono per dettare (simulato)…"
          )}
        </span>
        <VoiceInput maxDuration={60} onComplete={setUltima} />
      </div>

      <div className={`${card} flex items-center gap-3 p-2 pl-4`}>
        <span className="min-w-0 flex-1 text-sm text-muted-foreground" aria-live="polite">
          {micNegato ? "Microfono non disponibile: forma d'onda simulata" : "Con il microfono reale: la forma d'onda segue la tua voce"}
        </span>
        <VoiceInput microphone onMicrophoneError={() => setMicNegato(true)} />
      </div>

      <div className={`${card} grid gap-4 p-5`}>
        <span className="font-display text-[13px] font-semibold tracking-[-0.02em]">Taglie e stati</span>
        <div className="flex flex-wrap items-center gap-4">
          <VoiceInput size="sm" defaultRecording />
          <VoiceInput size="lg" />
          <VoiceInput disabled />
        </div>
        <div className="grid gap-2 border-t border-border/70 pt-4">
          <span className="text-xs text-muted-foreground">Forma d'onda autonoma</span>
          <VoiceWaveform className="h-10 text-brand" bars={44} />
        </div>
      </div>
    </div>
  )
}
