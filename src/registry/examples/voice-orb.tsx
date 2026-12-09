import { useEffect, useState } from "react"
import { Maximize2, Mic } from "lucide-react"
import { Button } from "@/components/ui/button"
import { VoiceMode, VoiceOrb, type VoiceState } from "@/components/ui/voice-orb"

const turns: { state: VoiceState; speaker: "user" | "assistant"; text: string; ms: number }[] = [
  { state: "listening", speaker: "user", text: "Che tempo farà domani a Bologna?", ms: 2600 },
  { state: "thinking", speaker: "assistant", text: "", ms: 1400 },
  { state: "speaking", speaker: "assistant", text: "Domani a Bologna cielo sereno al mattino, qualche nuvola nel pomeriggio e massime intorno ai 9 gradi. Porta una sciarpa per la sera.", ms: 6200 },
]

function useVoiceScript(enabled: boolean) {
  const [step, setStep] = useState(0)
  const [words, setWords] = useState(0)
  const turn = turns[step % turns.length]

  useEffect(() => {
    if (!enabled) return
    setWords(0)
    const total = turn.text.split(" ").length
    const tick = window.setInterval(() => setWords((w) => Math.min(total, w + 1)), turn.ms / (total + 2))
    const next = window.setTimeout(() => setStep((s) => s + 1), turn.ms)
    return () => {
      window.clearInterval(tick)
      window.clearTimeout(next)
    }
  }, [step, enabled, turn])

  return { state: turn.state, speaker: turn.speaker, caption: turn.text.split(" ").slice(0, words).join(" ") }
}

export default function VoiceOrbDemo() {
  const [muted, setMuted] = useState(false)
  const [full, setFull] = useState(false)
  const [ended, setEnded] = useState(false)
  const voice = useVoiceScript(!ended)

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      {ended ? (
        <div className="flex min-h-[440px] flex-col items-center justify-center gap-4 rounded-2xl bg-card px-6 text-center shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
          <VoiceOrb state="idle" size={96} muted />
          <div className="grid gap-1">
            <p className="font-display text-base font-semibold tracking-[-0.02em]">Conversazione terminata</p>
            <p className="text-sm text-muted-foreground">Trascrizione salvata nella cronologia della chat.</p>
          </div>
          <Button variant="brand" size="sm" onClick={() => setEnded(false)}>
            <Mic />
            Ricomincia
          </Button>
        </div>
      ) : (
        <VoiceMode
          variant={full ? "fullscreen" : "panel"}
          state={voice.state}
          caption={voice.caption}
          captionSpeaker={voice.speaker}
          muted={muted}
          onMutedChange={setMuted}
          onEnd={() => (full ? setFull(false) : setEnded(true))}
          onKeyboard={() => setFull(false)}
        />
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => setFull(true)} disabled={ended}>
          <Maximize2 />
          Schermo intero
        </Button>
        <div className="ml-auto flex items-end gap-3">
          {(
            [
              ["idle", "Pronto"],
              ["listening", "Ascolta"],
              ["thinking", "Pensa"],
              ["speaking", "Parla"],
            ] as const
          ).map(([s, label]) => (
            <span key={s} className="flex flex-col items-center gap-1">
              <VoiceOrb state={s} size={40} />
              <span className="text-[10px] font-medium text-muted-foreground">{label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
