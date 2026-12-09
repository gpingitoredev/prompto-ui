import * as React from "react"
import { Building2, Check, Copy, Landmark, Printer, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/* ───────────────────────── Tipi ───────────────────────── */

export type InvoiceParty = {
  /** Ragione sociale o nome e cognome */
  name: string
  /** Partita IVA (senza prefisso IT) */
  vatNumber?: string
  /** Codice fiscale */
  taxCode?: string
  /** Indirizzo su una o più righe */
  address?: string | string[]
  /** Codice destinatario SDI (7 caratteri) */
  sdiCode?: string
  pec?: string
  email?: string
}

export type InvoiceLine = {
  description: string
  /** Testo secondario (periodo, riferimento ordine…) */
  detail?: string
  quantity: number
  /** Unità di misura, es. "ore", "pz" */
  unit?: string
  unitPrice: number
  /** Aliquota IVA in percentuale (22, 10, 5, 4, 0) */
  vatRate: number
  /** Sconto in percentuale sulla riga */
  discount?: number
  /** Natura dell'operazione per le righe a IVA 0 (es. "N2.2") */
  nature?: string
}

export type InvoiceStatus = "draft" | "issued" | "paid" | "overdue"

export type InvoiceWithholding = {
  /** Aliquota della ritenuta d'acconto, es. 20 */
  rate: number
  /** Percentuale dell'imponibile soggetta a ritenuta (default 100) */
  base?: number
  /** Tipo ritenuta FatturaPA (default "RT01") */
  type?: string
}

export type InvoiceSocialSecurity = {
  /** Aliquota della rivalsa/cassa previdenziale, es. 4 */
  rate: number
  /** Aliquota IVA applicata al contributo (default 22) */
  vatRate?: number
  /** Etichetta, es. "Rivalsa INPS 4%" */
  label?: string
}

export type InvoicePayment = {
  iban: string
  bank?: string
  /** Intestatario del conto */
  holder?: string
  /** Modalità FatturaPA (default "MP05" bonifico) */
  method?: string
  /** Condizioni testuali, es. "Bonifico a 30 giorni d.f." */
  terms?: string
}

export type InvoiceTotals = {
  /** Totale imponibile delle righe (scontate) */
  taxable: number
  /** Contributo cassa/rivalsa */
  socialSecurity: number
  /** Riepilogo IVA per aliquota (e natura) */
  vatSummary: { rate: number; nature?: string; taxable: number; tax: number }[]
  vat: number
  withholding: number
  stamp: number
  /** Totale documento (imponibile + cassa + IVA + bollo) */
  total: number
  /** Netto a pagare (totale − ritenuta) */
  due: number
}

export interface InvoicePreviewLabels {
  documentTitle: string
  number: (n: string) => string
  issueDate: string
  dueDate: string
  documentType: string
  seller: string
  buyer: string
  vatNumber: string
  taxCode: string
  sdiCode: string
  pec: string
  itemsCaption: string
  description: string
  quantity: string
  unitPrice: string
  discount: string
  vatRate: string
  amount: string
  vatSummary: string
  rate: string
  taxable: string
  tax: string
  exempt: (nature?: string) => string
  subtotal: string
  socialSecurity: (rate: number) => string
  vat: string
  stamp: string
  stampNote: string
  total: string
  withholding: (rate: number) => string
  due: string
  payment: string
  iban: string
  holder: string
  bank: string
  copy: string
  copied: string
  print: string
  notes: string
  status: Record<InvoiceStatus, string>
  stampVirtual: string
}

export const invoicePreviewLabelsIt: InvoicePreviewLabels = {
  documentTitle: "Fattura",
  number: (n) => `N. ${n}`,
  issueDate: "Data emissione",
  dueDate: "Scadenza",
  documentType: "Tipo documento",
  seller: "Cedente / prestatore",
  buyer: "Cessionario / committente",
  vatNumber: "P.IVA",
  taxCode: "C.F.",
  sdiCode: "Codice SDI",
  pec: "PEC",
  itemsCaption: "Dettaglio delle righe della fattura",
  description: "Descrizione",
  quantity: "Q.tà",
  unitPrice: "Prezzo unit.",
  discount: "Sconto",
  vatRate: "IVA",
  amount: "Importo",
  vatSummary: "Riepilogo IVA",
  rate: "Aliquota",
  taxable: "Imponibile",
  tax: "Imposta",
  exempt: (nature) => (nature ? `Esente ${nature}` : "Esente"),
  subtotal: "Imponibile",
  socialSecurity: (rate) => `Contributo cassa ${formatPercent(rate)}`,
  vat: "IVA",
  stamp: "Imposta di bollo",
  stampNote: "Assolta in modo virtuale ai sensi del D.M. 17/06/2014",
  total: "Totale documento",
  withholding: (rate) => `Ritenuta d'acconto ${formatPercent(rate)}`,
  due: "Netto a pagare",
  payment: "Pagamento",
  iban: "IBAN",
  holder: "Intestatario",
  bank: "Banca",
  copy: "Copia IBAN",
  copied: "IBAN copiato",
  print: "Stampa",
  notes: "Note",
  status: { draft: "Bozza", issued: "Emessa", paid: "Pagata", overdue: "Scaduta" },
  stampVirtual: "Bollo virtuale",
}

/* ───────────────────────── Calcoli ───────────────────────── */

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" })
const number = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 2 })

/** Formatta un importo in euro secondo la convenzione italiana (1.234,56 €). */
export function formatEuro(value: number) {
  return euro.format(value)
}

function formatPercent(value: number) {
  return `${number.format(value)}%`
}

/** Raggruppa l'IBAN a blocchi di 4 caratteri. */
export function formatInvoiceIban(iban: string) {
  return iban.replace(/\s+/g, "").toUpperCase().replace(/(.{4})/g, "$1 ").trim()
}

export function invoiceLineAmount(line: InvoiceLine) {
  return round2(line.quantity * line.unitPrice * (1 - (line.discount ?? 0) / 100))
}

/** Soglia oltre la quale le operazioni esenti richiedono la marca da bollo da 2 €. */
export const STAMP_DUTY_THRESHOLD = 77.47

/**
 * Calcola i totali di una fattura italiana: imponibile, cassa previdenziale, IVA per aliquota,
 * ritenuta d'acconto, bollo (automatico se `stamp` è "auto" e le operazioni esenti superano 77,47 €).
 */
export function computeInvoiceTotals({
  lines,
  socialSecurity,
  withholding,
  stamp = "auto",
}: {
  lines: InvoiceLine[]
  socialSecurity?: InvoiceSocialSecurity
  withholding?: InvoiceWithholding
  stamp?: boolean | number | "auto"
}): InvoiceTotals {
  const taxable = round2(lines.reduce((sum, l) => sum + invoiceLineAmount(l), 0))
  const groups = new Map<string, { rate: number; nature?: string; taxable: number }>()
  for (const l of lines) {
    const key = `${l.vatRate}|${l.vatRate === 0 ? l.nature ?? "" : ""}`
    const g = groups.get(key) ?? { rate: l.vatRate, nature: l.vatRate === 0 ? l.nature : undefined, taxable: 0 }
    g.taxable += invoiceLineAmount(l)
    groups.set(key, g)
  }
  const cassa = socialSecurity ? round2((taxable * socialSecurity.rate) / 100) : 0
  if (cassa) {
    const rate = socialSecurity?.vatRate ?? 22
    const key = `${rate}|`
    const g = groups.get(key) ?? { rate, taxable: 0 }
    g.taxable += cassa
    groups.set(key, g)
  }
  const vatSummary = [...groups.values()]
    .map((g) => ({ ...g, taxable: round2(g.taxable), tax: round2((g.taxable * g.rate) / 100) }))
    .sort((a, b) => b.rate - a.rate)
  const vat = round2(vatSummary.reduce((s, g) => s + g.tax, 0))
  const exemptTotal = vatSummary.filter((g) => g.rate === 0).reduce((s, g) => s + g.taxable, 0)
  const stampValue =
    typeof stamp === "number" ? stamp : stamp === true ? 2 : stamp === "auto" && exemptTotal > STAMP_DUTY_THRESHOLD ? 2 : 0
  const withholdingValue = withholding ? round2((((taxable + cassa) * (withholding.base ?? 100)) / 100) * (withholding.rate / 100)) : 0
  const total = round2(taxable + cassa + vat + stampValue)
  return { taxable, socialSecurity: cassa, vatSummary, vat, withholding: withholdingValue, stamp: stampValue, total, due: round2(total - withholdingValue) }
}

/* ───────────────────────── Stampa ───────────────────────── */

const PRINT_CSS = `
@media print{
  body[data-prompto-printing] *{visibility:hidden!important}
  body[data-prompto-printing] [data-prompto-print-root],body[data-prompto-printing] [data-prompto-print-root] *{visibility:visible!important}
  body[data-prompto-printing] [data-prompto-print-root]{position:absolute!important;inset:0 auto auto 0!important;width:100%!important;max-width:none!important;margin:0!important;box-shadow:none!important;border-radius:0!important;background:#fff!important;color:#111!important}
  [data-slot=invoice-preview]{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  @page{size:A4;margin:14mm}
}
@keyframes prompto-invoice-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
`

function printElement(node: HTMLElement | null) {
  if (!node) return
  node.setAttribute("data-prompto-print-root", "")
  document.body.setAttribute("data-prompto-printing", "")
  const cleanup = () => {
    node.removeAttribute("data-prompto-print-root")
    document.body.removeAttribute("data-prompto-printing")
    window.removeEventListener("afterprint", cleanup)
  }
  window.addEventListener("afterprint", cleanup)
  window.print()
  // Alcuni browser non emettono afterprint: pulizia di sicurezza
  window.setTimeout(cleanup, 1000)
}

/* ───────────────────────── Componente ───────────────────────── */

export interface InvoicePreviewProps extends Omit<React.ComponentProps<"article">, "children"> {
  /** Numero della fattura, es. "2026/0148" */
  number: string
  date: string | Date
  dueDate?: string | Date
  /** Tipo documento FatturaPA (default "TD01") */
  documentType?: string
  seller: InvoiceParty
  buyer: InvoiceParty
  lines: InvoiceLine[]
  socialSecurity?: InvoiceSocialSecurity
  withholding?: InvoiceWithholding
  /** Bollo: true = 2 €, numero = importo, "auto" = 2 € se le operazioni esenti superano 77,47 € (default "auto") */
  stamp?: boolean | number | "auto"
  payment?: InvoicePayment
  notes?: React.ReactNode
  status?: InvoiceStatus
  /** Logo o marchio del cedente, mostrato al posto del monogramma */
  logo?: React.ReactNode
  /** Mostra il pulsante Stampa (default true) */
  printable?: boolean
  /** Sostituisce la stampa predefinita (solo la fattura, formato A4) */
  onPrint?: () => void
  labels?: Partial<InvoicePreviewLabels>
}

const dateFmt = new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "long", year: "numeric" })
const fmtDate = (d: string | Date) => {
  const date = typeof d === "string" ? new Date(d) : d
  return Number.isNaN(date.getTime()) ? String(d) : dateFmt.format(date)
}

const statusTone: Record<InvoiceStatus, string> = {
  draft: "bg-muted text-muted-foreground ring-border",
  issued: "bg-brand/10 text-brand ring-brand/20 dark:bg-brand/15 dark:ring-brand/30",
  paid: "bg-success/10 text-[color-mix(in_oklch,var(--success)_85%,var(--foreground))] ring-success/25 dark:text-success",
  overdue: "bg-destructive/10 text-destructive ring-destructive/20",
}

export function InvoicePreview({
  number: invoiceNumber,
  date,
  dueDate,
  documentType = "TD01",
  seller,
  buyer,
  lines,
  socialSecurity,
  withholding,
  stamp = "auto",
  payment,
  notes,
  status,
  logo,
  printable = true,
  onPrint,
  labels: labelsProp,
  className,
  ref,
  ...props
}: InvoicePreviewProps) {
  const labels = { ...invoicePreviewLabelsIt, ...labelsProp }
  const rootRef = React.useRef<HTMLElement | null>(null)
  const totals = React.useMemo(() => computeInvoiceTotals({ lines, socialSecurity, withholding, stamp }), [lines, socialSecurity, withholding, stamp])
  const titleId = React.useId()
  const showDiscount = lines.some((l) => l.discount)

  const setRefs = (node: HTMLElement | null) => {
    rootRef.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) ref.current = node
  }

  return (
    <article
      ref={setRefs}
      data-slot="invoice-preview"
      aria-labelledby={titleId}
      className={cn(
        "relative w-full overflow-hidden rounded-2xl bg-card text-card-foreground",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_24px_48px_-24px_rgb(0_0_0/0.18)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        "motion-safe:animate-[prompto-invoice-in_320ms_cubic-bezier(0.2,0.8,0.2,1)]",
        className
      )}
      {...props}
    >
      <style href="prompto-invoice-preview" precedence="prompto">
        {PRINT_CSS}
      </style>
      {/* Filo di luce brand sul bordo superiore */}
      <div aria-hidden="true" className="h-1 bg-[linear-gradient(90deg,transparent,var(--brand)_20%,color-mix(in_oklch,var(--brand)_55%,white)_50%,var(--brand)_80%,transparent)] opacity-80" />

      <div className="grid gap-8 p-6 sm:p-8">
        {/* Intestazione */}
        <header className="flex flex-wrap items-start justify-between gap-6">
          <div className="flex min-w-0 items-center gap-3">
            {logo ?? (
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand font-display text-base font-bold text-brand-foreground bg-[linear-gradient(to_bottom,rgb(255_255_255/0.18),transparent)] shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_16px_-6px_var(--brand)]"
              >
                {initials(seller.name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-display text-[15px] font-semibold tracking-[-0.015em]">{seller.name}</p>
              {seller.vatNumber && (
                <p className="font-mono text-xs text-muted-foreground">
                  {labels.vatNumber} IT{seller.vatNumber}
                </p>
              )}
            </div>
          </div>

          <div className="grid justify-items-start gap-2 sm:justify-items-end sm:text-right">
            <div className="flex items-center gap-2.5">
              {status && (
                <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold ring-1 ring-inset", statusTone[status])}>
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                  {labels.status[status]}
                </span>
              )}
              <h2 id={titleId} className="font-display text-2xl font-bold tracking-[-0.03em] sm:text-[28px]">
                {labels.documentTitle}
              </h2>
            </div>
            <p className="font-mono text-sm font-medium text-foreground/80">{labels.number(invoiceNumber)}</p>
            <dl className="grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 text-[13px] sm:justify-end">
              <dt className="text-muted-foreground">{labels.issueDate}</dt>
              <dd className="font-medium tabular-nums">{fmtDate(date)}</dd>
              {dueDate && (
                <>
                  <dt className="text-muted-foreground">{labels.dueDate}</dt>
                  <dd className={cn("font-medium tabular-nums", status === "overdue" && "text-destructive")}>{fmtDate(dueDate)}</dd>
                </>
              )}
              <dt className="text-muted-foreground">{labels.documentType}</dt>
              <dd className="font-mono font-medium">{documentType}</dd>
            </dl>
          </div>
        </header>

        {/* Parti */}
        <div className="grid gap-3 sm:grid-cols-2">
          <PartyCard title={labels.seller} party={seller} labels={labels} icon={<Building2 />} />
          <PartyCard title={labels.buyer} party={buyer} labels={labels} icon={<UserRound />} highlight />
        </div>

        {/* Righe */}
        <div className="-mx-6 overflow-x-auto px-6 sm:-mx-8 sm:px-8">
          <table className="w-full min-w-[640px] border-separate border-spacing-0 text-sm">
            <caption className="sr-only">{labels.itemsCaption}</caption>
            <thead>
              <tr className="text-left text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                <th scope="col" className="rounded-l-lg bg-muted/60 py-2.5 pr-3 pl-3 font-semibold dark:bg-input/25">
                  {labels.description}
                </th>
                <th scope="col" className="bg-muted/60 px-3 py-2.5 text-right font-semibold dark:bg-input/25">
                  {labels.quantity}
                </th>
                <th scope="col" className="bg-muted/60 px-3 py-2.5 text-right font-semibold dark:bg-input/25">
                  {labels.unitPrice}
                </th>
                {showDiscount && (
                  <th scope="col" className="bg-muted/60 px-3 py-2.5 text-right font-semibold dark:bg-input/25">
                    {labels.discount}
                  </th>
                )}
                <th scope="col" className="bg-muted/60 px-3 py-2.5 text-right font-semibold dark:bg-input/25">
                  {labels.vatRate}
                </th>
                <th scope="col" className="rounded-r-lg bg-muted/60 py-2.5 pr-3 pl-3 text-right font-semibold dark:bg-input/25">
                  {labels.amount}
                </th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, i) => (
                <tr key={i} className="group/row align-top">
                  <td className="border-b border-border/70 py-3 pr-3 pl-3 group-last/row:border-b-0">
                    <p className="font-medium text-foreground">{line.description}</p>
                    {line.detail && <p className="mt-0.5 text-[13px] text-muted-foreground">{line.detail}</p>}
                  </td>
                  <td className="border-b border-border/70 px-3 py-3 text-right whitespace-nowrap tabular-nums group-last/row:border-b-0">
                    {number.format(line.quantity)}
                    {line.unit && <span className="ml-1 text-muted-foreground">{line.unit}</span>}
                  </td>
                  <td className="border-b border-border/70 px-3 py-3 text-right whitespace-nowrap tabular-nums group-last/row:border-b-0">
                    {formatEuro(line.unitPrice)}
                  </td>
                  {showDiscount && (
                    <td className="border-b border-border/70 px-3 py-3 text-right whitespace-nowrap tabular-nums text-muted-foreground group-last/row:border-b-0">
                      {line.discount ? `−${formatPercent(line.discount)}` : "—"}
                    </td>
                  )}
                  <td className="border-b border-border/70 px-3 py-3 text-right whitespace-nowrap group-last/row:border-b-0">
                    <span className="inline-flex h-5 items-center rounded-full bg-muted px-2 font-mono text-[11px] font-medium text-foreground/80 ring-1 ring-border ring-inset dark:bg-input/40">
                      {line.vatRate === 0 ? (line.nature ?? "0%") : formatPercent(line.vatRate)}
                    </span>
                  </td>
                  <td className="border-b border-border/70 py-3 pr-3 pl-3 text-right font-medium whitespace-nowrap tabular-nums group-last/row:border-b-0">
                    {formatEuro(invoiceLineAmount(line))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Riepilogo */}
        <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,22rem)]">
          <div className="grid content-start gap-6">
            <section aria-label={labels.vatSummary} className="grid gap-2">
              <h3 className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{labels.vatSummary}</h3>
              <table className="w-full text-[13px]">
                <thead className="sr-only">
                  <tr>
                    <th scope="col">{labels.rate}</th>
                    <th scope="col">{labels.taxable}</th>
                    <th scope="col">{labels.tax}</th>
                  </tr>
                </thead>
                <tbody>
                  {totals.vatSummary.map((g) => (
                    <tr key={`${g.rate}-${g.nature ?? ""}`} className="border-b border-dashed border-border/80 last:border-0">
                      <td className="py-1.5 pr-3">
                        {g.rate === 0 ? labels.exempt(g.nature) : `${labels.vat} ${formatPercent(g.rate)}`}
                      </td>
                      <td className="py-1.5 pr-3 text-right text-muted-foreground tabular-nums">{formatEuro(g.taxable)}</td>
                      <td className="py-1.5 text-right font-medium tabular-nums">{formatEuro(g.tax)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {payment && <PaymentBox payment={payment} labels={labels} />}

            {(notes || totals.stamp > 0) && (
              <section className="grid gap-1.5 text-[13px] leading-relaxed text-muted-foreground">
                <h3 className="text-[11px] font-semibold tracking-[0.06em] uppercase">{labels.notes}</h3>
                {notes && <div className="text-pretty">{notes}</div>}
                {totals.stamp > 0 && <p>{labels.stampNote}</p>}
              </section>
            )}
          </div>

          <dl
            className={cn(
              "grid h-fit gap-2.5 rounded-xl bg-muted/45 p-4 text-sm sm:p-5 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20 dark:shadow-[inset_0_0_0_1px_var(--input)]"
            )}
          >
            <TotalRow label={labels.subtotal} value={totals.taxable} />
            {totals.socialSecurity > 0 && socialSecurity && (
              <TotalRow label={socialSecurity.label ?? labels.socialSecurity(socialSecurity.rate)} value={totals.socialSecurity} />
            )}
            <TotalRow label={labels.vat} value={totals.vat} />
            {totals.stamp > 0 && <TotalRow label={labels.stamp} value={totals.stamp} />}
            <div className="my-1 h-px bg-border" />
            <TotalRow label={labels.total} value={totals.total} strong />
            {totals.withholding > 0 && withholding && (
              <TotalRow label={labels.withholding(withholding.rate)} value={-totals.withholding} muted />
            )}
            <div
              className={cn(
                "mt-2 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 rounded-[10px] bg-card px-3.5 py-3 sm:px-4",
                "shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_28%,var(--border)),0_8px_24px_-12px_color-mix(in_oklch,var(--brand)_45%,transparent)]",
                "dark:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_40%,transparent),inset_0_1px_0_rgb(255_255_255/0.05)]"
              )}
            >
              <dt className="text-[13px] font-semibold whitespace-nowrap text-brand">{labels.due}</dt>
              <dd className="font-display text-xl font-bold tracking-[-0.03em] whitespace-nowrap tabular-nums sm:text-2xl">{formatEuro(totals.due)}</dd>
            </div>
          </dl>
        </div>

        {printable && (
          <footer className="flex justify-end print:hidden">
            <Button variant="outline" size="sm" onClick={() => (onPrint ? onPrint() : printElement(rootRef.current))}>
              <Printer /> {labels.print}
            </Button>
          </footer>
        )}
      </div>
    </article>
  )
}

/* ───────────────────────── Parti interne ───────────────────────── */

function initials(name: string) {
  return name
    .replace(/\b(s\.?r\.?l\.?s?|s\.?p\.?a\.?|s\.?n\.?c\.?|s\.?a\.?s\.?)\b/gi, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("")
}

function PartyCard({
  title,
  party,
  labels,
  icon,
  highlight,
}: {
  title: string
  party: InvoiceParty
  labels: InvoicePreviewLabels
  icon: React.ReactNode
  highlight?: boolean
}) {
  const address = Array.isArray(party.address) ? party.address : party.address ? [party.address] : []
  return (
    <section
      aria-label={title}
      className={cn(
        "grid content-start gap-2 rounded-xl p-4 text-[13px]",
        highlight
          ? "bg-brand/[0.04] shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_18%,var(--border))] dark:bg-brand/[0.07]"
          : "bg-muted/45 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20"
      )}
    >
      <h3 className={cn("flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.06em] uppercase [&_svg]:size-3.5", highlight ? "text-brand" : "text-muted-foreground")}>
        <span aria-hidden="true">{icon}</span>
        {title}
      </h3>
      <p className="font-display text-[15px] font-semibold tracking-[-0.015em] text-foreground">{party.name}</p>
      {address.length > 0 && (
        <address className="leading-relaxed text-muted-foreground not-italic">
          {address.map((l, i) => (
            <span key={i} className="block">
              {l}
            </span>
          ))}
        </address>
      )}
      <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        {party.vatNumber && <Field term={labels.vatNumber} value={`IT${party.vatNumber}`} mono />}
        {party.taxCode && <Field term={labels.taxCode} value={party.taxCode} mono />}
        {party.sdiCode && <Field term={labels.sdiCode} value={party.sdiCode} mono />}
        {party.pec && <Field term={labels.pec} value={party.pec} />}
      </dl>
    </section>
  )
}

function Field({ term, value, mono }: { term: string; value: string; mono?: boolean }) {
  return (
    <>
      <dt className="text-muted-foreground">{term}</dt>
      <dd className={cn("min-w-0 font-medium [overflow-wrap:anywhere] text-foreground", mono && "font-mono text-[12.5px] tracking-tight")}>{value}</dd>
    </>
  )
}

function TotalRow({ label, value, strong, muted }: { label: string; value: number; strong?: boolean; muted?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className={cn("text-muted-foreground", strong && "font-semibold text-foreground")}>{label}</dt>
      <dd className={cn("whitespace-nowrap tabular-nums", strong ? "font-display text-base font-semibold tracking-[-0.01em]" : "font-medium", muted && "text-muted-foreground")}>
        {formatEuro(value)}
      </dd>
    </div>
  )
}

function PaymentBox({ payment, labels }: { payment: InvoicePayment; labels: InvoicePreviewLabels }) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(t)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(payment.iban.replace(/\s+/g, "").toUpperCase())
      setCopied(true)
    } catch {
      /* appunti non disponibili */
    }
  }

  return (
    <section aria-label={labels.payment} className="grid gap-2">
      <h3 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
        <Landmark aria-hidden="true" className="size-3.5" />
        {labels.payment}
        {payment.method && <span className="font-mono tracking-normal normal-case">· {payment.method}</span>}
      </h3>
      <div className="grid gap-2 rounded-xl bg-muted/45 p-4 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20 dark:shadow-[inset_0_0_0_1px_var(--input)]">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground">{labels.iban}</p>
            <p className="font-mono text-[13.5px] font-medium tracking-[0.02em] [overflow-wrap:anywhere] text-foreground">{formatInvoiceIban(payment.iban)}</p>
          </div>
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? labels.copied : labels.copy}
            title={copied ? labels.copied : labels.copy}
            className={cn(
              "grid size-8 shrink-0 cursor-pointer place-items-center rounded-[9px] bg-card text-muted-foreground outline-none print:hidden",
              "shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] transition-[color,box-shadow,transform] duration-150 hover:text-foreground motion-safe:active:scale-[0.94]",
              "focus-visible:ring-4 focus-visible:ring-brand/25 dark:bg-input/30 dark:shadow-[inset_0_0_0_1px_var(--input)]",
              copied && "text-success"
            )}
          >
            {copied ? <Check className="size-4 motion-safe:animate-in" /> : <Copy className="size-4" />}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? labels.copied : ""}
          </span>
        </div>
        {(payment.holder || payment.bank || payment.terms) && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-[13px]">
            {payment.holder && <Field term={labels.holder} value={payment.holder} />}
            {payment.bank && <Field term={labels.bank} value={payment.bank} />}
          </dl>
        )}
        {payment.terms && <p className="text-[13px] text-muted-foreground">{payment.terms}</p>}
      </div>
    </section>
  )
}
