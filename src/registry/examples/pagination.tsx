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

export default function PaginationDemo() {
  const [pagina, setPagina] = useState(6)
  return (
    <div className="flex flex-col items-center gap-4">
      <Pagination>
        <PaginationContent>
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
        Pagina {pagina} di {TOTALE}
      </p>
    </div>
  )
}
