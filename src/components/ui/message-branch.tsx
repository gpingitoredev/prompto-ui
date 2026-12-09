import * as React from "react"
import { ChevronLeft, ChevronRight, Pencil } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────── Testi ───────────────── */

export interface MessageBranchLabels {
  previous: string
  next: string
  /** Annuncio e nome del gruppo: "Versione 2 di 3" */
  position: (index: number, total: number) => string
  edit: string
  cancel: string
  send: string
  /** Nome accessibile del campo di modifica */
  editField: string
  /** Suggerimento scorciatoie sotto il campo */
  hint: string
}

export const messageBranchLabelsIt: MessageBranchLabels = {
  previous: "Versione precedente",
  next: "Versione successiva",
  position: (i, t) => `Versione ${i} di ${t}`,
  edit: "Modifica messaggio",
  cancel: "Annulla",
  send: "Invia",
  editField: "Modifica il messaggio",
  hint: "Invio per inviare · Esc per annullare",
}

const navBtn =
  "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.92] disabled:pointer-events-none disabled:opacity-35 [&_svg]:size-4"

const pillBtn = "size-6 rounded-full hover:bg-card hover:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06)] dark:hover:bg-input/50 [&_svg]:size-3.5"

/* ───────────────── Navigatore ‹ 2/3 › ───────────────── */

export interface BranchNavigatorProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  index: number
  total: number
  onIndexChange: (index: number) => void
  labels?: Partial<MessageBranchLabels>
}

export function BranchNavigator({ index, total, onIndexChange, labels, className, ...props }: BranchNavigatorProps) {
  const l = { ...messageBranchLabelsIt, ...labels }
  if (total < 2) return null
  return (
    <div
      role="group"
      aria-label={l.position(index + 1, total)}
      data-slot="branch-navigator"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" && index > 0) {
          e.preventDefault()
          onIndexChange(index - 1)
        } else if (e.key === "ArrowRight" && index < total - 1) {
          e.preventDefault()
          onIndexChange(index + 1)
        }
      }}
      className={cn(
        "inline-flex h-7 items-center gap-0.5 rounded-full bg-muted/60 p-0.5 text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25",
        className
      )}
      {...props}
    >
      <button type="button" className={cn(navBtn, pillBtn)} aria-label={l.previous} disabled={index === 0} onClick={() => onIndexChange(index - 1)}>
        <ChevronLeft aria-hidden="true" />
      </button>
      <span className="relative min-w-[3.5ch] overflow-hidden text-center font-mono text-[12px] font-medium tabular-nums">
        <span aria-hidden="true" key={index} className="inline-block font-semibold text-brand motion-safe:animate-[prompto-branch-num_200ms_ease-out]">
          {index + 1}
        </span>
        <span aria-hidden="true" className="text-muted-foreground/70">
          /{total}
        </span>
        <span className="sr-only" aria-live="polite">
          {l.position(index + 1, total)}
        </span>
      </span>
      <button type="button" className={cn(navBtn, pillBtn)} aria-label={l.next} disabled={index === total - 1} onClick={() => onIndexChange(index + 1)}>
        <ChevronRight aria-hidden="true" />
      </button>
    </div>
  )
}

/* ───────────────── Rami di una risposta ───────────────── */

export interface MessageBranchProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Le versioni alternative della risposta */
  branches: React.ReactNode[]
  index?: number
  /** Default: l'ultima versione */
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  /** Contenuto accanto al navigatore (es. azioni copia/rigenera) */
  footer?: React.ReactNode
  /** Navigatore sopra o sotto il contenuto (default "bottom") */
  navPosition?: "top" | "bottom"
  labels?: Partial<MessageBranchLabels>
}

export function MessageBranch({
  branches,
  index: indexProp,
  defaultIndex,
  onIndexChange,
  footer,
  navPosition = "bottom",
  labels,
  className,
  ...props
}: MessageBranchProps) {
  const [internal, setInternal] = React.useState(defaultIndex ?? branches.length - 1)
  const index = Math.min(Math.max(indexProp ?? internal, 0), Math.max(branches.length - 1, 0))
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const setIndex = (next: number) => {
    setDirection(next >= index ? 1 : -1)
    if (indexProp === undefined) setInternal(next)
    onIndexChange?.(next)
  }

  // Nuovo ramo aggiunto (non controllato): mostra l'ultimo
  const prevCount = React.useRef(branches.length)
  React.useEffect(() => {
    if (branches.length > prevCount.current && indexProp === undefined) {
      setDirection(1)
      setInternal(branches.length - 1)
    }
    prevCount.current = branches.length
  }, [branches.length, indexProp])

  // Altezza animata fra rami di lunghezza diversa
  const innerRef = React.useRef<HTMLDivElement>(null)
  const [height, setHeight] = React.useState<number | undefined>(undefined)
  React.useLayoutEffect(() => {
    const el = innerRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const nav = (
    <div className={cn("flex items-center gap-1", navPosition === "top" ? "mb-1.5" : "mt-1.5")}>
      <BranchNavigator index={index} total={branches.length} onIndexChange={setIndex} labels={labels} className="-ml-0.5" />
      {footer}
    </div>
  )

  return (
    <div data-slot="message-branch" className={cn("min-w-0", className)} {...props}>
      {navPosition === "top" && nav}
      <div className="overflow-hidden transition-[height] duration-250 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none" style={{ height }}>
        <div ref={innerRef}>
          <div
            key={index}
            data-direction={direction === 1 ? "next" : "prev"}
            className="motion-safe:data-[direction=next]:animate-[prompto-branch-next_260ms_cubic-bezier(.2,.8,.2,1)] motion-safe:data-[direction=prev]:animate-[prompto-branch-prev_260ms_cubic-bezier(.2,.8,.2,1)]"
          >
            {branches[index]}
          </div>
        </div>
      </div>
      {navPosition === "bottom" && nav}
      <BranchKeyframes />
    </div>
  )
}

function BranchKeyframes() {
  return (
    <style href="prompto-branch" precedence="prompto">{`@keyframes prompto-branch-next{from{opacity:0;transform:translateX(14px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}@keyframes prompto-branch-prev{from{opacity:0;transform:translateX(-14px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}@keyframes prompto-branch-num{from{opacity:0;transform:translateY(60%)}to{opacity:1;transform:none}}@keyframes prompto-branch-edit{from{opacity:0;transform:scale(.98)}to{opacity:1;transform:none}}`}</style>
  )
}

/* ───────────────── Messaggio utente modificabile ───────────────── */

export interface EditableMessageProps extends Omit<React.ComponentProps<"div">, "onSubmit" | "children"> {
  /** Testo del messaggio */
  value: string
  /** Invio della modifica: crea un nuovo ramo */
  onSubmit: (value: string) => void
  editing?: boolean
  defaultEditing?: boolean
  onEditingChange?: (editing: boolean) => void
  /** Navigazione fra i rami del messaggio utente */
  branch?: { index: number; total: number; onIndexChange: (index: number) => void }
  labels?: Partial<MessageBranchLabels>
}

export function EditableMessage({
  value,
  onSubmit,
  editing: editingProp,
  defaultEditing = false,
  onEditingChange,
  branch,
  labels,
  className,
  ...props
}: EditableMessageProps) {
  const l = { ...messageBranchLabelsIt, ...labels }
  const [internal, setInternal] = React.useState(defaultEditing)
  const editing = editingProp ?? internal
  const setEditing = (next: boolean) => {
    if (editingProp === undefined) setInternal(next)
    onEditingChange?.(next)
  }
  const [draft, setDraft] = React.useState(value)
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const editBtnRef = React.useRef<HTMLButtonElement>(null)
  const hintId = React.useId()

  React.useEffect(() => {
    if (!editing) return
    setDraft(value)
    const el = textareaRef.current
    if (!el) return
    el.focus()
    el.setSelectionRange(el.value.length, el.value.length)
    // value è intenzionalmente escluso: la bozza si inizializza solo all'apertura
  }, [editing])

  // Altezza automatica
  React.useLayoutEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 320)}px`
  }, [draft, editing])

  const cancel = () => {
    setEditing(false)
    requestAnimationFrame(() => editBtnRef.current?.focus())
  }
  const trimmed = draft.trim()
  const canSend = trimmed.length > 0 && trimmed !== value.trim()
  const submit = () => {
    if (!canSend) return
    onSubmit(trimmed)
    setEditing(false)
  }

  if (editing) {
    return (
      <div data-slot="editable-message" data-state="editing" className={cn("ml-auto w-full max-w-[85%] motion-safe:animate-[prompto-branch-edit_180ms_ease-out]", className)} {...props}>
        <div className="rounded-[20px] bg-background p-2 shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_16%,transparent),0_8px_24px_-12px_rgb(0_0_0/0.18)] dark:bg-input/15 dark:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]">
          <textarea
            ref={textareaRef}
            value={draft}
            aria-label={l.editField}
            aria-describedby={hintId}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault()
                cancel()
              } else if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                submit()
              }
            }}
            rows={1}
            className="block max-h-80 w-full resize-none bg-transparent px-2 py-1.5 text-[15px] leading-6 outline-none placeholder:text-muted-foreground"
          />
          <div className="mt-1 flex items-center gap-2 pl-2">
            <span id={hintId} className="hidden min-w-0 flex-1 truncate text-[11.5px] text-muted-foreground sm:block">
              {l.hint}
            </span>
            <div className="ml-auto flex gap-1.5">
              <button
                type="button"
                onClick={cancel}
                className="inline-flex h-8 cursor-pointer items-center rounded-[9px] bg-card px-3 text-[13px] font-semibold text-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05)] outline-none transition-[background-color,transform] duration-150 hover:bg-accent focus-visible:ring-4 focus-visible:ring-brand/25 motion-safe:active:scale-[0.97] dark:bg-input/20 dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)]"
              >
                {l.cancel}
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={!canSend}
                className="inline-flex h-8 cursor-pointer items-center rounded-[9px] bg-brand px-3 text-[13px] font-semibold text-brand-foreground outline-none bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_8px_24px_-8px_var(--brand)] transition-[background-color,transform,opacity] duration-150 hover:bg-brand/92 focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-50 motion-safe:active:scale-[0.97]"
              >
                {l.send}
              </button>
            </div>
          </div>
        </div>
        <BranchKeyframes />
      </div>
    )
  }

  return (
    <div data-slot="editable-message" data-state="idle" className={cn("group/edit ml-auto flex max-w-[85%] flex-col items-end", className)} {...props}>
      <div
        key={value}
        className="rounded-[20px] rounded-br-md bg-muted/70 px-4 py-2.5 text-[15px] leading-6 whitespace-pre-wrap text-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.5)] motion-safe:animate-[prompto-branch-edit_180ms_ease-out] dark:bg-input/30 dark:shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]"
      >
        {value}
      </div>
      <div className="mt-1.5 flex items-center gap-1">
        <button
          ref={editBtnRef}
          type="button"
          aria-label={l.edit}
          title={l.edit}
          onClick={() => setEditing(true)}
          className={cn(navBtn, "opacity-0 group-hover/edit:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 [&_svg]:size-3.5")}
        >
          <Pencil aria-hidden="true" />
        </button>
        {branch && <BranchNavigator index={branch.index} total={branch.total} onIndexChange={branch.onIndexChange} labels={labels} />}
      </div>
      <BranchKeyframes />
    </div>
  )
}
