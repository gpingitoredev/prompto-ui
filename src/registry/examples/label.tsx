import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

export default function LabelDemo() {
  return (
    <div className="flex items-center gap-2">
      <Checkbox id="lbl-terms" />
      <Label htmlFor="lbl-terms">Accetto i termini e le condizioni</Label>
    </div>
  )
}
