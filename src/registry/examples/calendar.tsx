import { useState } from "react"
import { Calendar, addDays, type DateRange } from "@/components/ui/calendar"

const oggi = new Date()

export default function CalendarDemo() {
  const [giorno, setGiorno] = useState<Date | undefined>(oggi)
  const [periodo, setPeriodo] = useState<DateRange | undefined>({ from: addDays(oggi, -3), to: addDays(oggi, 9) })
  const [giorni, setGiorni] = useState<Date[]>([addDays(oggi, 2), addDays(oggi, 5), addDays(oggi, 6)])

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="flex flex-wrap items-start justify-center gap-6">
        <figure className="flex flex-col gap-2">
          <Calendar mode="single" selected={giorno} onSelect={setGiorno} className="rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]" />
          <figcaption className="text-center text-xs text-muted-foreground">Singolo · passa sui pallini per le festività</figcaption>
        </figure>
        <figure className="flex flex-col gap-2">
          <Calendar
            mode="multiple"
            selected={giorni}
            onSelect={setGiorni}
            maxSelected={5}
            captionLayout="dropdown"
            disabled={(d) => d.getDay() === 0 || d.getDay() === 6}
            className="rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"
          />
          <figcaption className="text-center text-xs text-muted-foreground">
            Multipla (max 5) · weekend disabilitati · {giorni.length} selezionati
          </figcaption>
        </figure>
      </div>
      <figure className="flex flex-col gap-2">
        <Calendar
          mode="range"
          selected={periodo}
          onSelect={setPeriodo}
          numberOfMonths={2}
          minDate={addDays(oggi, -60)}
          className="rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"
        />
        <figcaption className="text-center text-xs text-muted-foreground">Intervallo su due mesi · min 60 giorni fa</figcaption>
      </figure>
    </div>
  )
}
