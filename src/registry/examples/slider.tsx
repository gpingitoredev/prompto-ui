import { useState } from "react"
import { Volume1, Volume2 } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"

const euro = (v: number) => `${v.toLocaleString("it-IT")} €`

export default function SliderDemo() {
  const [volume, setVolume] = useState([60])
  const [prezzo, setPrezzo] = useState([250, 750])
  const [temperatura, setTemperatura] = useState([0.7])

  return (
    <div className="grid w-full max-w-sm gap-10">
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <Label id="slider-volume">Volume</Label>
          <span className="text-sm text-muted-foreground tabular-nums">{volume[0]}%</span>
        </div>
        <div className="flex items-center gap-3">
          <Volume1 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <Slider value={volume} onValueChange={setVolume} max={100} aria-labelledby="slider-volume" thumbLabels={["Volume"]} getValueText={(v) => `${v} percento`} />
          <Volume2 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </div>
      </div>

      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <Label>Fascia di prezzo</Label>
          <span className="text-sm text-muted-foreground tabular-nums">
            {euro(prezzo[0])} – {euro(prezzo[1])}
          </span>
        </div>
        <Slider
          value={prezzo}
          onValueChange={setPrezzo}
          min={0}
          max={1000}
          step={10}
          thumbLabels={["Prezzo minimo", "Prezzo massimo"]}
          getValueText={euro}
        />
      </div>

      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <Label>Temperatura</Label>
          <span className="rounded-full bg-brand/10 px-2 py-0.5 font-mono text-xs font-semibold text-brand tabular-nums ring-1 ring-inset ring-brand/20">{temperatura[0].toFixed(1)}</span>
        </div>
        <Slider value={temperatura} onValueChange={setTemperatura} min={0} max={2} step={0.1} thumbLabels={["Temperatura"]} />
        <p className="text-sm text-muted-foreground">Valori più alti rendono le risposte più creative.</p>
      </div>

      <div className="grid gap-3">
        <Label className="opacity-50">Luminosità (disattivato)</Label>
        <Slider defaultValue={[40]} disabled thumbLabels={["Luminosità"]} />
      </div>
    </div>
  )
}
