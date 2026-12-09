import { useState } from "react"
import { addDays, type DateRange } from "@/components/ui/calendar"
import { DatePicker, DateRangePicker, formatRange } from "@/components/ui/date-picker"
import { Label } from "@/components/ui/label"

const oggi = new Date()

export default function DatePickerDemo() {
  const [scadenza, setScadenza] = useState<Date | undefined>(addDays(oggi, 14))
  const [periodo, setPeriodo] = useState<DateRange | undefined>({ from: addDays(oggi, -6), to: oggi })
  const [consegna, setConsegna] = useState<Date | undefined>()
  const consegnaMancante = !consegna

  return (
    <div className="grid w-full max-w-md gap-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="dp-scadenza">Scadenza fattura</Label>
          <DatePicker id="dp-scadenza" value={scadenza} onValueChange={setScadenza} minDate={oggi} aria-describedby="dp-scadenza-hint" />
          <p id="dp-scadenza-hint" className="text-[13px] text-muted-foreground">
            Digita gg/mm/aaaa o apri il calendario.
          </p>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="dp-consegna">Consegna prevista</Label>
          <DatePicker
            id="dp-consegna"
            value={consegna}
            onValueChange={setConsegna}
            minDate={oggi}
            disabledDates={(d) => d.getDay() === 0 || d.getDay() === 6}
            aria-invalid={consegnaMancante}
            aria-describedby="dp-consegna-msg"
          />
          <p
            id="dp-consegna-msg"
            aria-live="polite"
            className={consegnaMancante ? "text-[13px] font-medium text-destructive" : "text-[13px] text-muted-foreground"}
          >
            {consegnaMancante ? "Scegli un giorno lavorativo." : "Solo giorni lavorativi."}
          </p>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="dp-nascita">Data di nascita</Label>
        <DatePicker
          id="dp-nascita"
          editable={false}
          captionLayout="dropdown"
          fromYear={1930}
          toYear={oggi.getFullYear()}
          maxDate={oggi}
          placeholder="Seleziona la data di nascita"
        />
      </div>

      <div className="grid gap-2 rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <div className="mb-1 grid gap-1">
          <p className="font-display text-[15px] font-semibold tracking-[-0.02em]">Report vendite</p>
          <p className="text-[13px] tabular-nums text-muted-foreground" aria-live="polite">
            {periodo?.from ? `Dati dal ${formatRange(periodo)}` : "Nessun periodo selezionato"}
          </p>
        </div>
        <Label htmlFor="dp-periodo" className="sr-only">
          Periodo del report
        </Label>
        <DateRangePicker id="dp-periodo" value={periodo} onValueChange={setPeriodo} maxDate={oggi} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="dp-chiusura" className="opacity-50">
          Chiusura esercizio
        </Label>
        <DatePicker id="dp-chiusura" defaultValue={new Date(oggi.getFullYear(), 11, 31)} disabled />
      </div>
    </div>
  )
}
