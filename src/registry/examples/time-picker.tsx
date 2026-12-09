import { useState } from "react"
import { Label } from "@/components/ui/label"
import { TimePicker, TimeSelector } from "@/components/ui/time-picker"

export default function TimePickerDemo() {
  const [inizio, setInizio] = useState<string | undefined>("09:30")
  const [promemoria, setPromemoria] = useState("18:45")

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-8 sm:flex-row sm:items-start">
      <div className="grid w-full gap-6">
        <div className="grid gap-2">
          <Label htmlFor="tp-inizio">Inizio riunione</Label>
          <TimePicker id="tp-inizio" value={inizio} onValueChange={setInizio} minuteStep={15} />
          <p className="text-xs text-muted-foreground">Scatti di 15 minuti · prova a digitare “1430”.</p>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="tp-sveglia">Sveglia</Label>
          <TimePicker id="tp-sveglia" variant="input" defaultValue="07:00" />
        </div>
      </div>
      <div className="flex flex-col items-center gap-2">
        <div className="rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
          <TimeSelector value={promemoria} onValueChange={setPromemoria} minuteStep={5} />
        </div>
        <p className="text-xs text-muted-foreground">
          Promemoria alle <span className="font-mono font-medium text-foreground">{promemoria}</span>
        </p>
      </div>
    </div>
  )
}
