import { DiffViewer } from "@/components/ui/diff-viewer"

const before = `import { formatPrice } from "./format"

export function cartTotal(items: CartItem[]) {
  let total = 0
  for (const item of items) {
    total += item.price * item.qty
  }
  return formatPrice(total)
}

export function shipping(total: number) {
  return total > 50 ? 0 : 4.9
}

export const VAT = 0.22`

const after = `import { formatPrice } from "./format"

export function cartTotal(items: CartItem[], vat = VAT) {
  const net = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  return formatPrice(net * (1 + vat))
}

export function shipping(total: number) {
  return total > 50 ? 0 : 4.9
}

export const VAT = 0.22`

const textBefore = `Gentile cliente,
la sua richiesta è stata presa in carico e riceverà una risposta entro 5 giorni lavorativi.
Cordiali saluti`

const textAfter = `Gentile Maria,
la sua richiesta è stata presa in carico e riceverà una risposta entro 48 ore.
Per urgenze può scriverci in chat.
Cordiali saluti`

export default function DiffViewerDemo() {
  return (
    <div className="flex w-full max-w-3xl flex-col gap-5">
      <DiffViewer title="src/cart/totals.ts" oldValue={before} newValue={after} contextLines={2} onAccept={() => {}} onReject={() => {}} />
      <DiffViewer
        title="Risposta al cliente"
        variant="text"
        oldValue={textBefore}
        newValue={textAfter}
        defaultView="split"
        contextLines={-1}
        defaultStatus="accepted"
        onAccept={() => {}}
        onReject={() => {}}
      />
    </div>
  )
}
