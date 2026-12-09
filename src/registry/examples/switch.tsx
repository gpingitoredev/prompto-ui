import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export default function SwitchDemo() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      {[
        { id: "sw-1", t: "Notifiche email", d: "Ricevi un riepilogo settimanale.", on: true },
        { id: "sw-2", t: "Modalità aereo", d: "Disattiva tutte le connessioni.", on: false },
      ].map((r) => (
        <div key={r.id} className="flex items-center justify-between gap-4 rounded-lg border p-4 shadow-xs">
          <div className="grid gap-1">
            <Label htmlFor={r.id}>{r.t}</Label>
            <p className="text-sm text-muted-foreground">{r.d}</p>
          </div>
          <Switch id={r.id} defaultChecked={r.on} />
        </div>
      ))}
    </div>
  )
}
