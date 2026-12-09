import { Info } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export default function LabelDemo() {
  return (
    <div className="grid w-full max-w-sm gap-7">
      <div className="grid gap-2">
        <Label htmlFor="lbl-nome">
          Ragione sociale
          <span className="text-brand" aria-hidden="true">*</span>
        </Label>
        <Input id="lbl-nome" required placeholder="Studio Bianchi S.r.l." />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="lbl-sdi" className="justify-between">
          <span className="inline-flex items-center gap-1.5">
            Codice SDI
            <Info aria-hidden="true" />
          </span>
          <span className="text-xs font-medium text-muted-foreground">Facoltativo</span>
        </Label>
        <Input id="lbl-sdi" placeholder="0000000" className="font-mono" />
      </div>

      <div className="flex items-center gap-3">
        <Checkbox id="lbl-terms" defaultChecked />
        <Label htmlFor="lbl-terms" className="font-medium">
          Accetto i termini e le condizioni
        </Label>
      </div>

      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="lbl-sw">Mostra prezzi IVA inclusa</Label>
        <Switch id="lbl-sw" defaultChecked />
      </div>

      <div className="flex items-center gap-3">
        <Checkbox id="lbl-dis" disabled />
        <Label htmlFor="lbl-dis" className="font-medium">
          Esporta in PDF (presto disponibile)
        </Label>
      </div>
    </div>
  )
}
