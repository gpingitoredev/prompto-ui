import { useState } from "react"
import { InvoicePreview, type InvoiceLine, type InvoiceStatus } from "@/components/ui/invoice-preview"

const lines: InvoiceLine[] = [
  { description: "Progettazione interfaccia web", detail: "Design system e 12 schermate · ottobre 2026", quantity: 32, unit: "ore", unitPrice: 65, vatRate: 22 },
  { description: "Sviluppo componenti React", detail: "Area clienti e pannello amministrazione", quantity: 48, unit: "ore", unitPrice: 60, vatRate: 22, discount: 10 },
  { description: "Hosting gestito annuale", quantity: 1, unitPrice: 240, vatRate: 22 },
  { description: "Corso di formazione al personale", detail: "Operazione esente art. 10 DPR 633/72", quantity: 1, unitPrice: 450, vatRate: 0, nature: "N4" },
]

const statuses: { value: InvoiceStatus; label: string }[] = [
  { value: "issued", label: "Emessa" },
  { value: "paid", label: "Pagata" },
  { value: "overdue", label: "Scaduta" },
]

export default function InvoicePreviewDemo() {
  const [status, setStatus] = useState<InvoiceStatus>("issued")
  return (
    <div className="grid w-full max-w-4xl gap-3">
      <div role="radiogroup" aria-label="Stato della fattura" className="flex w-fit gap-1 rounded-full bg-muted/60 p-1 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25">
        {statuses.map((s) => (
          <button
            key={s.value}
            type="button"
            role="radio"
            aria-checked={status === s.value}
            onClick={() => setStatus(s.value)}
            className="h-7 cursor-pointer rounded-full px-3 text-xs font-semibold text-muted-foreground outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 aria-checked:bg-card aria-checked:text-foreground aria-checked:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:aria-checked:bg-input/60"
          >
            {s.label}
          </button>
        ))}
      </div>
      <InvoicePreview
        number="2026/0148"
        date="2026-11-28"
        dueDate="2026-12-28"
        status={status}
        seller={{
          name: "Studio Lumen S.r.l.",
          vatNumber: "07643520567",
          taxCode: "07643520567",
          address: ["Via Paolo Sarpi 12", "20154 Milano (MI)"],
          pec: "amministrazione@pec.studiolumen.it",
        }}
        buyer={{
          name: "Ferrari Arredamenti S.p.A.",
          vatNumber: "01234560987",
          taxCode: "01234560987",
          address: ["Corso Vittorio Emanuele II 84", "10121 Torino (TO)"],
          sdiCode: "M5UXCR1",
        }}
        lines={lines}
        socialSecurity={{ rate: 4, label: "Rivalsa INPS 4%" }}
        withholding={{ rate: 20 }}
        payment={{
          iban: "IT60X0542811101000000123456",
          bank: "Banca Popolare di Milano",
          holder: "Studio Lumen S.r.l.",
          method: "MP05",
          terms: "Bonifico bancario a 30 giorni data fattura.",
        }}
        notes="Riferimento ordine n. 4512 del 02/10/2026. Contributo previdenziale ai sensi dell'art. 1 c. 212 L. 662/96."
      />
    </div>
  )
}
