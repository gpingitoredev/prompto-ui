import * as React from "react"
import { ArrowDown, ArrowUp, ChevronsUpDown, Check, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Search, SearchX, Settings2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type SortValue = string | number | Date | boolean | null | undefined
type SortDirection = "asc" | "desc"

export interface DataTableColumn<T> {
  /** Identificativo univoco della colonna. */
  id: string
  /** Contenuto dell'intestazione. */
  header: React.ReactNode
  /** Nome leggibile mostrato nel menu "Colonne" (default: header se stringa, altrimenti id). */
  label?: string
  /** Valore grezzo usato per ordinamento e ricerca. */
  accessor?: (row: T) => SortValue
  /** Rendering personalizzato della cella (default: valore dell'accessor). */
  cell?: (row: T) => React.ReactNode
  /** Abilita l'ordinamento cliccando l'intestazione (richiede accessor). */
  sortable?: boolean
  /** Includi la colonna nella ricerca testuale (default: true se ha accessor). */
  searchable?: boolean
  /** Consenti di nascondere la colonna dal menu "Colonne" (default: true). */
  hideable?: boolean
  /** Nascosta all'avvio. */
  defaultHidden?: boolean
  align?: "left" | "center" | "right"
  className?: string
  headerClassName?: string
}

export interface DataTableProps<T> extends Omit<React.ComponentProps<"div">, "children"> {
  data: T[]
  columns: DataTableColumn<T>[]
  getRowId: (row: T) => string
  /** Mostra la colonna di selezione con checkbox. Default: true. */
  selectable?: boolean
  selectedIds?: string[]
  onSelectionChange?: (ids: string[]) => void
  searchPlaceholder?: string
  pageSize?: number
  pageSizeOptions?: number[]
  initialSort?: { id: string; direction: SortDirection }
  /** Contenuto extra nella toolbar (es. bottoni azione). */
  toolbar?: React.ReactNode
  /** Contenuto mostrato quando non ci sono risultati. */
  emptyState?: React.ReactNode
  /** Etichetta accessibile della tabella. */
  label?: string
}

const collator = new Intl.Collator("it", { numeric: true, sensitivity: "base" })
const nf = new Intl.NumberFormat("it-IT")
const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("it")

function compare(a: SortValue, b: SortValue) {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  if (typeof a === "number" && typeof b === "number") return a - b
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b)
  return collator.compare(String(a), String(b))
}

function toText(v: SortValue) {
  if (v == null) return ""
  if (v instanceof Date) return v.toLocaleDateString("it-IT")
  return String(v)
}

const alignClass = { left: "text-left", center: "text-center", right: "text-right" } as const

export function DataTable<T>({
  data,
  columns,
  getRowId,
  selectable = true,
  selectedIds,
  onSelectionChange,
  searchPlaceholder = "Cerca…",
  pageSize: initialPageSize = 10,
  pageSizeOptions = [5, 10, 20, 50],
  initialSort,
  toolbar,
  emptyState,
  label = "Tabella dati",
  className,
  ...props
}: DataTableProps<T>) {
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<{ id: string; direction: SortDirection } | null>(initialSort ?? null)
  const [hidden, setHidden] = React.useState<Set<string>>(() => new Set(columns.filter((c) => c.defaultHidden).map((c) => c.id)))
  const [page, setPage] = React.useState(0)
  const [pageSize, setPageSize] = React.useState(initialPageSize)
  const [innerSelected, setInnerSelected] = React.useState<Set<string>>(new Set())
  const selected = React.useMemo(() => (selectedIds ? new Set(selectedIds) : innerSelected), [selectedIds, innerSelected])
  const searchId = React.useId()

  const setSelected = (next: Set<string>) => {
    if (!selectedIds) setInnerSelected(next)
    onSelectionChange?.([...next])
  }

  const visibleColumns = columns.filter((c) => !hidden.has(c.id))

  const filtered = React.useMemo(() => {
    const q = normalize(query.trim())
    if (!q) return data
    const searchCols = columns.filter((c) => c.accessor && c.searchable !== false)
    return data.filter((row) => searchCols.some((c) => normalize(toText(c.accessor!(row))).includes(q)))
  }, [data, columns, query])

  const sorted = React.useMemo(() => {
    const col = sort && columns.find((c) => c.id === sort.id)
    if (!col?.accessor) return filtered
    const dir = sort!.direction === "asc" ? 1 : -1
    return [...filtered].sort((a, b) => compare(col.accessor!(a), col.accessor!(b)) * dir)
  }, [filtered, sort, columns])

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, pageCount - 1)
  const rows = sorted.slice(currentPage * pageSize, currentPage * pageSize + pageSize)
  const pageIds = rows.map(getRowId)
  const selectedOnPage = pageIds.filter((id) => selected.has(id)).length
  const allOnPage = rows.length > 0 && selectedOnPage === rows.length
  const someOnPage = selectedOnPage > 0 && !allOnPage

  const toggleSort = (id: string) => {
    setSort((s) => (s?.id !== id ? { id, direction: "asc" } : s.direction === "asc" ? { id, direction: "desc" } : null))
  }

  const togglePage = () => {
    const next = new Set(selected)
    if (allOnPage) pageIds.forEach((id) => next.delete(id))
    else pageIds.forEach((id) => next.add(id))
    setSelected(next)
  }

  const toggleRow = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  const colSpan = visibleColumns.length + (selectable ? 1 : 0)

  return (
    <div data-slot="data-table" className={cn("flex w-full flex-col gap-4", className)} {...props}>
      <style href="prompto-data-table" precedence="prompto">{`
@keyframes prompto-dt-menu { from { opacity: 0; transform: translateY(-4px) scale(.98) } to { opacity: 1; transform: none } }
@keyframes prompto-dt-chip { from { opacity: 0; transform: translateX(-4px) } to { opacity: 1; transform: none } }
`}</style>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:max-w-xs">
          <label htmlFor={searchId} className="sr-only">
            {searchPlaceholder}
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(0)
            }}
            placeholder={searchPlaceholder}
            className="pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                setPage(0)
              }}
              aria-label="Cancella ricerca"
              className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground motion-safe:active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-brand/25"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
        <div className="ml-auto flex items-center gap-2">
          {toolbar}
          <ColumnMenu
            columns={columns}
            hidden={hidden}
            onToggle={(id) =>
              setHidden((h) => {
                const next = new Set(h)
                if (next.has(id)) next.delete(id)
                else if (columns.length - next.size > 1) next.add(id)
                return next
              })
            }
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <Table aria-label={label}>
          <TableHeader className="bg-muted/45 dark:bg-input/15">
            <TableRow className="hover:bg-transparent">
              {selectable && (
                <TableHead className="w-10 pl-4">
                  <IndeterminateCheckbox
                    checked={allOnPage}
                    indeterminate={someOnPage}
                    onChange={togglePage}
                    disabled={rows.length === 0}
                    aria-label="Seleziona tutte le righe della pagina"
                  />
                </TableHead>
              )}
              {visibleColumns.map((col, i) => {
                const active = sort?.id === col.id ? sort.direction : null
                const align = col.align ?? "left"
                return (
                  <TableHead
                    key={col.id}
                    aria-sort={col.sortable ? (active === "asc" ? "ascending" : active === "desc" ? "descending" : "none") : undefined}
                    className={cn(alignClass[align], !selectable && i === 0 && "pl-4", i === visibleColumns.length - 1 && "pr-4", col.headerClassName)}
                  >
                    {col.sortable && col.accessor ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleSort(col.id)}
                        className={cn(
                          "h-7 gap-1.5 rounded-[8px] px-2 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase motion-safe:active:scale-[0.97]",
                          "data-[active=true]:text-foreground data-[active=true]:[&_svg]:text-brand",
                          align === "right" ? "-mr-2" : "-ml-2",
                          align === "right" && "flex-row-reverse"
                        )}
                        data-active={active !== null}
                      >
                        {col.header}
                        {active === "asc" ? (
                          <ArrowUp className="size-3.5" />
                        ) : active === "desc" ? (
                          <ArrowDown className="size-3.5" />
                        ) : (
                          <ChevronsUpDown className="size-3.5 text-muted-foreground/70" />
                        )}
                      </Button>
                    ) : (
                      col.header
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.map((row) => {
                const id = getRowId(row)
                const isSelected = selected.has(id)
                return (
                  <TableRow key={id} data-state={isSelected ? "selected" : undefined} aria-selected={selectable ? isSelected : undefined}>
                    {selectable && (
                      <TableCell className="w-10 pl-4">
                        <Checkbox checked={isSelected} onChange={() => toggleRow(id)} aria-label="Seleziona riga" />
                      </TableCell>
                    )}
                    {visibleColumns.map((col, i) => (
                      <TableCell
                        key={col.id}
                        className={cn(
                          "h-12",
                          alignClass[col.align ?? "left"],
                          !selectable && i === 0 && "pl-4",
                          i === visibleColumns.length - 1 && "pr-4",
                          col.className
                        )}
                      >
                        {col.cell ? col.cell(row) : toText(col.accessor?.(row))}
                      </TableCell>
                    ))}
                  </TableRow>
                )
              })
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={colSpan} className="h-44 text-center whitespace-normal text-muted-foreground">
                  {emptyState ?? (
                    <div className="flex flex-col items-center gap-3">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-muted/70 text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/30">
                        <SearchX className="size-[18px]" aria-hidden="true" />
                      </span>
                      <div className="grid gap-1">
                        <p className="font-display text-sm font-semibold tracking-[-0.01em] text-foreground">
                          {query ? "Nessun risultato" : "Nessun dato da mostrare"}
                        </p>
                        {query && <p className="text-[13px]">Nessuna riga corrisponde a “{query}”.</p>}
                      </div>
                      {query && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setQuery("")
                            setPage(0)
                          }}
                        >
                          Cancella ricerca
                        </Button>
                      )}
                    </div>
                  )}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col-reverse gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-h-7 items-center gap-2">
          <p className="text-muted-foreground tabular-nums" aria-live="polite">
            {selectable
              ? `${nf.format(selected.size)} di ${nf.format(sorted.length)} ${sorted.length === 1 ? "riga selezionata" : "righe selezionate"}`
              : `${nf.format(sorted.length)} ${sorted.length === 1 ? "risultato" : "risultati"}`}
          </p>
          {selectable && selected.size > 0 && (
            <button
              type="button"
              onClick={() => setSelected(new Set())}
              className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full bg-brand/10 px-2.5 text-xs font-semibold text-brand ring-1 ring-brand/20 ring-inset outline-none transition-[background-color,transform] duration-150 hover:bg-brand/15 focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:animate-[prompto-dt-chip_200ms_ease-out] motion-safe:active:scale-[0.97] dark:bg-brand/15"
            >
              <X className="size-3" aria-hidden="true" /> Deseleziona
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-2">
            <label htmlFor={`${searchId}-size`} className="font-medium">
              Righe per pagina
            </label>
            <select
              id={`${searchId}-size`}
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value))
                setPage(0)
              }}
              className="h-8 cursor-pointer rounded-[9px] border-0 bg-muted/55 px-2.5 text-sm font-medium shadow-[inset_0_0_0_1px_var(--border)] outline-none transition-[background-color,box-shadow] duration-150 hover:bg-muted/80 focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] [&>option]:bg-popover [&>option]:text-popover-foreground"
            >
              {pageSizeOptions.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <p className="font-medium tabular-nums">
            Pagina {nf.format(currentPage + 1)} di {nf.format(pageCount)}
          </p>
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="icon-sm" className="hidden lg:inline-flex" onClick={() => setPage(0)} disabled={currentPage === 0} aria-label="Prima pagina">
              <ChevronsLeft />
            </Button>
            <Button variant="outline" size="icon-sm" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 0} aria-label="Pagina precedente">
              <ChevronLeft />
            </Button>
            <Button variant="outline" size="icon-sm" onClick={() => setPage(currentPage + 1)} disabled={currentPage >= pageCount - 1} aria-label="Pagina successiva">
              <ChevronRight />
            </Button>
            <Button variant="outline" size="icon-sm" className="hidden lg:inline-flex" onClick={() => setPage(pageCount - 1)} disabled={currentPage >= pageCount - 1} aria-label="Ultima pagina">
              <ChevronsRight />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function IndeterminateCheckbox({ indeterminate, ...props }: React.ComponentProps<typeof Checkbox> & { indeterminate?: boolean }) {
  return (
    <Checkbox
      ref={(el: HTMLInputElement | null) => {
        if (el) el.indeterminate = !!indeterminate
      }}
      aria-checked={indeterminate ? "mixed" : props.checked}
      className={cn(
        "[&>input:indeterminate]:bg-brand [&>input:indeterminate]:shadow-[inset_0_0_0_1px_var(--brand),inset_0_1px_0_rgb(255_255_255/0.2),0_2px_8px_-2px_var(--brand)]",
        "has-[input:indeterminate]:after:pointer-events-none has-[input:indeterminate]:after:absolute has-[input:indeterminate]:after:inset-x-[4px] has-[input:indeterminate]:after:top-1/2 has-[input:indeterminate]:after:h-[2px] has-[input:indeterminate]:after:-translate-y-1/2 has-[input:indeterminate]:after:rounded-full has-[input:indeterminate]:after:bg-brand-foreground"
      )}
      {...props}
    />
  )
}

function ColumnMenu<T>({ columns, hidden, onToggle }: { columns: DataTableColumn<T>[]; hidden: Set<string>; onToggle: (id: string) => void }) {
  const [open, setOpen] = React.useState(false)
  const root = React.useRef<HTMLDivElement>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const menuId = React.useId()
  const items = columns.filter((c) => c.hideable !== false)

  React.useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onDown)
    root.current?.querySelector<HTMLElement>("[role=menuitemcheckbox]")?.focus()
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open])

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const list = Array.from(root.current?.querySelectorAll<HTMLElement>("[role=menuitemcheckbox]") ?? [])
    const i = list.indexOf(document.activeElement as HTMLElement)
    if (e.key === "Escape") {
      e.preventDefault()
      setOpen(false)
      trigger.current?.focus()
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      list[(i + 1) % list.length]?.focus()
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      list[(i - 1 + list.length) % list.length]?.focus()
    } else if (e.key === "Home") {
      e.preventDefault()
      list[0]?.focus()
    } else if (e.key === "End") {
      e.preventDefault()
      list[list.length - 1]?.focus()
    } else if (e.key === "Tab") {
      setOpen(false)
    }
  }

  if (!items.length) return null

  return (
    <div ref={root} className="relative" onKeyDown={onKeyDown}>
      <Button
        ref={trigger}
        variant="outline"
        size="sm"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault()
            setOpen(true)
          }
        }}
      >
        <Settings2 />
        <span className="hidden sm:inline">Colonne</span>
      </Button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Colonne visibili"
          className="absolute top-full right-0 z-50 mt-1.5 min-w-44 origin-top-right rounded-xl motion-safe:animate-[prompto-dt-menu_160ms_cubic-bezier(0.2,0.8,0.2,1)] bg-popover p-1.5 text-popover-foreground shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_12px_32px_-12px_rgb(0_0_0/0.18)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_12px_32px_-12px_rgb(0_0_0/0.5)]"
        >
          <p className="px-2 pt-1.5 pb-1 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Mostra colonne</p>
          <div className="-mx-1.5 my-1.5 h-px bg-border/70" role="none" />
          {items.map((c) => {
            const checked = !hidden.has(c.id)
            return (
              <button
                key={c.id}
                type="button"
                role="menuitemcheckbox"
                aria-checked={checked}
                tabIndex={-1}
                onClick={() => onToggle(c.id)}
                className="relative flex w-full cursor-pointer items-center gap-2 rounded-lg py-1.5 pr-2 pl-8 text-left text-sm outline-none transition-colors duration-150 select-none hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground"
              >
                <span className="absolute left-2 flex size-4 items-center justify-center" aria-hidden="true">
                  <Check className={cn("size-4 text-brand transition-[opacity,transform] duration-150 motion-reduce:transition-none", checked ? "scale-100 opacity-100" : "scale-75 opacity-0")} />
                </span>
                {c.label ?? (typeof c.header === "string" ? c.header : c.id)}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
