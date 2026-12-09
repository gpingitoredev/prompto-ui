import { useState } from "react"
import { addDays, type DateRange } from "@/components/ui/calendar"
import { DatePicker, DateRangePicker, formatRange } from "@/components/ui/date-picker"
import { Label } from "@/components/ui/label"

const oggi = new Date()

export default function DatePickerDemo() {
  const [scadenza, setScadenza] = useState<Date | undefined>(addDays(oggi, 14))
  const [periodo, setPeriodo] = useState<DateRange | undefined>({ from: addDays(oggi, -6), to: oggi })

  return (
    <div className="grid w-full max-w-sm gap-6">
      <div className="grid gap-2">
        <Label htmlFor="dp-scadenza">Scadenza fattura</Label>
        <DatePicker id="dp-scadenza" value={scadenza} onValueChange={setScadenza} minDate={oggi} />
        <p className="text-xs text-muted-foreground">Digita la data (gg/mm/aaaa) o sceglila dal calendario.</p>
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

      <div className="grid gap-2">
        <Label htmlFor="dp-periodo">Periodo del report</Label>
        <DateRangePicker id="dp-periodo" value={periodo} onValueChange={setPeriodo} maxDate={oggi} />
        <p className="text-xs text-muted-foreground tabular-nums">
          {periodo?.from ? `Dati dal ${formatRange(periodo)}` : "Nessun periodo selezionato"}
        </p>
      </div>
    </div>
  )
}
