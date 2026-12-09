import { useState } from "react"
import { BellRing, Mail, Moon, Plane } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

const voci = [
  { id: "sw-email", Icona: Mail, t: "Riepilogo via email", d: "Un resoconto delle attività ogni lunedì.", on: true },
  { id: "sw-push", Icona: BellRing, t: "Notifiche push", d: "Menzioni, commenti e approvazioni.", on: true },
  { id: "sw-notte", Icona: Moon, t: "Non disturbare di notte", d: "Silenzia tutto dalle 22:00 alle 7:00.", on: false },
]

export default function SwitchDemo() {
  const [aereo, setAereo] = useState(false)

  return (
    <div className="grid w-full max-w-md gap-6">
      <div className="rounded-2xl bg-card p-1.5 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <p className="px-3.5 pt-3 pb-2 font-display text-[15px] font-semibold tracking-[-0.02em]">Notifiche</p>
        {voci.map(({ id, Icona, t, d, on }, i) => (
          <div key={id}>
            {i > 0 && <div className="mx-3.5 h-px bg-border" />}
            <div className="flex items-center gap-3.5 rounded-xl px-3.5 py-3 transition-colors duration-150 hover:bg-muted/50">
              <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-muted text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30">
                <Icona className="size-4" aria-hidden="true" />
              </span>
              <div className="grid flex-1 gap-1">
                <Label htmlFor={id}>{t}</Label>
                <p id={`${id}-d`} className="text-[13px] text-muted-foreground">
                  {d}
                </p>
              </div>
              <Switch id={id} defaultChecked={on} aria-describedby={`${id}-d`} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-4 rounded-2xl bg-muted/50 px-4 py-3 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20">
        <div className="flex items-center gap-3">
          <Plane className={aereo ? "size-4 text-brand" : "size-4 text-muted-foreground"} aria-hidden="true" />
          <Label htmlFor="sw-aereo">Modalità aereo</Label>
        </div>
        <div className="flex items-center gap-3">
          <span className="w-8 text-right text-xs font-semibold text-muted-foreground" aria-live="polite">
            {aereo ? "Attiva" : "Off"}
          </span>
          <Switch id="sw-aereo" checked={aereo} onCheckedChange={setAereo} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 px-1">
        <Label htmlFor="sw-sso">Accesso con SSO (piano Enterprise)</Label>
        <Switch id="sw-sso" disabled />
      </div>
    </div>
  )
}
