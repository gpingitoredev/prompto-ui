import { useState } from "react"
import { Globe, Monitor, Moon, Sun } from "lucide-react"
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

const temi = { chiaro: "Chiaro", scuro: "Scuro", sistema: "Sistema" } as const

export default function SelectDemo() {
  const [tema, setTema] = useState<string>("sistema")
  const [ruolo, setRuolo] = useState<string>("")
  const [tentato, setTentato] = useState(false)

  return (
    <div className="grid w-full max-w-sm gap-7">
      <div className="grid gap-2">
        <Label htmlFor="select-ruolo">Ruolo nel workspace</Label>
        <Select value={ruolo} onValueChange={setRuolo} onOpenChange={(o) => !o && setTentato(true)}>
          <SelectTrigger
            id="select-ruolo"
            className="w-full"
            aria-invalid={tentato && !ruolo ? true : undefined}
            aria-describedby="select-ruolo-hint"
          >
            <SelectValue placeholder="Scegli un ruolo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admin" description="Gestisce membri, fatturazione e permessi">
              Amministratore
            </SelectItem>
            <SelectItem value="editor" description="Crea e modifica tutti i progetti">
              Editor
            </SelectItem>
            <SelectItem value="viewer" description="Può solo leggere e commentare">
              Lettore
            </SelectItem>
            <SelectItem value="owner" description="Un solo proprietario per workspace" disabled>
              Proprietario
            </SelectItem>
          </SelectContent>
        </Select>
        <p
          id="select-ruolo-hint"
          className={tentato && !ruolo ? "text-[13px] font-medium text-destructive" : "text-[13px] text-muted-foreground"}
          aria-live="polite"
        >
          {tentato && !ruolo ? "Seleziona un ruolo per continuare." : "Potrai cambiarlo in seguito dalle impostazioni."}
        </p>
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

      <div className="flex items-center justify-between gap-4 rounded-2xl bg-card p-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <div className="grid gap-1">
          <Label htmlFor="select-tema">Aspetto</Label>
          <p className="text-[13px] text-muted-foreground" aria-live="polite">
            Tema attivo: <span className="font-medium text-foreground">{temi[tema as keyof typeof temi]}</span>
          </p>
        </div>
        <Select value={tema} onValueChange={setTema}>
          <SelectTrigger id="select-tema" size="sm" className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="chiaro" textValue="Chiaro">
              <Sun />
              Chiaro
            </SelectItem>
            <SelectItem value="scuro" textValue="Scuro">
              <Moon />
              Scuro
            </SelectItem>
            <SelectItem value="sistema" textValue="Sistema">
              <Monitor />
              Sistema
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="select-lingua" className="opacity-50">
          Lingua di fatturazione
        </Label>
        <Select disabled defaultValue="it">
          <SelectTrigger id="select-lingua" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="it">Italiano</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
