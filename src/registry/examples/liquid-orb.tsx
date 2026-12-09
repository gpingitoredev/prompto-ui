import { useEffect, useRef, useState } from "react"
import { Mic, MicOff, Square, Volume2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { LiquidOrb, liquidOrbLabelsIt, type LiquidOrbState } from "@/components/ui/liquid-orb"
import { cn } from "@/lib/utils"

const STATES: LiquidOrbState[] = ["idle", "listening", "thinking", "speaking", "disconnected"]

/** "Voce" sintetica: sorgente a dente di sega filtrata da tre formanti che cambiano vocale a ogni sillaba. */
function speakExample(ctx: AudioContext, out: AudioNode, seconds = 6) {
  const vowels = [
    [750, 1300, 2500],
    [450, 1900, 2500],
    [300, 2300, 3000],
    [480, 900, 2500],
    [320, 800, 2400],
  ]
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const t0 = ctx.currentTime + 0.05
  const end = t0 + seconds

  const src = ctx.createOscillator()
  src.type = "sawtooth"
  const vib = ctx.createOscillator()
  const vibGain = ctx.createGain()
  vib.frequency.value = 5.5
  vibGain.gain.value = 3
  vib.connect(vibGain).connect(src.frequency)

  const env = ctx.createGain()
  env.gain.value = 0
  const mix = ctx.createGain()
  mix.gain.value = 0.9
  const filters = [0, 1, 2].map((i) => {
    const f = ctx.createBiquadFilter()
    f.type = "bandpass"
    f.Q.value = [7, 11, 14][i]
    const g = ctx.createGain()
    g.gain.value = [1, 0.55, 0.25][i]
    src.connect(f).connect(g).connect(mix)
    return f
  })
  mix.connect(env).connect(out)

  let t = t0
  while (t < end - 0.3) {
    const words = 2 + Math.floor(rnd() * 3)
    for (let w = 0; w < words && t < end - 0.3; w++) {
      const syll = 1 + Math.floor(rnd() * 3)
      for (let s = 0; s < syll; s++) {
        const d = 0.12 + rnd() * 0.12
        const v = vowels[Math.floor(rnd() * vowels.length)]
        filters.forEach((f, i) => f.frequency.setTargetAtTime(v[i], t, 0.025))
        const progress = (t - t0) / seconds
        src.frequency.setTargetAtTime(215 - progress * 40 + rnd() * 30, t, 0.04)
        env.gain.setTargetAtTime(0.55 + rnd() * 0.35, t, 0.018)
        env.gain.setTargetAtTime(0.08, t + d * 0.75, 0.03)
        t += d
      }
      env.gain.setTargetAtTime(0, t, 0.03)
      t += 0.08 + rnd() * 0.1
    }
    t += 0.25 + rnd() * 0.2
  }
  env.gain.setTargetAtTime(0, t, 0.04)
  src.start(t0)
  vib.start(t0)
  src.stop(end)
  vib.stop(end)
  return src
}

export default function LiquidOrbDemo() {
  const [state, setState] = useState<LiquidOrbState>("idle")
  const [manual, setManual] = useState(0.35)
  const [source, setSource] = useState<"manual" | "example" | "mic">("manual")
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)
  const [micError, setMicError] = useState("")
  const audio = useRef<{ ctx: AudioContext; stream?: MediaStream } | null>(null)

  const stopAudio = () => {
    audio.current?.stream?.getTracks().forEach((t) => t.stop())
    void audio.current?.ctx.close()
    audio.current = null
    setAnalyser(null)
    setSource("manual")
  }
  useEffect(() => () => {
    audio.current?.stream?.getTracks().forEach((t) => t.stop())
    void audio.current?.ctx.close()
  }, [])

  const playExample = () => {
    stopAudio()
    const ctx = new AudioContext()
    const an = ctx.createAnalyser()
    an.fftSize = 1024
    const vol = ctx.createGain()
    vol.gain.value = 0.35
    an.connect(vol).connect(ctx.destination)
    const src = speakExample(ctx, an)
    src.onended = () => {
      if (audio.current?.ctx !== ctx) return
      stopAudio()
      setState("idle")
    }
    audio.current = { ctx }
    setAnalyser(an)
    setSource("example")
    setState("speaking")
  }

  const startMic = async () => {
    stopAudio()
    setMicError("")
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      const ctx = new AudioContext()
      const an = ctx.createAnalyser()
      an.fftSize = 1024
      ctx.createMediaStreamSource(stream).connect(an)
      audio.current = { ctx, stream }
      setAnalyser(an)
      setSource("mic")
      setState("listening")
    } catch {
      setMicError("Accesso al microfono negato o non disponibile.")
    }
  }

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6">
      <LiquidOrb
        state={state}
        size={280}
        analyser={source === "manual" ? null : analyser}
        amplitude={source === "manual" ? manual : undefined}
      />

      <div role="radiogroup" aria-label="Stato dell'orb" className="flex flex-wrap justify-center gap-1.5">
        {STATES.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={state === s}
            onClick={() => setState(s)}
            className={cn(
              "h-8 cursor-pointer rounded-full px-3.5 text-[13px] font-semibold outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97]",
              state === s
                ? "bg-brand text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_4px_14px_-6px_var(--brand)]"
                : "bg-muted/60 text-foreground/75 shadow-[inset_0_0_0_1px_var(--border)] hover:bg-muted dark:bg-input/25"
            )}
          >
            {liquidOrbLabelsIt.states[s]}
          </button>
        ))}
      </div>

      <div className="grid w-full max-w-sm gap-2">
        <div className="flex items-center justify-between text-[13px]">
          <span className="font-medium">Ampiezza manuale</span>
          <span className="font-mono text-muted-foreground tabular-nums">{source === "manual" ? `${Math.round(manual * 100)}%` : source === "mic" ? "microfono" : "esempio"}</span>
        </div>
        <Slider
          value={[manual * 100]}
          onValueChange={([v]) => {
            if (source !== "manual") stopAudio()
            setManual(v / 100)
          }}
          thumbLabels={["Ampiezza"]}
          getValueText={(v) => `${v}%`}
        />
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {source === "example" ? (
          <Button variant="outline" size="sm" onClick={() => (stopAudio(), setState("idle"))}>
            <Square /> Ferma esempio
          </Button>
        ) : (
          <Button variant="brand" size="sm" onClick={playExample}>
            <Volume2 /> Ascolta un esempio
          </Button>
        )}
        {source === "mic" ? (
          <Button variant="outline" size="sm" onClick={() => (stopAudio(), setState("idle"))}>
            <MicOff /> Ferma microfono
          </Button>
        ) : (
          <Button variant="outline" size="sm" onClick={startMic}>
            <Mic /> Usa microfono
          </Button>
        )}
      </div>
      {micError && <p role="alert" className="text-[13px] text-destructive">{micError}</p>}

      <div className="grid w-full grid-cols-4 gap-3 border-t border-border/70 pt-5">
        {(["idle", "listening", "thinking", "speaking"] as const).map((s) => (
          <div key={s} className="flex flex-col items-center gap-1.5">
            <LiquidOrb state={s} size={72} decorative />
            <span className="text-[11px] font-medium text-muted-foreground">{liquidOrbLabelsIt.states[s]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
