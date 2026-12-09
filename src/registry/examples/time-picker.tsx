import { useState } from "react"
import { Label } from "@/components/ui/label"
import { TimePicker, TimeSelector } from "@/components/ui/time-picker"

const minuti = (t?: string) => {
  if (!t) return undefined
  const [h, m] = t.split(":").map(Number)
  return h * 60 + m
}

export default function TimePickerDemo() {
  const [inizio, setInizio] = useState<string | undefined>("09:30")
  const [fine, setFine] = useState<string | undefined>("11:00")
  const [promemoria, setPromemoria] = useState("18:45")

  const a = minuti(inizio)
  const b = minuti(fine)
  const durata = a !== undefined && b !== undefined ? b - a : undefined
  const errore = durata !== undefined && durata <= 0

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-8 sm:flex-row sm:items-start">
      <div className="grid w-full gap-6">
        <div className="grid gap-4 rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-display text-[15px] font-semibold tracking-[-0.02em]">Revisione design</p>
            <span
              aria-live="polite"
              className={
                errore
                  ? "rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive ring-1 ring-inset ring-destructive/20"
                  : "rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-brand ring-1 ring-inset ring-brand/20"
              }
            >
              {errore ? "Orari non validi" : durata !== undefined ? `${Math.floor(durata / 60)} h ${String(durata % 60).padStart(2, "0")} min` : "—"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="tp-inizio">Inizio</Label>
              <TimePicker id="tp-inizio" value={inizio} onValueChange={setInizio} minuteStep={15} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="tp-fine">Fine</Label>
              <TimePicker id="tp-fine" value={fine} onValueChange={setFine} minuteStep={15} aria-invalid={errore || undefined} />
            </div>
          </div>
          <p className="text-[13px] text-muted-foreground">Scatti di 15 minuti · prova a digitare «1430».</p>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="tp-sveglia">Sveglia</Label>
          <TimePicker id="tp-sveglia" variant="input" defaultValue="07:00" />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="tp-chiusura" className="opacity-50">
            Chiusura negozio
          </Label>
          <TimePicker id="tp-chiusura" defaultValue="19:30" disabled />
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-center gap-2.5">
        <div className="rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
          <TimeSelector value={promemoria} onValueChange={setPromemoria} minuteStep={5} />
        </div>
        <p className="text-[13px] text-muted-foreground" aria-live="polite">
          Promemoria alle <span className="font-display font-semibold tabular-nums text-foreground">{promemoria}</span>
        </p>
      </div>
    </div>
  )
}
