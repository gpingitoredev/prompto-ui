import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export default function TextareaDemo() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor="ta">Il tuo messaggio</Label>
      <Textarea id="ta" placeholder="Scrivi qui il tuo messaggio…" />
      <p className="text-sm text-muted-foreground">Il messaggio verrà inviato al team di supporto.</p>
      <Button className="mt-1">Invia messaggio</Button>
    </div>
  )
}
