import { useEffect, useRef, useState } from "react"
import { Mic, MicOff, Square } from "lucide-react"
import { LiveWaveform, type LiveWaveformState } from "@/components/ui/live-waveform"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Button } from "@/components/ui/button"

const card =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

const inset = "rounded-xl bg-muted/40 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/15"

export default function LiveWaveformDemo() {
  const [stato, setStato] = useState<LiveWaveformState>("recording")
  const [mic, setMic] = useState<{ stream: MediaStream; ctx: AudioContext; analyser: AnalyserNode } | null>(null)
  const [errore, setErrore] = useState<string | null>(null)
  const micRef = useRef(mic)
  micRef.current = mic

  const ferma = () => {
    micRef.current?.stream.getTracks().forEach((t) => t.stop())
    micRef.current?.ctx.close().catch(() => {})
    setMic(null)
  }
  useEffect(() => () => ferma(), [])

  const toggleMic = async () => {
    if (mic) return ferma()
    setErrore(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const ctx = new AudioContext()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2048
      ctx.createMediaStreamSource(stream).connect(analyser)
      setMic({ stream, ctx, analyser })
      setStato("recording")
    } catch {
      setErrore("Microfono non disponibile o permesso negato: continuo con il segnale simulato.")
    }
  }

  return (
    <div className="grid w-full max-w-2xl gap-5">
      {/* Registratore */}
      <div className={`${card} grid gap-4 p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="font-display text-[15px] font-semibold tracking-[-0.02em]">Nota vocale</span>
            <span className="text-xs text-muted-foreground">{mic ? "Dal tuo microfono" : "Segnale simulato"} · 48 kHz mono</span>
          </div>
          <div className="flex items-center gap-2">
            <ToggleGroup type="single" variant="segmented" size="sm" value={stato} onValueChange={(v) => v && setStato(v as LiveWaveformState)} aria-label="Stato">
              <ToggleGroupItem value="idle">Inattivo</ToggleGroupItem>
              <ToggleGroupItem value="processing">Elaborazione</ToggleGroupItem>
              <ToggleGroupItem value="recording">Registra</ToggleGroupItem>
            </ToggleGroup>
            <Button variant={mic ? "outline" : "secondary"} size="icon-sm" onClick={toggleMic} aria-label={mic ? "Disattiva microfono" : "Usa microfono"} title={mic ? "Disattiva microfono" : "Usa microfono"}>
              {mic ? <MicOff /> : <Mic />}
            </Button>
          </div>
        </div>
        <div className={`${inset} px-3 py-2`}>
          <LiveWaveform analyser={mic?.analyser} state={stato} showLive showTime kbps={128} className="h-20" />
        </div>
        {errore && (
          <p role="alert" className="text-xs text-destructive">
            {errore}
          </p>
        )}
      </div>

      {/* Varianti */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className={`${card} grid gap-3 p-5`}>
          <span className="font-display text-[13px] font-semibold tracking-[-0.02em]">Statica simmetrica</span>
          <LiveWaveform analyser={mic?.analyser} mode="static" state={stato} barWidth={4} barGap={3} className="h-16" />
          <span className="text-xs text-muted-foreground">Bande di frequenza, gravi al centro</span>
        </div>
        <div className={`${card} grid gap-3 p-5`}>
          <span className="font-display text-[13px] font-semibold tracking-[-0.02em]">Barra di registrazione</span>
          <div className="flex h-11 items-center gap-2 rounded-full bg-muted/50 py-1 pr-1 pl-3 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20">
            <LiveWaveform analyser={mic?.analyser} state={stato === "idle" ? "idle" : "recording"} barWidth={2} barGap={2} className="h-6 flex-1" />
            <span className="font-mono text-xs text-muted-foreground tabular-nums">0:14</span>
            <button
              type="button"
              aria-label="Ferma registrazione"
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-destructive text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_4px_12px_-4px_var(--destructive)] outline-none transition-transform duration-150 focus-visible:ring-4 focus-visible:ring-destructive/25 motion-safe:active:scale-[0.94]"
              onClick={() => setStato("idle")}
            >
              <Square className="size-3.5 fill-current" />
            </button>
          </div>
          <span className="text-xs text-muted-foreground">Barre sottili, colore personalizzato via className</span>
        </div>
      </div>
    </div>
  )
}
