import { useEffect, useRef, useState } from "react"
import { Mic, MicOff, Waves } from "lucide-react"
import { Spectrogram, spectrogramDemoSections, spectrogramLabelsIt, type SpectrogramColormap, type SpectrogramFftSize, type SpectrogramScale } from "@/components/ui/spectrogram"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

const card =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

type MicState = { stream: MediaStream; ctx: AudioContext; analyser: AnalyserNode }

export default function SpectrogramDemo() {
  const [colormap, setColormap] = useState<SpectrogramColormap>("prompto")
  const [scale, setScale] = useState<SpectrogramScale>("log")
  const [fft, setFft] = useState<SpectrogramFftSize>(4096)
  const [mic, setMic] = useState<MicState | null>(null)
  const [errore, setErrore] = useState<string | null>(null)
  const [attesa, setAttesa] = useState(false)
  const micRef = useRef<MicState | null>(null)
  micRef.current = mic

  const fermaMic = () => {
    const m = micRef.current
    if (!m) return
    m.stream.getTracks().forEach((t) => t.stop())
    m.ctx.close().catch(() => {})
    setMic(null)
  }
  useEffect(() => () => fermaMic(), [])

  const usaMic = async () => {
    if (mic) return fermaMic()
    setErrore(null)
    if (!navigator.mediaDevices?.getUserMedia) return setErrore("Questo browser non consente l'accesso al microfono.")
    setAttesa(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      const ctx = new AudioContext()
      const analyser = ctx.createAnalyser()
      ctx.createMediaStreamSource(stream).connect(analyser)
      setMic({ stream, ctx, analyser })
    } catch (e) {
      const negato = e instanceof DOMException && (e.name === "NotAllowedError" || e.name === "SecurityError")
      setErrore(negato ? "Permesso negato: abilita il microfono nelle impostazioni del sito e riprova." : "Nessun microfono disponibile.")
    } finally {
      setAttesa(false)
    }
  }

  return (
    <div className={`${card} flex w-full max-w-4xl flex-col gap-5 p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <Waves className="size-4 text-brand" aria-hidden />
            <span className="font-display text-[15px] font-semibold tracking-[-0.02em]">Spettrogramma</span>
            {mic ? (
              <Badge variant="destructive" pulse>
                Microfono
              </Badge>
            ) : (
              <Badge>Segnale sintetico</Badge>
            )}
          </div>
          <span className="text-xs text-muted-foreground">Passa il mouse (o usa le frecce) per leggere frequenza, nota e livello. Spazio mette in pausa.</span>
        </div>
        <Button variant={mic ? "outline" : "brand"} size="sm" onClick={usaMic} loading={attesa}>
          {mic ? <MicOff /> : <Mic />}
          {mic ? "Torna alla demo" : "Usa microfono"}
        </Button>
      </div>

      {errore && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive ring-1 ring-inset ring-destructive/20">
          {errore}
        </p>
      )}

      <Spectrogram
        analyser={mic?.analyser}
        source={mic ? "analyser" : "demo"}
        colormap={colormap}
        scale={scale}
        fftSize={fft}
        minDecibels={mic ? -110 : -100}
        maxDecibels={mic ? -30 : -20}
        height={300}
      />

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border/70 pt-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Colori</span>
          <ToggleGroup type="single" variant="segmented" size="sm" value={colormap} onValueChange={(v) => v && setColormap(v as SpectrogramColormap)} aria-label="Mappa colori">
            <ToggleGroupItem value="prompto">Prompto</ToggleGroupItem>
            <ToggleGroupItem value="magma">Magma</ToggleGroupItem>
            <ToggleGroupItem value="viridis">Viridis</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Scala</span>
          <ToggleGroup type="single" variant="segmented" size="sm" value={scale} onValueChange={(v) => v && setScale(v as SpectrogramScale)} aria-label="Scala delle frequenze">
            <ToggleGroupItem value="log">Log</ToggleGroupItem>
            <ToggleGroupItem value="mel">Mel</ToggleGroupItem>
            <ToggleGroupItem value="linear">Lineare</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">FFT</span>
          <Select value={String(fft)} onValueChange={(v) => setFft(Number(v) as SpectrogramFftSize)}>
            <SelectTrigger size="sm" className="w-32" aria-label="Dimensione FFT">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1024, 2048, 4096, 8192].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n.toLocaleString("it-IT")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {!mic && (
        <ol className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-5">
          {spectrogramDemoSections.map((s, i) => (
            <li key={s.id} className="flex gap-2 rounded-xl bg-muted/40 p-2.5 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/15">
              <span className="font-display font-semibold text-brand tabular-nums">{i + 1}</span>
              <span className="leading-snug">{spectrogramLabelsIt.sections[s.id]}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
