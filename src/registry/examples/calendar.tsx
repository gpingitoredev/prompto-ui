import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Calendar, addDays, compareDay, type DateRange } from "@/components/ui/calendar"

const oggi = new Date()
const card =
  "rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]"
const breve = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short" })
const lungo = new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long" })

export default function CalendarDemo() {
  const [giorno, setGiorno] = useState<Date | undefined>(oggi)
  const [mese, setMese] = useState(oggi)
  const [periodo, setPeriodo] = useState<DateRange | undefined>({ from: addDays(oggi, 3), to: addDays(oggi, 10) })
  const [giorni, setGiorni] = useState<Date[]>([addDays(oggi, 2), addDays(oggi, 5), addDays(oggi, 6)])

  const notti = periodo?.from && periodo?.to ? Math.round(compareDay(periodo.to, periodo.from) / 86_400_000) : 0

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="flex flex-wrap items-start justify-center gap-6">
        <Calendar
          mode="single"
          selected={giorno}
          onSelect={setGiorno}
          month={mese}
          onMonthChange={setMese}
          className={card}
          footer={
            <div className="flex items-center justify-between gap-3 px-1">
              <p className="text-[13px] text-muted-foreground" aria-live="polite">
                {giorno ? <span className="inline-block font-medium text-foreground first-letter:uppercase">{lungo.format(giorno)}</span> : "Nessuna data"}
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setGiorno(oggi)
                  setMese(oggi)
                }}
              >
                Oggi
              </Button>
            </div>
          }
        />
        <Calendar
          mode="multiple"
          selected={giorni}
          onSelect={setGiorni}
          maxSelected={5}
          captionLayout="dropdown"
          disabled={(d) => d.getDay() === 0 || d.getDay() === 6}
          className={card}
          footer={
            <div className="flex items-center justify-between gap-3 px-1 text-[13px]">
              <span className="text-muted-foreground">Giorni di smart working</span>
              <span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold tabular-nums text-brand ring-1 ring-inset ring-brand/20" aria-live="polite">
                {giorni.length} / 5
              </span>
            </div>
          }
        />
      </div>

      <Calendar
        mode="range"
        selected={periodo}
        onSelect={setPeriodo}
        numberOfMonths={2}
        minDate={oggi}
        className={card}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="grid gap-0.5" aria-live="polite">
              <span className="text-xs font-medium text-muted-foreground">Soggiorno a Positano</span>
              <span className="font-display text-sm font-semibold tabular-nums tracking-[-0.01em]">
                {periodo?.from ? breve.format(periodo.from) : "Arrivo"} → {periodo?.to ? breve.format(periodo.to) : "Partenza"}
                {notti > 0 && <span className="ml-2 font-sans text-[13px] font-medium text-muted-foreground">{notti === 1 ? "1 notte" : `${notti} notti`}</span>}
              </span>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => setPeriodo(undefined)} disabled={!periodo?.from}>
                Cancella
              </Button>
              <Button size="sm" variant="brand" disabled={notti === 0}>
                Prenota
              </Button>
            </div>
          </div>
        }
      />
    </div>
  )
}
