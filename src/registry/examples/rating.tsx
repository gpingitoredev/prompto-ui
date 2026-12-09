import { useState } from "react"
import { Heart } from "lucide-react"
import { Rating } from "@/components/ui/rating"

const labels = ["Pessimo", "Scarso", "Nella media", "Molto buono", "Eccellente"]
const distribuzione = [
  { stelle: 5, n: 842 },
  { stelle: 4, n: 301 },
  { stelle: 3, n: 88 },
  { stelle: 2, n: 31 },
  { stelle: 1, n: 22 },
]
const totale = distribuzione.reduce((a, d) => a + d.n, 0)
const card =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"

export default function RatingDemo() {
  const [value, setValue] = useState(4)
  const [half, setHalf] = useState(3.5)

  return (
    <div className="grid w-full max-w-md gap-6">
      <div className={`grid gap-5 p-6 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-7 ${card}`}>
        <div className="grid justify-items-center gap-1.5 text-center">
          <span className="font-display text-5xl leading-none font-semibold tracking-[-0.04em] tabular-nums">4,6</span>
          <Rating readOnly value={4.6} allowHalf size="sm" aria-label="Valutazione media" />
          <span className="text-xs text-muted-foreground tabular-nums">{totale.toLocaleString("it-IT")} recensioni</span>
        </div>
        <ul className="grid gap-1.5" aria-label="Distribuzione dei voti">
          {distribuzione.map((d) => {
            const pct = Math.round((d.n / totale) * 100)
            return (
              <li key={d.stelle} className="grid grid-cols-[1.25rem_1fr_2.5rem] items-center gap-2.5 text-xs">
                <span className="font-semibold tabular-nums text-muted-foreground">{d.stelle}★</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-muted shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/50">
                  <span className="block h-full rounded-full bg-brand bg-[linear-gradient(to_bottom,rgb(255_255_255/0.25),transparent)]" style={{ width: `${pct}%` }} />
                </span>
                <span className="text-right tabular-nums text-muted-foreground">
                  {pct}%<span className="sr-only">, {d.n} recensioni</span>
                </span>
              </li>
            )
          })}
        </ul>
      </div>

      <div className={`grid gap-3 p-6 ${card}`}>
        <p id="rt-q" className="font-display text-[15px] font-semibold tracking-[-0.02em]">
          Com'è andato il tuo ordine?
        </p>
        <div className="flex items-center gap-4">
          <Rating aria-labelledby="rt-q" size="lg" value={value} onValueChange={setValue} labels={labels} />
          <span aria-hidden="true" className="text-sm font-medium text-muted-foreground">
            {value > 0 ? labels[Math.ceil(value) - 1] : "Nessun voto"}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">Usa le frecce o i tasti 1–5. Clicca di nuovo la stella per azzerare.</p>
      </div>

      <div className={`grid gap-4 p-6 ${card}`}>
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-muted-foreground">Mezze stelle</span>
          <div className="flex items-center gap-2.5">
            <Rating allowHalf value={half} onValueChange={setHalf} aria-label="Valutazione con mezze stelle" />
            <span className="w-7 text-right font-display text-sm font-semibold tabular-nums">{half.toLocaleString("it-IT")}</span>
          </div>
        </div>
        <div className="h-px bg-border/70" />
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-muted-foreground">Icona personalizzata</span>
          <Rating defaultValue={3} icon={Heart} aria-label="Gradimento" />
        </div>
        <div className="h-px bg-border/70" />
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-muted-foreground">Disattivato</span>
          <Rating disabled defaultValue={2} aria-label="Valutazione disattivata" />
        </div>
      </div>
    </div>
  )
}
