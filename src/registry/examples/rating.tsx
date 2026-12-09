import { useState } from "react"
import { Heart } from "lucide-react"
import { Rating } from "@/components/ui/rating"

const labels = ["Pessimo", "Scarso", "Nella media", "Molto buono", "Eccellente"]

export default function RatingDemo() {
  const [value, setValue] = useState(4)
  const [half, setHalf] = useState(3.5)

  return (
    <div className="grid w-full max-w-md gap-6">
      <div className="grid gap-3 rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)] p-6">
        <p id="rt-q" className="text-sm font-medium">Come valuti la tua esperienza?</p>
        <div className="flex items-center gap-3">
          <Rating aria-labelledby="rt-q" size="lg" value={value} onValueChange={setValue} labels={labels} />
          <span className="text-sm text-muted-foreground">{value > 0 ? labels[Math.ceil(value) - 1] : "Nessun voto"}</span>
        </div>
      </div>

      <div className="grid gap-4 rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)] p-6">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Mezze stelle</span>
          <div className="flex items-center gap-2">
            <Rating allowHalf value={half} onValueChange={setHalf} aria-label="Valutazione con mezze stelle" />
            <span className="w-8 text-right font-mono text-sm tabular-nums">{half.toLocaleString("it-IT")}</span>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Sola lettura</span>
          <div className="flex items-center gap-2">
            <Rating readOnly value={4.5} size="sm" aria-label="Valutazione media" />
            <span className="text-sm"><span className="font-medium">4,5</span> <span className="text-muted-foreground">(1.284 recensioni)</span></span>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Icona personalizzata</span>
          <Rating defaultValue={3} icon={Heart} aria-label="Gradimento" />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Disabilitato</span>
          <Rating disabled defaultValue={2} />
        </div>
      </div>
    </div>
  )
}
