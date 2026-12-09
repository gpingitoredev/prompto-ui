import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

export default function CheckboxDemo() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <Checkbox id="cb-1" />
        <Label htmlFor="cb-1">Accetto i termini e le condizioni</Label>
      </div>
      <div className="flex items-start gap-3">
        <Checkbox id="cb-2" defaultChecked />
        <div className="grid gap-2">
          <Label htmlFor="cb-2">Abilita le notifiche</Label>
          <p className="text-sm text-muted-foreground">Puoi disattivarle in qualsiasi momento.</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Checkbox id="cb-3" disabled />
        <Label htmlFor="cb-3">Opzione disabilitata</Label>
      </div>
      <Label className="flex items-start gap-3 rounded-lg border p-3 hover:bg-accent/50 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 dark:has-[:checked]:border-blue-900 dark:has-[:checked]:bg-blue-950">
        <Checkbox defaultChecked className="[&_input:checked]:border-blue-600 [&_input:checked]:bg-blue-600" />
        <div className="grid gap-1.5 font-normal">
          <p className="text-sm leading-none font-medium">Piano Pro</p>
          <p className="text-sm text-muted-foreground">Tutte le funzioni, fatturazione annuale.</p>
        </div>
      </Label>
    </div>
  )
}
