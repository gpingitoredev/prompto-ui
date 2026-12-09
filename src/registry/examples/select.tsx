import { useState } from "react"
import { Globe, Moon, Monitor, Sun } from "lucide-react"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function SelectDemo() {
  const [tema, setTema] = useState("sistema")

  return (
    <div className="grid w-full max-w-sm gap-6">
      <div className="grid gap-2">
        <Label htmlFor="select-frutta">Frutta</Label>
        <Select>
          <SelectTrigger id="select-frutta" className="w-full">
            <SelectValue placeholder="Scegli un frutto" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Frutta</SelectLabel>
              <SelectItem value="mela">Mela</SelectItem>
              <SelectItem value="banana">Banana</SelectItem>
              <SelectItem value="mirtillo">Mirtillo</SelectItem>
              <SelectItem value="uva">Uva</SelectItem>
              <SelectItem value="ananas" disabled>Ananas (esaurito)</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="select-fuso">Fuso orario</Label>
        <Select defaultValue="cet">
          <SelectTrigger id="select-fuso" className="w-full">
            <Globe />
            <SelectValue placeholder="Seleziona un fuso orario" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Europa</SelectLabel>
              <SelectItem value="gmt">Ora di Greenwich (GMT)</SelectItem>
              <SelectItem value="cet">Ora dell'Europa centrale (CET)</SelectItem>
              <SelectItem value="eet">Ora dell'Europa orientale (EET)</SelectItem>
              <SelectItem value="msk">Ora di Mosca (MSK)</SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>America</SelectLabel>
              <SelectItem value="est">Ora della costa orientale (EST)</SelectItem>
              <SelectItem value="cst">Ora centrale (CST)</SelectItem>
              <SelectItem value="pst">Ora del Pacifico (PST)</SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>Asia e Oceania</SelectLabel>
              <SelectItem value="ist">Ora standard indiana (IST)</SelectItem>
              <SelectItem value="jst">Ora standard del Giappone (JST)</SelectItem>
              <SelectItem value="aest">Ora dell'Australia orientale (AEST)</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-end gap-3">
        <div className="grid flex-1 gap-2">
          <Label htmlFor="select-tema">Tema</Label>
          <Select value={tema} onValueChange={setTema}>
            <SelectTrigger id="select-tema" size="sm" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="chiaro" textValue="Chiaro"><Sun />Chiaro</SelectItem>
              <SelectItem value="scuro" textValue="Scuro"><Moon />Scuro</SelectItem>
              <SelectItem value="sistema" textValue="Sistema"><Monitor />Sistema</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Select disabled>
          <SelectTrigger size="sm" aria-label="Lingua (non modificabile)">
            <SelectValue placeholder="Italiano" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="it">Italiano</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <p className="-mt-3 text-sm text-muted-foreground">
        Tema selezionato: <span className="font-medium text-foreground">{tema}</span>
      </p>
    </div>
  )
}
