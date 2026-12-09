import { useState } from "react"
import { CircleCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type Errori = Partial<Record<"nome" | "email" | "password" | "ruolo" | "termini", string>>

const piani = [
  { id: "personale", titolo: "Personale", descrizione: "Per chi lavora da solo. Gratis per sempre." },
  { id: "team", titolo: "Team", descrizione: "Fino a 10 membri, 12 € a utente al mese." },
]

export default function FieldDemo() {
  const [dati, setDati] = useState({ nome: "", email: "", password: "", ruolo: "", piano: "personale", newsletter: true, termini: false })
  const [errori, setErrori] = useState<Errori>({})
  const [inviato, setInviato] = useState(false)

  const set = <K extends keyof typeof dati>(k: K, v: (typeof dati)[K]) => {
    setDati((d) => ({ ...d, [k]: v }))
    if (k in errori) setErrori((e) => ({ ...e, [k]: undefined }))
  }

  const valida = () => {
    const e: Errori = {}
    if (dati.nome.trim().length < 2) e.nome = "Inserisci il tuo nome completo."
    if (!/^\S+@\S+\.\S+$/.test(dati.email)) e.email = "Inserisci un indirizzo email valido."
    if (dati.password.length < 8) e.password = "La password deve contenere almeno 8 caratteri."
    if (!dati.ruolo) e.ruolo = "Seleziona il tuo ruolo."
    if (!dati.termini) e.termini = "Devi accettare i termini per continuare."
    return e
  }

  if (inviato) {
    return (
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center gap-3 py-6 text-center">
          <CircleCheck className="size-10 text-success" aria-hidden="true" />
          <p className="font-display text-lg font-semibold tracking-[-0.02em]">Account creato</p>
          <p className="text-sm text-muted-foreground">
            Abbiamo inviato un link di conferma a <span className="font-medium text-foreground">{dati.email}</span>.
          </p>
          <Button variant="outline" className="mt-2" onClick={() => setInviato(false)}>
            Torna al modulo
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-xl">Crea account</CardTitle>
        <CardDescription>Bastano pochi secondi. Puoi modificare tutto in seguito.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          noValidate
          onSubmit={(ev) => {
            ev.preventDefault()
            const e = valida()
            setErrori(e)
            if (Object.keys(e).length === 0) setInviato(true)
          }}
        >
          <FieldGroup>
            <Field invalid={!!errori.nome}>
              <FieldLabel htmlFor="crea-nome">Nome e cognome</FieldLabel>
              <Input
                id="crea-nome"
                autoComplete="name"
                placeholder="Giulia Bianchi"
                value={dati.nome}
                onChange={(e) => set("nome", e.target.value)}
                aria-invalid={!!errori.nome}
                aria-describedby={errori.nome ? "crea-nome-errore" : undefined}
              />
              <FieldError id="crea-nome-errore">{errori.nome}</FieldError>
            </Field>

            <Field invalid={!!errori.email}>
              <FieldLabel htmlFor="crea-email">Email</FieldLabel>
              <Input
                id="crea-email"
                type="email"
                autoComplete="email"
                placeholder="giulia@esempio.it"
                value={dati.email}
                onChange={(e) => set("email", e.target.value)}
                aria-invalid={!!errori.email}
                aria-describedby={errori.email ? "crea-email-errore" : "crea-email-desc"}
              />
              {errori.email ? (
                <FieldError id="crea-email-errore">{errori.email}</FieldError>
              ) : (
                <FieldDescription id="crea-email-desc">Non condivideremo mai la tua email con terzi.</FieldDescription>
              )}
            </Field>

            <Field invalid={!!errori.password}>
              <FieldLabel htmlFor="crea-password">Password</FieldLabel>
              <Input
                id="crea-password"
                type="password"
                autoComplete="new-password"
                value={dati.password}
                onChange={(e) => set("password", e.target.value)}
                aria-invalid={!!errori.password}
                aria-describedby="crea-password-desc"
              />
              {errori.password ? (
                <FieldError id="crea-password-desc">{errori.password}</FieldError>
              ) : (
                <FieldDescription id="crea-password-desc">Almeno 8 caratteri, meglio se con numeri e simboli.</FieldDescription>
              )}
            </Field>

            <Field invalid={!!errori.ruolo}>
              <FieldLabel htmlFor="crea-ruolo">Ruolo</FieldLabel>
              <Select value={dati.ruolo} onValueChange={(v) => set("ruolo", v)}>
                <SelectTrigger id="crea-ruolo" className="w-full" aria-invalid={!!errori.ruolo}>
                  <SelectValue placeholder="Seleziona il tuo ruolo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sviluppo">Sviluppo</SelectItem>
                  <SelectItem value="design">Design</SelectItem>
                  <SelectItem value="prodotto">Prodotto</SelectItem>
                  <SelectItem value="marketing">Marketing</SelectItem>
                  <SelectItem value="altro">Altro</SelectItem>
                </SelectContent>
              </Select>
              <FieldError>{errori.ruolo}</FieldError>
            </Field>

            <FieldSet>
              <FieldLegend variant="label">Piano</FieldLegend>
              <FieldDescription>Inizia gratis, passa a Team quando vuoi.</FieldDescription>
              <RadioGroup value={dati.piano} onValueChange={(v) => set("piano", v)} aria-label="Piano" className="gap-3">
                {piani.map((p) => (
                  <FieldLabel key={p.id} htmlFor={`crea-piano-${p.id}`}>
                    <Field orientation="horizontal">
                      <FieldContent>
                        <FieldTitle>{p.titolo}</FieldTitle>
                        <FieldDescription>{p.descrizione}</FieldDescription>
                      </FieldContent>
                      <RadioGroupItem value={p.id} id={`crea-piano-${p.id}`} />
                    </Field>
                  </FieldLabel>
                ))}
              </RadioGroup>
            </FieldSet>

            <FieldSeparator />

            <FieldGroup className="gap-4">
              <Field orientation="horizontal">
                <Checkbox id="crea-newsletter" checked={dati.newsletter} onChange={(e) => set("newsletter", e.target.checked)} />
                <FieldContent>
                  <FieldLabel htmlFor="crea-newsletter" className="font-normal">
                    Ricevi novità e consigli sul prodotto
                  </FieldLabel>
                  <FieldDescription>Al massimo una email al mese. Puoi annullare quando vuoi.</FieldDescription>
                </FieldContent>
              </Field>
              <Field orientation="horizontal" invalid={!!errori.termini}>
                <Checkbox
                  id="crea-termini"
                  checked={dati.termini}
                  onChange={(e) => set("termini", e.target.checked)}
                  aria-invalid={!!errori.termini}
                  aria-describedby={errori.termini ? "crea-termini-errore" : undefined}
                />
                <FieldContent>
                  <FieldLabel htmlFor="crea-termini" className="font-normal">
                    Accetto i termini di servizio e l'informativa sulla privacy
                  </FieldLabel>
                  <FieldError id="crea-termini-errore">{errori.termini}</FieldError>
                </FieldContent>
              </Field>
            </FieldGroup>

            <Field className="gap-3">
              <Button type="submit" className="w-full">Crea account</Button>
              <FieldDescription className="text-center">
                Hai già un account? <a href="#">Accedi</a>
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
