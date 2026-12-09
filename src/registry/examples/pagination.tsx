import { useState } from "react"
import {
  getPaginationRange,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

const TOTALE = 12
const ORDINI = 236
const PER_PAGINA = 20

export default function PaginationDemo() {
  const [pagina, setPagina] = useState(6)
  const [paginaPill, setPaginaPill] = useState(1)
  const da = (paginaPill - 1) * PER_PAGINA + 1
  const a = Math.min(paginaPill * PER_PAGINA, ORDINI)
  const totPill = Math.ceil(ORDINI / PER_PAGINA)

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-10">
      <div className="flex flex-col items-center gap-3">
        <Pagination>
          <PaginationContent className="gap-0 sm:gap-1 max-sm:[&_[data-slot=pagination-ellipsis]]:w-6 max-sm:[&_[data-slot=pagination-link]]:size-8">
            <PaginationItem>
              <PaginationPrevious disabled={pagina === 1} onClick={() => setPagina((p) => Math.max(1, p - 1))} />
            </PaginationItem>
            {getPaginationRange(pagina, TOTALE).map((p, i) =>
              p === "ellipsis" ? (
                <PaginationItem key={`e${i}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={p}>
                  <PaginationLink isActive={p === pagina} onClick={() => setPagina(p)} aria-label={`Pagina ${p}`}>
                    {p}
                  </PaginationLink>
                </PaginationItem>
              )
            )}
            <PaginationItem>
              <PaginationNext disabled={pagina === TOTALE} onClick={() => setPagina((p) => Math.min(TOTALE, p + 1))} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
        <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
          Pagina <span className="font-semibold text-foreground">{pagina}</span> di {TOTALE}
        </p>
      </div>

      <div className="flex w-full flex-col items-center justify-between gap-3 rounded-2xl bg-card px-4 py-3 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] sm:flex-row dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
          Ordini <span className="font-semibold text-foreground">{da}–{a}</span> di {ORDINI}
        </p>
        <Pagination aria-label="Pagine degli ordini" className="mx-0 w-auto">
          <PaginationContent variant="pill">
            <PaginationItem>
              <PaginationPrevious disabled={paginaPill === 1} onClick={() => setPaginaPill((p) => Math.max(1, p - 1))} size="icon-sm" className="px-0 sm:px-0 [&>span]:hidden" />
            </PaginationItem>
            {getPaginationRange(paginaPill, totPill, 0).map((p, i) =>
              p === "ellipsis" ? (
                <PaginationItem key={`e${i}`}>
                  <PaginationEllipsis className="size-8" />
                </PaginationItem>
              ) : (
                <PaginationItem key={p}>
                  <PaginationLink size="icon-sm" isActive={p === paginaPill} onClick={() => setPaginaPill(p)} aria-label={`Pagina ${p}`}>
                    {p}
                  </PaginationLink>
                </PaginationItem>
              )
            )}
            <PaginationItem>
              <PaginationNext disabled={paginaPill === totPill} onClick={() => setPaginaPill((p) => Math.min(totPill, p + 1))} size="icon-sm" className="px-0 sm:px-0 [&>span]:hidden" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  )
}
