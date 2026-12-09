import { useState } from "react"
import { Volume1, Volume2, VolumeX } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"

const euro = (v: number) => `${v.toLocaleString("it-IT")} €`

export default function SliderDemo() {
  const [volume, setVolume] = useState([60])
  const [prezzo, setPrezzo] = useState([250, 750])
  const [temperatura, setTemperatura] = useState([0.7])

  const Muto = volume[0] === 0 ? VolumeX : Volume1
  const creativita = temperatura[0] < 0.5 ? "Preciso" : temperatura[0] < 1.2 ? "Bilanciato" : "Creativo"

  return (
    <div className="grid w-full max-w-sm gap-10">
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <Label id="slider-volume">Volume</Label>
          <span className="text-[13px] font-semibold tabular-nums text-muted-foreground" aria-hidden="true">
            {volume[0]}%
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setVolume([volume[0] === 0 ? 60 : 0])}
            aria-label={volume[0] === 0 ? "Riattiva audio" : "Disattiva audio"}
            className="grid size-8 shrink-0 place-items-center rounded-[9px] text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.94]"
          >
            <Muto className="size-4" aria-hidden="true" />
          </button>
          <Slider value={volume} onValueChange={setVolume} max={100} aria-labelledby="slider-volume" thumbLabels={["Volume"]} getValueText={(v) => `${v} percento`} />
          <Volume2 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </div>
      </div>

      <div className="grid gap-3">
        <div className="flex items-baseline justify-between">
          <Label>Fascia di prezzo</Label>
          <span className="font-display text-sm font-semibold tabular-nums tracking-[-0.01em]" aria-live="polite">
            {euro(prezzo[0])} – {euro(prezzo[1])}
          </span>
        </div>
        <Slider
          value={prezzo}
          onValueChange={setPrezzo}
          min={0}
          max={1000}
          step={10}
          tooltip
          thumbLabels={["Prezzo minimo", "Prezzo massimo"]}
          getValueText={euro}
          className="mt-6"
        />
        <div className="flex justify-between text-[11px] font-medium tabular-nums text-muted-foreground" aria-hidden="true">
          <span>0 €</span>
          <span>500 €</span>
          <span>1.000 €</span>
        </div>
      </div>

      <div className="grid gap-3 rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <div className="flex items-center justify-between">
          <div className="grid gap-1">
            <Label id="slider-temp">Temperatura</Label>
            <span className="text-xs text-muted-foreground">{creativita}</span>
          </div>
          <span className="rounded-full bg-brand/10 px-2.5 py-1 font-mono text-xs font-semibold text-brand tabular-nums ring-1 ring-inset ring-brand/20">
            {temperatura[0].toFixed(1)}
          </span>
        </div>
        <Slider
          value={temperatura}
          onValueChange={setTemperatura}
          min={0}
          max={2}
          step={0.1}
          aria-labelledby="slider-temp"
          thumbLabels={["Temperatura"]}
          getValueText={(v) => `${v.toFixed(1)}, ${v < 0.5 ? "preciso" : v < 1.2 ? "bilanciato" : "creativo"}`}
        />
        <p className="text-[13px] text-muted-foreground">Valori più alti rendono le risposte del modello più creative.</p>
      </div>

      <div className="grid gap-3">
        <Label className="opacity-50">Luminosità (bloccata dall'amministratore)</Label>
        <Slider defaultValue={[40]} disabled thumbLabels={["Luminosità"]} />
      </div>
    </div>
  )
}
