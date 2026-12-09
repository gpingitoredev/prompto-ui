import * as React from "react"
import { Check, ChevronsUpDown, Columns2, FileDiff, Rows3, Undo2, X } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Algoritmo di diff ───────────────── */

type Op<T> = { type: "equal" | "remove" | "add"; value: T }

/** Diff LCS generico (O(n·m), con taglio di prefisso e suffisso comuni). */
function diffSequences<T>(a: T[], b: T[], eq: (x: T, y: T) => boolean = (x, y) => x === y): Op<T>[] {
  let start = 0
  while (start < a.length && start < b.length && eq(a[start], b[start])) start++
  let endA = a.length
  let endB = b.length
  while (endA > start && endB > start && eq(a[endA - 1], b[endB - 1])) {
    endA--
    endB--
  }
  const A = a.slice(start, endA)
  const B = b.slice(start, endB)
  const n = A.length
  const m = B.length
  const mid: Op<T>[] = []
  if (n * m > 4_000_000) {
    // Troppo grande: tutto rimosso / tutto aggiunto
    A.forEach((v) => mid.push({ type: "remove", value: v }))
    B.forEach((v) => mid.push({ type: "add", value: v }))
  } else {
    const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = eq(A[i], B[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    let i = 0
    let j = 0
    while (i < n && j < m) {
      if (eq(A[i], B[j])) {
        mid.push({ type: "equal", value: A[i] })
        i++
        j++
      } else if (dp[i + 1][j] >= dp[i][j + 1]) mid.push({ type: "remove", value: A[i++] })
      else mid.push({ type: "add", value: B[j++] })
    }
    while (i < n) mid.push({ type: "remove", value: A[i++] })
    while (j < m) mid.push({ type: "add", value: B[j++] })
  }
  return [
    ...a.slice(0, start).map((v) => ({ type: "equal" as const, value: v })),
    ...mid,
    ...a.slice(endA).map((v) => ({ type: "equal" as const, value: v })),
  ]
}

export type DiffSegment = { text: string; changed: boolean }

/** Diff a livello di parola fra due righe. Restituisce i segmenti di ciascun lato. */
export function diffWords(oldLine: string, newLine: string): { old: DiffSegment[]; new: DiffSegment[]; similarity: number } {
  const tok = (s: string) => s.match(/\s+|[\p{L}\p{N}_$]+|[^\s\p{L}\p{N}_$]/gu) ?? []
  const a = tok(oldLine)
  const b = tok(newLine)
  const ops = diffSequences(a, b)
  const old: DiffSegment[] = []
  const neu: DiffSegment[] = []
  const push = (arr: DiffSegment[], text: string, changed: boolean) => {
    const last = arr[arr.length - 1]
    if (last && last.changed === changed) last.text += text
    else arr.push({ text, changed })
  }
  let same = 0
  for (const op of ops) {
    if (op.type === "equal") {
      push(old, op.value, false)
      push(neu, op.value, false)
      same += op.value.length
    } else if (op.type === "remove") push(old, op.value, true)
    else push(neu, op.value, true)
  }
  const similarity = (2 * same) / Math.max(1, oldLine.length + newLine.length)
  return { old, new: neu, similarity }
}

export type DiffRowType = "equal" | "remove" | "add"

export interface DiffLine {
  type: DiffRowType
  text: string
  oldNumber?: number
  newNumber?: number
  /** Segmenti con le parole cambiate (righe modificate) */
  segments?: DiffSegment[]
}

/** Calcola le righe del diff con numerazione e parole cambiate. */
export function computeDiff(oldValue: string, newValue: string, { wordDiff = true } = {}): DiffLine[] {
  const ops = diffSequences(oldValue.split("\n"), newValue.split("\n"))
  const lines: DiffLine[] = []
  let o = 1
  let n = 1
  let k = 0
  while (k < ops.length) {
    if (ops[k].type === "equal") {
      lines.push({ type: "equal", text: ops[k].value, oldNumber: o++, newNumber: n++ })
      k++
      continue
    }
    // Blocco di modifiche: rimozioni poi aggiunte
    const removed: string[] = []
    const added: string[] = []
    while (k < ops.length && ops[k].type !== "equal") {
      if (ops[k].type === "remove") removed.push(ops[k].value)
      else added.push(ops[k].value)
      k++
    }
    const rem: DiffLine[] = removed.map((text) => ({ type: "remove", text, oldNumber: o++ }))
    const add: DiffLine[] = added.map((text) => ({ type: "add", text, newNumber: n++ }))
    if (wordDiff) {
      for (let i = 0; i < Math.min(rem.length, add.length); i++) {
        const w = diffWords(rem[i].text, add[i].text)
        if (w.similarity >= 0.35) {
          rem[i].segments = w.old
          add[i].segments = w.new
        }
      }
    }
    lines.push(...rem, ...add)
  }
  return lines
}

/* ───────────────── Testi ───────────────── */

export type DiffViewMode = "unified" | "split"
export type DiffStatus = "pending" | "accepted" | "rejected"

export interface DiffViewerLabels {
  unified: string
  split: string
  /** Nome del gruppo di scelta della vista */
  viewMode: string
  accept: string
  reject: string
  accepted: string
  rejected: string
  undo: string
  /** "+12 −3" letto dagli screen reader */
  stats: (added: number, removed: number) => string
  /** Pulsante per mostrare righe invariate nascoste */
  expand: (n: number) => string
  added: string
  removed: string
  before: string
  after: string
  noChanges: string
}

export const diffViewerLabelsIt: DiffViewerLabels = {
  unified: "Unificata",
  split: "Affiancata",
  viewMode: "Vista del confronto",
  accept: "Accetta",
  reject: "Rifiuta",
  accepted: "Modifiche accettate",
  rejected: "Modifiche rifiutate",
  undo: "Annulla",
  stats: (a, r) => `${a} ${a === 1 ? "riga aggiunta" : "righe aggiunte"}, ${r} ${r === 1 ? "riga rimossa" : "righe rimosse"}`,
  expand: (n) => `Mostra ${n} ${n === 1 ? "riga invariata" : "righe invariate"}`,
  added: "Aggiunta",
  removed: "Rimossa",
  before: "Prima",
  after: "Dopo",
  noChanges: "Nessuna differenza",
}

/* ───────────────── Rendering ───────────────── */

const rowTone: Record<DiffRowType, string> = {
  equal: "",
  remove: "bg-destructive/[0.07] shadow-[inset_2px_0_0_color-mix(in_oklch,var(--destructive)_70%,transparent)] dark:bg-destructive/[0.12]",
  add: "bg-success/[0.08] shadow-[inset_2px_0_0_color-mix(in_oklch,var(--success)_70%,transparent)] dark:bg-success/[0.12]",
}
const gutterTone: Record<DiffRowType, string> = {
  equal: "text-muted-foreground/55",
  remove: "bg-destructive/[0.06] text-destructive/70 dark:bg-destructive/[0.1]",
  add: "bg-success/[0.07] text-success/80 dark:bg-success/[0.1]",
}
const markTone: Record<DiffRowType, string> = {
  equal: "",
  remove: "rounded-[3px] bg-destructive/20 text-destructive dark:bg-destructive/30 dark:text-[oklch(0.85_0.08_22)] line-through decoration-destructive/40",
  add: "rounded-[3px] bg-success/25 text-[oklch(0.42_0.11_160)] dark:bg-success/30 dark:text-[oklch(0.88_0.08_160)]",
}

function LineText({ line, labels }: { line: DiffLine; labels: DiffViewerLabels }) {
  return (
    <>
      {line.type !== "equal" && <span className="sr-only">{line.type === "add" ? labels.added : labels.removed}: </span>}
      {line.segments
        ? line.segments.map((s, i) =>
            s.changed ? (
              <mark key={i} className={cn("px-px text-inherit", markTone[line.type])}>
                {s.text}
              </mark>
            ) : (
              <React.Fragment key={i}>{s.text}</React.Fragment>
            )
          )
        : line.text || " "}
    </>
  )
}

type Chunk = { kind: "lines"; lines: DiffLine[] } | { kind: "fold"; lines: DiffLine[]; id: number }

function foldLines(lines: DiffLine[], context: number): Chunk[] {
  if (context < 0) return [{ kind: "lines", lines }]
  const keep = new Array(lines.length).fill(false)
  lines.forEach((l, i) => {
    if (l.type === "equal") return
    for (let k = Math.max(0, i - context); k <= Math.min(lines.length - 1, i + context); k++) keep[k] = true
  })
  const chunks: Chunk[] = []
  let i = 0
  let id = 0
  while (i < lines.length) {
    const start = i
    const kept = keep[i]
    while (i < lines.length && keep[i] === kept) i++
    const slice = lines.slice(start, i)
    if (kept || slice.length <= 2) chunks.push({ kind: "lines", lines: slice })
    else chunks.push({ kind: "fold", lines: slice, id: id++ })
  }
  return chunks
}

/** Accoppia righe rimosse/aggiunte per la vista affiancata. */
function toSplitRows(lines: DiffLine[]): [DiffLine | null, DiffLine | null][] {
  const rows: [DiffLine | null, DiffLine | null][] = []
  let i = 0
  while (i < lines.length) {
    if (lines[i].type === "equal") {
      rows.push([lines[i], lines[i]])
      i++
      continue
    }
    const rem: DiffLine[] = []
    const add: DiffLine[] = []
    while (i < lines.length && lines[i].type === "remove") rem.push(lines[i++])
    while (i < lines.length && lines[i].type === "add") add.push(lines[i++])
    for (let k = 0; k < Math.max(rem.length, add.length); k++) rows.push([rem[k] ?? null, add[k] ?? null])
  }
  return rows
}

/* ───────────────── Componente ───────────────── */

export interface DiffViewerProps extends Omit<React.ComponentProps<"div">, "title"> {
  oldValue: string
  newValue: string
  /** Nome del file o titolo del confronto */
  title?: React.ReactNode
  view?: DiffViewMode
  defaultView?: DiffViewMode
  onViewChange?: (view: DiffViewMode) => void
  /** Righe di contesto attorno alle modifiche; -1 mostra tutto (default 3) */
  contextLines?: number
  /** Evidenzia le parole cambiate nelle righe modificate (default true) */
  wordDiff?: boolean
  /** Stato di revisione: con onAccept/onReject mostra i pulsanti */
  status?: DiffStatus
  defaultStatus?: DiffStatus
  onStatusChange?: (status: DiffStatus) => void
  onAccept?: () => void
  onReject?: () => void
  /** Font monospaziato (codice) o proporzionale (testo). Default "code" */
  variant?: "code" | "text"
  maxHeight?: number | string
  labels?: Partial<DiffViewerLabels>
}

export function DiffViewer({
  oldValue,
  newValue,
  title,
  view: viewProp,
  defaultView = "unified",
  onViewChange,
  contextLines = 3,
  wordDiff = true,
  status: statusProp,
  defaultStatus = "pending",
  onStatusChange,
  onAccept,
  onReject,
  variant = "code",
  maxHeight,
  labels,
  className,
  ...props
}: DiffViewerProps) {
  const l = { ...diffViewerLabelsIt, ...labels }
  const [viewInternal, setViewInternal] = React.useState(defaultView)
  const view = viewProp ?? viewInternal
  const setView = (v: DiffViewMode) => {
    if (viewProp === undefined) setViewInternal(v)
    onViewChange?.(v)
  }
  const [statusInternal, setStatusInternal] = React.useState(defaultStatus)
  const status = statusProp ?? statusInternal
  const setStatus = (s: DiffStatus) => {
    if (statusProp === undefined) setStatusInternal(s)
    onStatusChange?.(s)
  }

  const lines = React.useMemo(() => computeDiff(oldValue, newValue, { wordDiff }), [oldValue, newValue, wordDiff])
  const added = lines.filter((x) => x.type === "add").length
  const removed = lines.filter((x) => x.type === "remove").length
  const [expanded, setExpanded] = React.useState<Set<number>>(new Set())
  React.useEffect(() => setExpanded(new Set()), [oldValue, newValue])
  const chunks = React.useMemo(() => foldLines(lines, contextLines), [lines, contextLines])
  // Larghezza gutter: cifre + mezzo ch di respiro + padding orizzontale (px-2 = 1rem, box-sizing border-box)
  const gutterW = `calc(${String(Math.max(lines.length, 9)).length + 0.5}ch + 1rem)`
  const reviewable = !!(onAccept || onReject || statusProp !== undefined)

  // Barra a 5 quadratini stile revisione
  const total = added + removed
  const greens = total ? Math.round((added / total) * 5) : 0
  const blocks = Array.from({ length: 5 }, (_, i) => (total === 0 ? "n" : i < greens ? "a" : "r"))

  const font = variant === "code" ? "font-mono text-[12.5px] leading-[21px]" : "text-[13.5px] leading-6"

  const foldRow = (c: Extract<Chunk, { kind: "fold" }>) => (
    <button
      key={`fold-${c.id}`}
      type="button"
      onClick={() => setExpanded((s) => new Set(s).add(c.id))}
      className="group/fold my-px flex w-full cursor-pointer items-center gap-2 bg-[repeating-linear-gradient(135deg,transparent_0_6px,color-mix(in_oklch,var(--border)_45%,transparent)_6px_7px)] px-3 py-1 text-left font-sans text-[12px] font-medium text-muted-foreground outline-none transition-colors duration-150 hover:bg-brand/[0.07] hover:text-brand focus-visible:bg-brand/[0.07] focus-visible:text-brand focus-visible:shadow-[inset_0_0_0_2px_color-mix(in_oklch,var(--brand)_45%,transparent)]"
    >
      <span className="flex size-5 items-center justify-center rounded-md bg-card shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] transition-colors group-hover/fold:text-brand dark:bg-input/40">
        <ChevronsUpDown aria-hidden="true" className="size-3" />
      </span>
      {l.expand(c.lines.length)}
    </button>
  )

  const unifiedRow = (line: DiffLine, key: React.Key) => (
    <div key={key} className={cn("flex min-w-full", rowTone[line.type])}>
      <span aria-hidden="true" className={cn("shrink-0 px-2 text-right font-mono text-[11.5px] tabular-nums select-none", gutterTone[line.type])} style={{ width: gutterW }}>
        {line.oldNumber ?? ""}
      </span>
      <span aria-hidden="true" className={cn("shrink-0 px-2 text-right font-mono text-[11.5px] tabular-nums select-none", gutterTone[line.type])} style={{ width: gutterW }}>
        {line.newNumber ?? ""}
      </span>
      <span aria-hidden="true" className={cn("w-5 shrink-0 text-center font-mono select-none", line.type === "add" ? "text-success" : line.type === "remove" ? "text-destructive" : "text-transparent")}>
        {line.type === "add" ? "+" : line.type === "remove" ? "−" : " "}
      </span>
      <span className="min-w-0 flex-1 pr-4 break-words whitespace-pre-wrap">
        <LineText line={line} labels={l} />
      </span>
    </div>
  )

  const splitCell = (line: DiffLine | null, side: "old" | "new", key: React.Key) => (
    <div key={key} className={cn("flex min-w-0", line ? rowTone[line.type] : "bg-[repeating-linear-gradient(135deg,transparent_0_6px,color-mix(in_oklch,var(--border)_60%,transparent)_6px_7px)]")}>
      <span aria-hidden="true" className={cn("shrink-0 px-2 text-right font-mono text-[11.5px] tabular-nums select-none", line ? gutterTone[line.type] : "")} style={{ width: gutterW }}>
        {line ? (side === "old" ? line.oldNumber : line.newNumber) : ""}
      </span>
      <span className="min-w-0 flex-1 pr-3 break-words whitespace-pre-wrap">{line && <LineText line={line} labels={l} />}</span>
    </div>
  )

  const renderLines = (ls: DiffLine[], prefix: string) =>
    view === "unified"
      ? ls.map((line, i) => unifiedRow(line, `${prefix}-${i}`))
      : toSplitRows(ls).map(([a, b], i) => (
          <div key={`${prefix}-${i}`} className="grid grid-cols-2 divide-x divide-border">
            {splitCell(a && a.type !== "add" ? a : null, "old", "a")}
            {splitCell(b && b.type !== "remove" ? b : null, "new", "b")}
          </div>
        ))

  return (
    <div
      data-slot="diff-viewer"
      data-status={status}
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-2xl bg-card text-card-foreground",
        "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
        className
      )}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border/70 bg-muted/40 py-2.5 pr-2.5 pl-3 dark:bg-white/[0.02]">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-card text-brand shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.7),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-white/5 dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06)]">
          <FileDiff aria-hidden="true" className="size-3.5" />
        </span>
        {title && <span className={cn("min-w-0 truncate text-[12.5px] font-medium", variant === "code" ? "font-mono" : "font-semibold")}>{title}</span>}
        <span className="flex items-center gap-1.5 text-[11.5px] font-semibold tabular-nums">
          <span className="sr-only">{l.stats(added, removed)}</span>
          <span aria-hidden="true" className="rounded-full bg-success/10 px-1.5 py-px text-success ring-1 ring-success/20 ring-inset">
            +{added}
          </span>
          <span aria-hidden="true" className="rounded-full bg-destructive/10 px-1.5 py-px text-destructive ring-1 ring-destructive/20 ring-inset">
            −{removed}
          </span>
          <span aria-hidden="true" className="flex gap-0.5">
            {blocks.map((b, i) => (
              <span key={i} className={cn("size-2 rounded-[2.5px] shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]", b === "a" ? "bg-success" : b === "r" ? "bg-destructive" : "bg-muted-foreground/25")} />
            ))}
          </span>
        </span>
        <div className="ml-auto flex items-center gap-2">
          <div role="radiogroup" aria-label={l.viewMode} className="inline-flex h-8 items-center gap-0.5 rounded-[10px] bg-muted/80 p-0.5 shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25">
            {(["unified", "split"] as const).map((v) => {
              const Icon = v === "unified" ? Rows3 : Columns2
              const active = view === v
              return (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setView(v)}
                  onKeyDown={(e) => {
                    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
                      e.preventDefault()
                      const next = v === "unified" ? "split" : "unified"
                      setView(next)
                      ;(e.currentTarget.parentElement?.querySelector(`[data-view="${next}"]`) as HTMLElement | null)?.focus()
                    }
                  }}
                  data-view={v}
                  className={cn(
                    "inline-flex h-full cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold text-muted-foreground outline-none transition-[color,background-color,box-shadow,transform] duration-150 hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97]",
                    active &&
                      "bg-card text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_0_0_1px_var(--border),0_1px_3px_rgb(0_0_0/0.08)] dark:bg-input/50 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_0_0_1px_var(--input)] [&>svg]:text-brand"
                  )}
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                  <span className="hidden sm:inline">{v === "unified" ? l.unified : l.split}</span>
                  <span className="sr-only sm:hidden">{v === "unified" ? l.unified : l.split}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {view === "split" && (
        <div aria-hidden="true" className="grid grid-cols-2 divide-x divide-border border-b border-border/70 text-[10.5px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          <span className="flex items-center gap-1.5 px-3 py-1.5">
            <span className="size-1.5 rounded-full bg-destructive/70" />
            {l.before}
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1.5">
            <span className="size-1.5 rounded-full bg-success/80" />
            {l.after}
          </span>
        </div>
      )}

      <div className={cn("overflow-auto py-1 [scrollbar-width:thin]", font)} style={maxHeight !== undefined ? { maxHeight } : undefined}>
        {total === 0 ? (
          <p className="flex items-center justify-center gap-2 px-4 py-8 text-center font-sans text-sm text-muted-foreground">
            <Check aria-hidden="true" className="size-4 text-success" />
            {l.noChanges}
          </p>
        ) : (
          chunks.map((c, i) =>
            c.kind === "fold" && !expanded.has(c.id) ? foldRow(c) : <React.Fragment key={i}>{renderLines(c.lines, String(i))}</React.Fragment>
          )
        )}
      </div>

      {reviewable && (
        <div className="flex items-center gap-2 border-t border-border/70 bg-muted/30 px-3.5 py-2.5 dark:bg-white/[0.02]" aria-live="polite">
          {status === "pending" ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setStatus("rejected")
                  onReject?.()
                }}
                className="ml-auto inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] bg-card px-3 text-[13px] font-semibold text-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05)] outline-none transition-[background-color,color,transform] duration-150 hover:bg-destructive/[0.07] hover:text-destructive focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97] dark:bg-input/20 dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)]"
              >
                <X aria-hidden="true" className="size-3.5" />
                {l.reject}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatus("accepted")
                  onAccept?.()
                }}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] bg-primary px-3 text-[13px] font-semibold text-primary-foreground outline-none bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.18),0_4px_12px_-4px_rgb(0_0_0/0.22)] transition-[background-color,transform] duration-150 hover:bg-primary/92 focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_1px_2px_rgb(0_0_0/0.4)]"
              >
                <Check aria-hidden="true" className="size-3.5" />
                {l.accept}
              </button>
            </>
          ) : (
            <>
              <span
                className={cn(
                  "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold ring-1 ring-inset motion-safe:animate-[prompto-diff-in_200ms_ease-out]",
                  status === "accepted" ? "bg-success/10 text-success ring-success/20" : "bg-destructive/10 text-destructive ring-destructive/20"
                )}
              >
                {status === "accepted" ? <Check aria-hidden="true" className="size-3" /> : <X aria-hidden="true" className="size-3" />}
                {status === "accepted" ? l.accepted : l.rejected}
              </span>
              <button
                type="button"
                onClick={() => setStatus("pending")}
                className="ml-auto inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-[12.5px] font-semibold text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97]"
              >
                <Undo2 aria-hidden="true" className="size-3.5" />
                {l.undo}
              </button>
            </>
          )}
          <style href="prompto-diff" precedence="prompto">{`@keyframes prompto-diff-in{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}`}</style>
        </div>
      )}
    </div>
  )
}
