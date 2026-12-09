import * as React from "react"
import {
  ArrowLeft,
  Building2,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Coffee,
  Copy,
  CreditCard,
  FileText,
  Landmark,
  LoaderCircle,
  Lock,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  Store,
  Tag,
  Truck,
  UserRound,
  X,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { InputCodiceFiscale, isValidCodiceFiscale } from "@/components/ui/input-codice-fiscale"
import { InputIndirizzo, validateIndirizzo, type Indirizzo } from "@/components/ui/input-indirizzo"
import { InputPartitaIva, isValidPartitaIva } from "@/components/ui/input-partita-iva"
import { InputTelefono } from "@/components/ui/input-telefono"
import { formatIban } from "@/components/ui/input-iban"

/* ───────────────────────── Dati ───────────────────────── */

const ORDINE = "BN-24817"
const IBAN_VENDITORE = "IT60X0542811101000000123456"

type Prodotto = { id: string; nome: string; variante: string; prezzo: number; icon: React.ComponentType<{ className?: string }> }

/** Prezzi in centesimi, IVA inclusa */
const PRODOTTI: Prodotto[] = [
  { id: "moka", nome: "Moka in alluminio 6 tazze", variante: "Argento satinato", prezzo: 3490, icon: Coffee },
  { id: "tazzine", nome: "Tazzine in ceramica di Caltagirone", variante: "Set da 4 · decoro blu", prezzo: 4800, icon: Package },
  { id: "caffe", nome: "Caffè 100% Arabica macinato", variante: "250 g · tostatura media", prezzo: 850, icon: Coffee },
]

const SPEDIZIONI = [
  { id: "standard", nome: "Standard", tempi: "3–5 giorni lavorativi", prezzo: 490, icon: Truck },
  { id: "express", nome: "Express", tempi: "Consegna in 24/48 ore", prezzo: 990, icon: Zap },
  { id: "ritiro", nome: "Ritiro in negozio", tempi: "Via Tortona 12, Milano · da domani", prezzo: 0, icon: Store },
] as const

const SOGLIA_GRATIS = 4900
const CODICI: Record<string, { tipo: "percentuale" | "fisso"; valore: number; label: string }> = {
  BENVENUTO10: { tipo: "percentuale", valore: 10, label: "−10% sul primo ordine" },
  CAFFE5: { tipo: "fisso", valore: 500, label: "5,00 € di sconto" },
}

const euro = (cents: number) =>
  `${(cents / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".")} €`

/* ───────────────────────── Validazioni locali ───────────────────────── */

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
const isSdi = (v: string) => /^[A-Z0-9]{7}$/.test(v)

function luhn(num: string) {
  let sum = 0
  for (let i = 0; i < num.length; i++) {
    let d = Number(num[num.length - 1 - i])
    if (i % 2 === 1) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return num.length >= 13 && sum % 10 === 0
}

function cardBrand(num: string) {
  if (/^4/.test(num)) return "Visa"
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(num)) return "Mastercard"
  if (/^3[47]/.test(num)) return "Amex"
  return null
}

function expiryError(v: string) {
  const m = /^(\d{2})\/(\d{2})$/.exec(v)
  if (!m) return "Formato MM/AA"
  const month = Number(m[1])
  if (month < 1 || month > 12) return "Mese non valido"
  const now = new Date()
  const y = 2000 + Number(m[2])
  if (y < now.getFullYear() || (y === now.getFullYear() && month < now.getMonth() + 1)) return "Carta scaduta"
  return null
}

/** Formatta mantenendo il cursore: conta le cifre prima del cursore e lo riposiziona */
function formatDigits(e: React.ChangeEvent<HTMLInputElement>, max: number, format: (d: string) => string) {
  const el = e.target
  const caret = el.selectionStart ?? el.value.length
  const count = el.value.slice(0, caret).replace(/\D/g, "").length
  const digits = el.value.replace(/\D/g, "").slice(0, max)
  const formatted = format(digits)
  let pos = 0
  for (let seen = 0; pos < formatted.length && seen < Math.min(count, digits.length); pos++) if (/\d/.test(formatted[pos])) seen++
  el.value = formatted
  el.setSelectionRange(pos, pos)
  return formatted
}

/* ───────────────────────── Blocco ───────────────────────── */

export default function CheckoutItalia() {
  // Carrello
  const [qty, setQty] = React.useState<Record<string, number>>({ moka: 1, tazzine: 1, caffe: 2 })
  const [codice, setCodice] = React.useState<string | null>(null)

  // Contatti e spedizione
  const [email, setEmail] = React.useState("")
  const [telefonoOk, setTelefonoOk] = React.useState(false)
  const [nome, setNome] = React.useState("")
  const [cognome, setCognome] = React.useState("")
  const [indirizzo, setIndirizzo] = React.useState<Indirizzo>({ via: "", civico: "", cap: "", comune: "", provincia: "" })
  const [spedizione, setSpedizione] = React.useState<(typeof SPEDIZIONI)[number]["id"]>("standard")

  // Fattura
  const [fattura, setFattura] = React.useState(false)
  const [tipoCliente, setTipoCliente] = React.useState<"privato" | "azienda">("privato")
  const [cf, setCf] = React.useState("")
  const [ragione, setRagione] = React.useState("")
  const [piva, setPiva] = React.useState("")
  const [recapito, setRecapito] = React.useState<"sdi" | "pec">("sdi")
  const [sdi, setSdi] = React.useState("")
  const [pec, setPec] = React.useState("")

  // Pagamento
  const [metodo, setMetodo] = React.useState<"carta" | "paypal" | "bonifico">("carta")
  const [carta, setCarta] = React.useState({ numero: "", scadenza: "", cvc: "", intestatario: "" })
  const [termini, setTermini] = React.useState(false)

  const [submitted, setSubmitted] = React.useState(false)
  const [stato, setStato] = React.useState<"form" | "invio" | "fatto">("form")

  /* Totali */
  const subtotale = PRODOTTI.reduce((s, p) => s + p.prezzo * (qty[p.id] ?? 0), 0)
  const promo = codice ? CODICI[codice] : null
  const sconto = promo ? Math.min(subtotale, promo.tipo === "percentuale" ? Math.round((subtotale * promo.valore) / 100) : promo.valore) : 0
  const scontato = subtotale - sconto
  const opzione = SPEDIZIONI.find((s) => s.id === spedizione)!
  const costoSpedizione = spedizione === "standard" && scontato >= SOGLIA_GRATIS ? 0 : opzione.prezzo
  const totale = scontato + costoSpedizione
  const iva = Math.round((totale * 22) / 122)
  const articoli = Object.values(qty).reduce((a, b) => a + b, 0)

  /* Errori */
  const numeroCarta = carta.numero.replace(/\D/g, "")
  const errors: Record<string, string | undefined> = {
    email: !isEmail(email) ? (email ? "Indirizzo email non valido" : "Inserisci la tua email") : undefined,
    telefono: !telefonoOk ? "Numero di telefono non valido" : undefined,
    nome: !nome.trim() ? "Inserisci il nome" : undefined,
    cognome: !cognome.trim() ? "Inserisci il cognome" : undefined,
    indirizzo: spedizione !== "ritiro" && !validateIndirizzo(indirizzo).valid ? "Indirizzo incompleto" : undefined,
    cf: fattura && tipoCliente === "privato" && !isValidCodiceFiscale(cf) ? "Codice fiscale non valido" : undefined,
    ragione: fattura && tipoCliente === "azienda" && !ragione.trim() ? "Inserisci la ragione sociale" : undefined,
    piva: fattura && tipoCliente === "azienda" && !isValidPartitaIva(piva) ? "Partita IVA non valida" : undefined,
    sdi: fattura && tipoCliente === "azienda" && recapito === "sdi" && !isSdi(sdi) ? "Il codice destinatario ha 7 caratteri" : undefined,
    pec: fattura && tipoCliente === "azienda" && recapito === "pec" && !isEmail(pec) ? "Indirizzo PEC non valido" : undefined,
    numero: metodo === "carta" && !luhn(numeroCarta) ? "Numero di carta non valido" : undefined,
    scadenza: metodo === "carta" ? (expiryError(carta.scadenza) ?? undefined) : undefined,
    cvc: metodo === "carta" && !/^\d{3,4}$/.test(carta.cvc) ? "3 o 4 cifre" : undefined,
    intestatario: metodo === "carta" && carta.intestatario.trim().length < 3 ? "Nome come sulla carta" : undefined,
    termini: !termini ? "Devi accettare le condizioni di vendita" : undefined,
  }
  const errorCount = Object.values(errors).filter(Boolean).length
  const err = (k: string) => (submitted ? errors[k] : undefined)

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitted(true)
    if (errorCount > 0) {
      requestAnimationFrame(() => {
        const first = e.currentTarget?.querySelector<HTMLElement>('[aria-invalid="true"]') ?? document.querySelector<HTMLElement>('form [aria-invalid="true"]')
        first?.scrollIntoView({ behavior: "smooth", block: "center" })
        first?.focus({ preventScroll: true })
      })
      return
    }
    setStato("invio")
    window.setTimeout(() => setStato("fatto"), 1400)
  }

  const summary = (
    <OrderSummary
      qty={qty}
      setQty={setQty}
      codice={codice}
      setCodice={setCodice}
      subtotale={subtotale}
      sconto={sconto}
      scontato={scontato}
      costoSpedizione={costoSpedizione}
      spedizione={spedizione}
      totale={totale}
      iva={iva}
    />
  )

  if (stato === "fatto") {
    return <Conferma nome={nome} email={email} totale={totale} metodo={metodo} onReset={() => { setStato("form"); setSubmitted(false) }} />
  }

  return (
    <div className="min-h-svh bg-muted/40 text-foreground dark:bg-background">
      <Header />

      {/* Riepilogo compatto su mobile e tablet */}
      <MobileSummary totale={totale} articoli={articoli}>{summary}</MobileSummary>

      <main className="mx-auto grid max-w-6xl gap-8 px-4 pt-6 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12 lg:pt-10">
        <form noValidate onSubmit={onSubmit} className="grid min-w-0 content-start gap-5" aria-label="Dati per l'ordine">
          <div className="mb-1">
            <h1 className="font-display text-2xl font-medium tracking-[-0.03em] sm:text-3xl">Completa il tuo ordine</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Hai già un account?{" "}
              <a href="#" className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">
                Accedi
              </a>{" "}
              per compilare più in fretta.
            </p>
          </div>

          {submitted && errorCount > 0 && (
            <div role="alert" className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm motion-safe:animate-in">
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
              <div>
                <p className="font-medium">Controlla {errorCount === 1 ? "il campo evidenziato" : `i ${errorCount} campi evidenziati`}</p>
                <p className="mt-0.5 text-muted-foreground">Ti abbiamo portato al primo da correggere.</p>
              </div>
            </div>
          )}

          {/* 1 · Contatti */}
          <Section step={1} title="Contatti" description="Ti invieremo la conferma e gli aggiornamenti sulla consegna.">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="co-email"
                label="Email"
                type="email"
                autoComplete="email"
                placeholder="giulia.bianchi@esempio.it"
                value={email}
                onChange={setEmail}
                error={err("email")}
                valid={isEmail(email)}
              />
              <div className="grid content-start gap-2">
                <Label htmlFor="co-telefono">Cellulare</Label>
                <InputTelefono id="co-telefono" invalid={!!err("telefono")} onValueChange={(_, info) => setTelefonoOk(info.valid)} />
              </div>
            </div>
            <label className="flex items-center gap-2.5 text-sm text-muted-foreground">
              <Checkbox name="newsletter" />
              Inviami ricette e offerte riservate (massimo 2 email al mese)
            </label>
          </Section>

          {/* 2 · Spedizione */}
          <Section step={2} title="Spedizione">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField id="co-nome" label="Nome" autoComplete="given-name" placeholder="Giulia" value={nome} onChange={setNome} error={err("nome")} />
              <TextField id="co-cognome" label="Cognome" autoComplete="family-name" placeholder="Bianchi" value={cognome} onChange={setCognome} error={err("cognome")} />
            </div>

            <fieldset className="grid gap-3">
              <legend className="mb-3 text-sm font-medium">Metodo di consegna</legend>
              <RadioGroup value={spedizione} onValueChange={(v) => setSpedizione(v as typeof spedizione)} className="grid gap-2.5" aria-label="Metodo di consegna">
                {SPEDIZIONI.map((s) => {
                  const prezzo = s.id === "standard" && scontato >= SOGLIA_GRATIS ? 0 : s.prezzo
                  return (
                    <ChoiceCard key={s.id} value={s.id} checked={spedizione === s.id} icon={s.icon} title={s.nome} description={s.tempi}>
                      <span className={cn("text-sm font-medium tabular-nums", prezzo === 0 && "text-success")}>{prezzo === 0 ? "Gratis" : euro(prezzo)}</span>
                    </ChoiceCard>
                  )
                })}
              </RadioGroup>
            </fieldset>

            {spedizione !== "ritiro" && (
              <div className="motion-safe:animate-in">
                <InputIndirizzo
                  legend="Indirizzo di consegna"
                  name="spedizione"
                  value={indirizzo}
                  showAllErrors={submitted}
                  onValueChange={(v) => setIndirizzo(v)}
                />
              </div>
            )}
          </Section>

          {/* 3 · Fattura */}
          <Section
            step={3}
            title="Fattura elettronica"
            description="Facoltativa per i privati: lo scontrino è sempre incluso nel pacco."
            action={<Switch id="co-fattura" checked={fattura} onCheckedChange={setFattura} aria-label="Richiedi fattura" className="data-[state=checked]:bg-brand" />}
          >
            <label htmlFor="co-fattura" className="-mt-1 flex cursor-pointer items-center gap-2 text-sm">
              <FileText aria-hidden="true" className="size-4 text-muted-foreground" />
              {fattura ? "Fattura richiesta" : "Richiedi fattura"}
            </label>
            {fattura && (
              <div className="grid gap-5 motion-safe:animate-in">
                <RadioGroup
                  value={tipoCliente}
                  onValueChange={(v) => setTipoCliente(v as "privato" | "azienda")}
                  orientation="horizontal"
                  className="grid grid-cols-2 gap-2.5"
                  aria-label="Intestatario della fattura"
                >
                  <ChoiceCard value="privato" checked={tipoCliente === "privato"} icon={UserRound} title="Privato" description="Con codice fiscale" compact />
                  <ChoiceCard value="azienda" checked={tipoCliente === "azienda"} icon={Building2} title="Azienda o professionista" description="Con partita IVA" compact />
                </RadioGroup>

                {tipoCliente === "privato" ? (
                  <div className="grid gap-2 motion-safe:animate-in sm:max-w-sm">
                    <Label htmlFor="co-cf">Codice fiscale</Label>
                    <InputCodiceFiscale id="co-cf" value={cf} onValueChange={setCf} invalid={!!err("cf")} />
                  </div>
                ) : (
                  <div className="grid gap-4 motion-safe:animate-in">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <TextField id="co-ragione" label="Ragione sociale" autoComplete="organization" placeholder="Bianchi Design S.r.l." value={ragione} onChange={setRagione} error={err("ragione")} />
                      <div className="grid content-start gap-2">
                        <Label htmlFor="co-piva">Partita IVA</Label>
                        <InputPartitaIva id="co-piva" value={piva} onValueChange={setPiva} invalid={!!err("piva")} />
                      </div>
                    </div>
                    <div className="grid gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium" id="co-recapito">Recapito per lo SDI</span>
                        <Segmented
                          labelledBy="co-recapito"
                          value={recapito}
                          onChange={setRecapito}
                          options={[
                            { value: "sdi", label: "Codice destinatario" },
                            { value: "pec", label: "PEC" },
                          ]}
                        />
                      </div>
                      {recapito === "sdi" ? (
                        <TextField
                          id="co-sdi"
                          label="Codice destinatario"
                          hideLabel
                          placeholder="M5UXCR1"
                          value={sdi}
                          onChange={(v) => setSdi(v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7))}
                          error={err("sdi") ?? (sdi.length === 7 && !isSdi(sdi) ? "Formato non valido" : undefined)}
                          valid={isSdi(sdi)}
                          className="font-mono tracking-[0.2em] uppercase"
                          hint="7 caratteri. Se non lo hai usa 0000000 e riceverai la fattura nel cassetto fiscale."
                        />
                      ) : (
                        <TextField
                          id="co-pec"
                          label="Indirizzo PEC"
                          hideLabel
                          type="email"
                          placeholder="amministrazione@pec.bianchidesign.it"
                          value={pec}
                          onChange={setPec}
                          error={err("pec")}
                          valid={isEmail(pec)}
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </Section>

          {/* 4 · Pagamento */}
          <Section step={4} title="Pagamento" description="Tutte le transazioni sono cifrate e protette.">
            <RadioGroup value={metodo} onValueChange={(v) => setMetodo(v as typeof metodo)} className="grid gap-2.5" aria-label="Metodo di pagamento">
              <ChoiceCard value="carta" checked={metodo === "carta"} icon={CreditCard} title="Carta di credito o debito" description="Visa, Mastercard, American Express">
                <CardLogos />
              </ChoiceCard>
              {metodo === "carta" && <CardForm carta={carta} setCarta={setCarta} err={err} />}

              <ChoiceCard value="paypal" checked={metodo === "paypal"} icon={PayPalIcon} title="PayPal" description="Paga con il tuo conto o in 3 rate senza interessi" />
              {metodo === "paypal" && (
                <Panel>
                  <p className="text-sm text-muted-foreground">
                    Dopo aver cliccato su <span className="font-medium text-foreground">Paga</span> verrai indirizzato a PayPal per completare l'acquisto in sicurezza.
                  </p>
                </Panel>
              )}

              <ChoiceCard value="bonifico" checked={metodo === "bonifico"} icon={Landmark} title="Bonifico bancario" description="Spediamo appena riceviamo l'accredito (1–2 giorni)" />
              {metodo === "bonifico" && (
                <Panel>
                  <dl className="grid gap-3 text-sm">
                    <CopyRow label="Beneficiario" value="Bottega Nove S.r.l." />
                    <CopyRow label="IBAN" value={formatIban(IBAN_VENDITORE)} copyValue={IBAN_VENDITORE} mono />
                    <CopyRow label="Causale" value={`Ordine ${ORDINE}`} mono />
                    <CopyRow label="Importo" value={euro(totale)} copyValue={(totale / 100).toFixed(2).replace(".", ",")} mono />
                  </dl>
                </Panel>
              )}
            </RadioGroup>
          </Section>

          {/* Conferma */}
          <div className="grid gap-4 rounded-xl border bg-card p-5 shadow-xs sm:p-6">
            <label className="flex items-start gap-3 text-sm">
              <Checkbox
                className="mt-0.5"
                checked={termini}
                onChange={(e) => setTermini(e.target.checked)}
                aria-invalid={!!err("termini") || undefined}
                aria-describedby={err("termini") ? "co-termini-err" : undefined}
              />
              <span className="text-muted-foreground">
                Ho letto e accetto le{" "}
                <a href="#" className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">condizioni di vendita</a> e
                l'
                <a href="#" className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">informativa sulla privacy</a>.
              </span>
            </label>
            {err("termini") && <p id="co-termini-err" className="-mt-2 pl-7 text-xs text-destructive">{err("termini")}</p>}

            <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={stato === "invio"}>
              {stato === "invio" ? (
                <>
                  <LoaderCircle className="size-5 motion-safe:animate-spin" /> Elaborazione in corso…
                </>
              ) : (
                <>
                  <Lock className="size-4" />
                  {metodo === "paypal" ? "Continua con PayPal" : metodo === "bonifico" ? "Conferma ordine" : "Paga"} · {euro(totale)}
                </>
              )}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
              <ShieldCheck aria-hidden="true" className="size-3.5" /> Pagamento sicuro con crittografia SSL a 256 bit
            </p>
          </div>
        </form>

        {/* Riepilogo desktop */}
        <aside className="hidden lg:block" aria-label="Riepilogo ordine">
          <div className="sticky top-24">{summary}</div>
        </aside>
      </main>
    </div>
  )
}

/* ───────────────────────── Intestazione ───────────────────────── */

function Header() {
  const steps = ["Carrello", "Dati e pagamento", "Conferma"]
  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#" className="flex items-center gap-2.5" aria-label="Bottega Nove, torna al negozio">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Coffee className="size-4" aria-hidden="true" />
          </span>
          <span className="font-display text-[15px] font-semibold tracking-[-0.02em]">Bottega Nove</span>
        </a>
        <ol className="hidden items-center gap-2 text-sm md:flex" aria-label="Avanzamento">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true" className="h-px w-6 bg-border" />}
              <span
                aria-current={i === 1 ? "step" : undefined}
                className={cn("flex items-center gap-1.5", i === 0 && "text-muted-foreground", i === 1 && "font-medium text-foreground", i === 2 && "text-muted-foreground/70")}
              >
                <span
                  className={cn(
                    "flex size-5 items-center justify-center rounded-full text-[11px] font-medium",
                    i === 0 && "bg-foreground/10 text-foreground",
                    i === 1 && "bg-brand text-brand-foreground shadow-[0_0_0_4px] shadow-brand/15",
                    i === 2 && "border text-muted-foreground"
                  )}
                >
                  {i === 0 ? <Check className="size-3" aria-hidden="true" /> : i + 1}
                </span>
                {s}
              </span>
            </li>
          ))}
        </ol>
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Lock className="size-3.5" aria-hidden="true" />
          <span className="max-sm:sr-only">Checkout sicuro</span>
        </span>
      </div>
    </header>
  )
}

/* ───────────────────────── Sezioni e campi ───────────────────────── */

function Section({
  step,
  title,
  description,
  action,
  children,
}: {
  step: number
  title: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  const id = `co-sezione-${step}`
  return (
    <section aria-labelledby={id} className="grid gap-5 rounded-xl border bg-card p-5 shadow-xs sm:p-6">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="mt-px flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-[12px] font-semibold text-background tabular-nums">
          {step}
        </span>
        <div className="flex-1">
          <h2 id={id} className="font-semibold tracking-tight">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        {action && <div className="mt-0.5">{action}</div>}
      </div>
      {children}
    </section>
  )
}

function TextField({
  id,
  label,
  hideLabel,
  value,
  onChange,
  error,
  valid,
  hint,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "onChange" | "value"> & {
  label: string
  hideLabel?: boolean
  value: string
  onChange: (v: string) => void
  error?: string
  valid?: boolean
  hint?: string
}) {
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id} className={cn(hideLabel && "sr-only", error && "text-destructive")}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy}
          className={cn("pr-9", valid && !error && "border-success/60 focus-visible:border-success focus-visible:ring-success/20", className)}
          {...props}
        />
        {(error || valid) && (
          <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2">
            {error ? <CircleAlert className="size-4 text-destructive" /> : <CircleCheck className="size-4 text-success motion-safe:animate-in" />}
          </span>
        )}
      </div>
      {error ? (
        <p id={`${id}-err`} className="text-xs text-destructive motion-safe:animate-fade">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}

function ChoiceCard({
  value,
  checked,
  icon: Icon,
  title,
  description,
  compact,
  children,
}: {
  value: string
  checked: boolean
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  compact?: boolean
  children?: React.ReactNode
}) {
  return (
    <label
      className={cn(
        "group relative flex cursor-pointer items-center gap-3 rounded-lg border bg-background p-3.5 transition-[border-color,background-color,box-shadow] duration-200 dark:bg-input/20",
        "hover:border-foreground/20",
        checked && "border-brand/70 bg-brand/[0.04] shadow-[0_0_0_1px] shadow-brand/40 hover:border-brand/70 dark:bg-brand/[0.08]",
        compact && "items-start"
      )}
    >
      <RadioGroupItem value={value} className={cn("data-[state=checked]:border-brand [&>span]:bg-brand", compact && "mt-0.5")} />
      {!compact && (
        <span
          aria-hidden="true"
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/50 text-muted-foreground transition-colors",
            checked && "border-brand/20 bg-brand/10 text-brand"
          )}
        >
          <Icon className="size-4" />
        </span>
      )}
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="flex items-center gap-2 text-sm font-medium">
          {compact && <Icon className={cn("size-4 text-muted-foreground", checked && "text-brand")} />}
          {title}
        </span>
        <span className="text-xs text-muted-foreground">{description}</span>
      </span>
      {children && <span className="shrink-0">{children}</span>}
    </label>
  )
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="-mt-1 rounded-lg border border-dashed bg-muted/30 p-4 motion-safe:animate-in sm:ml-7">{children}</div>
}

function Segmented<T extends string>({
  value,
  onChange,
  options,
  labelledBy,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
  labelledBy: string
}) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="inline-flex rounded-lg bg-muted p-0.5">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => {
              if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
                e.preventDefault()
                const i = options.findIndex((x) => x.value === value)
                const next = options[(i + (e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1) + options.length) % options.length]
                onChange(next.value)
                ;(e.currentTarget.parentElement?.querySelector(`[data-value="${next.value}"]`) as HTMLElement | null)?.focus()
              }
            }}
            data-value={o.value}
            className={cn(
              "h-7 cursor-pointer rounded-md px-3 text-xs font-medium transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
              active ? "bg-background text-foreground shadow-xs dark:bg-input/60" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/* ───────────────────────── Carta ───────────────────────── */

function CardForm({
  carta,
  setCarta,
  err,
}: {
  carta: { numero: string; scadenza: string; cvc: string; intestatario: string }
  setCarta: React.Dispatch<React.SetStateAction<{ numero: string; scadenza: string; cvc: string; intestatario: string }>>
  err: (k: string) => string | undefined
}) {
  const digits = carta.numero.replace(/\D/g, "")
  const brand = cardBrand(digits)
  const numeroOk = luhn(digits)
  return (
    <Panel>
      <div className="grid gap-4 sm:grid-cols-6">
        <div className="grid gap-2 sm:col-span-6">
          <Label htmlFor="co-carta" className={cn(err("numero") && "text-destructive")}>Numero della carta</Label>
          <div className="relative">
            <Input
              id="co-carta"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="1234 1234 1234 1234"
              value={carta.numero}
              aria-invalid={!!err("numero") || undefined}
              aria-describedby={err("numero") ? "co-carta-err" : undefined}
              onChange={(e) => {
                const v = formatDigits(e, 19, (d) => d.replace(/(\d{4})(?=\d)/g, "$1 "))
                setCarta((c) => ({ ...c, numero: v }))
              }}
              className={cn("pr-24 font-mono tracking-wide tabular-nums", numeroOk && !err("numero") && "border-success/60")}
            />
            <span className="pointer-events-none absolute top-1/2 right-2.5 flex -translate-y-1/2 items-center gap-1.5">
              {brand && <span className="rounded border bg-background px-1.5 py-0.5 text-[10px] font-semibold tracking-wide motion-safe:animate-in">{brand}</span>}
              {numeroOk && <CircleCheck aria-label="Numero valido" className="size-4 text-success motion-safe:animate-in" />}
            </span>
          </div>
          {err("numero") && <p id="co-carta-err" className="text-xs text-destructive">{err("numero")}</p>}
        </div>
        <div className="grid gap-2 sm:col-span-2">
          <Label htmlFor="co-scadenza" className={cn(err("scadenza") && "text-destructive")}>Scadenza</Label>
          <Input
            id="co-scadenza"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM/AA"
            value={carta.scadenza}
            aria-invalid={!!err("scadenza") || undefined}
            onChange={(e) => {
              const v = formatDigits(e, 4, (d) => (d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d))
              setCarta((c) => ({ ...c, scadenza: v }))
            }}
            className="font-mono tabular-nums"
          />
          {err("scadenza") && <p className="text-xs text-destructive">{err("scadenza")}</p>}
        </div>
        <div className="grid gap-2 sm:col-span-1">
          <Label htmlFor="co-cvc" className={cn(err("cvc") && "text-destructive")}>CVC</Label>
          <Input
            id="co-cvc"
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder="123"
            value={carta.cvc}
            aria-invalid={!!err("cvc") || undefined}
            onChange={(e) => setCarta((c) => ({ ...c, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
            className="font-mono tabular-nums"
          />
          {err("cvc") && <p className="text-xs text-destructive">{err("cvc")}</p>}
        </div>
        <div className="grid gap-2 sm:col-span-3">
          <Label htmlFor="co-intestatario" className={cn(err("intestatario") && "text-destructive")}>Intestatario</Label>
          <Input
            id="co-intestatario"
            autoComplete="cc-name"
            placeholder="GIULIA BIANCHI"
            value={carta.intestatario}
            aria-invalid={!!err("intestatario") || undefined}
            onChange={(e) => setCarta((c) => ({ ...c, intestatario: e.target.value.toUpperCase() }))}
          />
          {err("intestatario") && <p className="text-xs text-destructive">{err("intestatario")}</p>}
        </div>
      </div>
    </Panel>
  )
}

function CardLogos() {
  return (
    <span aria-hidden="true" className="hidden items-center gap-1 sm:flex">
      {["VISA", "MC", "AMEX"].map((b) => (
        <span key={b} className="rounded border bg-background px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-muted-foreground">
          {b}
        </span>
      ))}
    </span>
  )
}

function PayPalIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M7.1 20.5H4.2a.6.6 0 0 1-.6-.7L6.3 3.6a.8.8 0 0 1 .8-.6h6.1c3.3 0 5.3 1.7 4.7 4.9-.6 3.6-3 5.3-6.4 5.3H9.7a.8.8 0 0 0-.8.6l-1 6.1a.6.6 0 0 1-.6.6h-.2Z" opacity=".55" />
      <path d="M19.2 8.3c-.7 3.7-3.2 5.6-6.8 5.6h-1.3a.8.8 0 0 0-.8.7l-.9 5.6a.6.6 0 0 1-.6.5H6.9a.5.5 0 0 1-.5-.6l.3-1.9h.4a.6.6 0 0 0 .6-.6l.9-5.4a.8.8 0 0 1 .8-.7h1.7c3.3 0 5.9-1.4 6.6-5.1.2-.9.2-1.6 0-2.3 1.5.8 2.3 2.2 1.5 4.2Z" />
    </svg>
  )
}

/* ───────────────────────── Bonifico: righe copiabili ───────────────────────── */

function CopyRow({ label, value, copyValue, mono }: { label: string; value: string; copyValue?: string; mono?: boolean }) {
  const [copied, setCopied] = React.useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyValue ?? value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      /* appunti non disponibili */
    }
  }
  return (
    <div className="flex items-center gap-3">
      <dt className="w-24 shrink-0 text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("min-w-0 flex-1 truncate", mono && "font-mono text-[13px] tabular-nums")}>{value}</dd>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? `${label} copiato` : `Copia ${label.toLowerCase()}`}
        className={cn(
          "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border bg-background px-2 text-xs font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30",
          copied ? "border-success/40 text-success" : "text-muted-foreground hover:text-foreground"
        )}
      >
        {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
        <span className="max-sm:sr-only" aria-live="polite">{copied ? "Copiato" : "Copia"}</span>
      </button>
    </div>
  )
}

/* ───────────────────────── Riepilogo ordine ───────────────────────── */

function OrderSummary({
  qty,
  setQty,
  codice,
  setCodice,
  subtotale,
  sconto,
  scontato,
  costoSpedizione,
  spedizione,
  totale,
  iva,
}: {
  qty: Record<string, number>
  setQty: React.Dispatch<React.SetStateAction<Record<string, number>>>
  codice: string | null
  setCodice: (c: string | null) => void
  subtotale: number
  sconto: number
  scontato: number
  costoSpedizione: number
  spedizione: string
  totale: number
  iva: number
}) {
  const [input, setInput] = React.useState("")
  const [codeError, setCodeError] = React.useState<string | null>(null)
  const inputId = React.useId()
  const mancano = SOGLIA_GRATIS - scontato
  const progress = Math.min(100, (scontato / SOGLIA_GRATIS) * 100)

  const apply = () => {
    const c = input.trim().toUpperCase()
    if (!c) return
    if (!CODICI[c]) {
      setCodeError("Codice non valido o scaduto")
      return
    }
    setCodice(c)
    setInput("")
    setCodeError(null)
  }

  return (
    <div className="grid gap-5 rounded-xl border bg-card p-5 shadow-xs sm:p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold tracking-tight">Il tuo ordine</h2>
        <span className="font-mono text-xs text-muted-foreground">{ORDINE}</span>
      </div>

      <ul className="grid gap-4">
        {PRODOTTI.map((p) => {
          const q = qty[p.id] ?? 0
          return (
            <li key={p.id} className={cn("flex gap-3.5 transition-opacity", q === 0 && "opacity-50")}>
              <div className="relative">
                <div aria-hidden="true" className="flex size-16 items-center justify-center rounded-lg border bg-gradient-to-br from-muted to-accent text-muted-foreground">
                  <p.icon className="size-6" />
                </div>
                {q > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-foreground text-[11px] font-semibold text-background tabular-nums">
                    {q}
                  </span>
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{p.nome}</p>
                    <p className="text-xs text-muted-foreground">{p.variante}</p>
                  </div>
                  <p className="shrink-0 text-sm font-medium tabular-nums">{euro(p.prezzo * q)}</p>
                </div>
                <div className="flex items-center gap-1" role="group" aria-label={`Quantità di ${p.nome}`}>
                  <button
                    type="button"
                    aria-label="Diminuisci"
                    disabled={q === 0}
                    onClick={() => setQty((s) => ({ ...s, [p.id]: Math.max(0, q - 1) }))}
                    className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40"
                  >
                    <Minus className="size-3" />
                  </button>
                  <span className="w-7 text-center text-xs font-medium tabular-nums" aria-live="polite">{q}</span>
                  <button
                    type="button"
                    aria-label="Aumenta"
                    disabled={q >= 9}
                    onClick={() => setQty((s) => ({ ...s, [p.id]: Math.min(9, q + 1) }))}
                    className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40"
                  >
                    <Plus className="size-3" />
                  </button>
                  <span className="ml-auto text-[11px] text-muted-foreground tabular-nums">{euro(p.prezzo)} cad.</span>
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      {/* Codice sconto */}
      <div className="grid gap-2 border-t pt-5">
        <Label htmlFor={inputId} className="sr-only">Codice sconto</Label>
        {codice ? (
          <div className="flex items-center gap-2 rounded-lg border border-brand/30 bg-brand/[0.06] px-3 py-2 text-sm motion-safe:animate-in">
            <Tag aria-hidden="true" className="size-4 text-brand" />
            <span className="font-mono text-xs font-semibold tracking-wide">{codice}</span>
            <span className="truncate text-xs text-muted-foreground">{CODICI[codice].label}</span>
            <button
              type="button"
              onClick={() => setCodice(null)}
              aria-label="Rimuovi codice sconto"
              className="ml-auto inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <Input
                id={inputId}
                placeholder="Codice sconto"
                value={input}
                aria-invalid={!!codeError || undefined}
                aria-describedby={codeError ? `${inputId}-err` : `${inputId}-hint`}
                onChange={(e) => {
                  setInput(e.target.value.toUpperCase())
                  setCodeError(null)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    apply()
                  }
                }}
                className="font-mono uppercase placeholder:font-sans placeholder:normal-case"
              />
              <Button type="button" variant="outline" onClick={apply} disabled={!input.trim()}>
                Applica
              </Button>
            </div>
            {codeError ? (
              <p id={`${inputId}-err`} className="text-xs text-destructive">{codeError}</p>
            ) : (
              <p id={`${inputId}-hint`} className="text-xs text-muted-foreground">
                Prova <span className="font-mono text-foreground">BENVENUTO10</span>
              </p>
            )}
          </>
        )}
      </div>

      {/* Spedizione gratuita */}
      {spedizione === "standard" && (
        <div className="grid gap-2 rounded-lg bg-muted/50 p-3">
          <p className="text-xs">
            {mancano > 0 ? (
              <>
                Ti mancano <span className="font-semibold tabular-nums">{euro(mancano)}</span> per la spedizione gratuita
              </>
            ) : (
              <span className="flex items-center gap-1.5 font-medium text-success">
                <Check className="size-3.5" aria-hidden="true" /> Spedizione standard gratuita sbloccata
              </span>
            )}
          </p>
          <div className="h-1.5 overflow-hidden rounded-full bg-background dark:bg-input/40" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} aria-label="Avanzamento verso la spedizione gratuita">
            <div
              className={cn("h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none", mancano > 0 ? "bg-brand" : "bg-success")}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Totali */}
      <dl className="grid gap-2.5 border-t pt-5 text-sm">
        <Row label="Subtotale" value={euro(subtotale)} />
        {sconto > 0 && <Row label="Sconto" value={`−${euro(sconto)}`} className="text-brand" />}
        <Row label="Spedizione" value={costoSpedizione === 0 ? "Gratis" : euro(costoSpedizione)} />
        <Row label="di cui IVA 22%" value={euro(iva)} muted />
      </dl>
      <div className="flex items-end justify-between border-t pt-5">
        <div>
          <p className="font-semibold">Totale</p>
          <p className="text-xs text-muted-foreground">IVA inclusa</p>
        </div>
        <p className="font-display text-2xl font-medium tracking-[-0.03em] tabular-nums">
          <span className="mr-1.5 align-middle font-sans text-xs font-normal tracking-normal text-muted-foreground">EUR</span>
          {euro(totale).replace(" €", "")}
        </p>
      </div>

      <ul className="grid gap-2 border-t pt-5 text-xs text-muted-foreground">
        <li className="flex items-center gap-2">
          <RotateCcw className="size-3.5" aria-hidden="true" /> Reso gratuito entro 30 giorni
        </li>
        <li className="flex items-center gap-2">
          <ShieldCheck className="size-3.5" aria-hidden="true" /> Garanzia legale di 26 mesi sui prodotti
        </li>
      </ul>
    </div>
  )
}

function Row({ label, value, muted, className }: { label: string; value: string; muted?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between", muted && "text-xs text-muted-foreground", className)}>
      <dt className={cn(!muted && !className && "text-muted-foreground")}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
}

function MobileSummary({ totale, articoli, children }: { totale: number; articoli: number; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  const id = React.useId()
  return (
    <div className="border-b bg-background lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="mx-auto flex w-full max-w-6xl cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-sm outline-none focus-visible:bg-accent sm:px-6"
      >
        <span className="flex items-center gap-2 font-medium">
          {open ? "Nascondi riepilogo" : "Mostra riepilogo"}
          <span className="text-muted-foreground">· {articoli} {articoli === 1 ? "articolo" : "articoli"}</span>
          <ChevronDown aria-hidden="true" className={cn("size-4 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} />
        </span>
        <span className="font-semibold tabular-nums">{euro(totale)}</span>
      </button>
      <div id={id} className={cn("grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden" inert={!open}>
          <div className="mx-auto max-w-6xl px-4 pb-5 sm:px-6">{children}</div>
        </div>
      </div>
    </div>
  )
}

/* ───────────────────────── Conferma ───────────────────────── */

function Conferma({ nome, email, totale, metodo, onReset }: { nome: string; email: string; totale: number; metodo: string; onReset: () => void }) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 p-4 dark:bg-background">
      <div className="grid w-full max-w-md gap-6 rounded-2xl border bg-card p-6 text-center shadow-lg shadow-black/[0.03] motion-safe:animate-in sm:p-8">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/12 text-success ring-8 ring-success/5">
          <Check className="size-7" aria-hidden="true" />
        </span>
        <div className="grid gap-2">
          <h1 className="font-display text-2xl font-medium tracking-[-0.03em]">Grazie{nome ? `, ${nome.trim()}` : ""}!</h1>
          <p className="text-sm text-balance text-muted-foreground">
            L'ordine <span className="font-mono text-foreground">{ORDINE}</span> è confermato. Ti abbiamo inviato i dettagli a{" "}
            <span className="font-medium text-foreground">{email}</span>.
          </p>
        </div>
        <dl className="grid gap-2 rounded-lg bg-muted/50 p-4 text-left text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Totale pagato</dt>
            <dd className="font-medium tabular-nums">{euro(totale)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Pagamento</dt>
            <dd>{metodo === "carta" ? "Carta" : metodo === "paypal" ? "PayPal" : "Bonifico (in attesa)"}</dd>
          </div>
          {metodo === "bonifico" && (
            <div className="grid gap-1 border-t pt-2">
              <dt className="text-muted-foreground">IBAN per il bonifico</dt>
              <dd className="font-mono text-[13px]">{formatIban(IBAN_VENDITORE)}</dd>
            </div>
          )}
        </dl>
        <Button variant="outline" onClick={onReset}>
          <ArrowLeft /> Torna al checkout
        </Button>
      </div>
    </div>
  )
}
