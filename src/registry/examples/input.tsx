import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function InputDemo() {
  return (
    <div className="grid w-full max-w-sm gap-5">
      <div className="grid gap-2">
        <Label htmlFor="in-email">Email</Label>
        <Input id="in-email" type="email" placeholder="mario@esempio.it" />
      </div>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Cerca…" aria-label="Cerca" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="in-err">Codice fiscale</Label>
        <Input id="in-err" aria-invalid defaultValue="RSSMRA80" />
        <p className="text-sm text-destructive">Il codice deve avere 16 caratteri.</p>
      </div>
      <Input type="file" aria-label="File" />
    </div>
  )
}
