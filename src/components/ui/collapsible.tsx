import * as React from "react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Utilità interne ───────────────────────── */

type AnyProps = Record<string, unknown>

function composeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<T | null>).current = node
    }
  }
}

function Slot({ children, ...props }: AnyProps & { children?: React.ReactNode }) {
  if (!React.isValidElement(children)) return null
  const child = children as React.ReactElement<AnyProps>
  const merged: AnyProps = { ...props, ...child.props }
  for (const key of Object.keys(props)) {
    const ours = props[key]
    const theirs = child.props[key]
    if (/^on[A-Z]/.test(key) && typeof ours === "function" && typeof theirs === "function") {
      merged[key] = (...args: unknown[]) => {
        theirs(...args)
        ours(...args)
      }
    }
  }
  merged.className = cn(props.className as string, child.props.className as string)
  merged.ref = composeRefs(props.ref as React.Ref<unknown>, child.props.ref as React.Ref<unknown>)
  return React.cloneElement(child, merged)
}

/* ───────────────────────── Contesto ───────────────────────── */

type CollapsibleContextValue = {
  open: boolean
  disabled: boolean
  toggle: () => void
  setOpen: (open: boolean) => void
  triggerId: string
  contentId: string
}

const CollapsibleContext = React.createContext<CollapsibleContextValue | null>(null)

function useCollapsible() {
  const ctx = React.useContext(CollapsibleContext)
  if (!ctx) throw new Error("I componenti Collapsible vanno usati dentro <Collapsible>")
  return ctx
}

/** Stato di apertura del Collapsible più vicino (utile per contenuti personalizzati). */
export function useCollapsibleState() {
  const { open, disabled } = useCollapsible()
  return { open, disabled }
}

export interface CollapsibleProps extends React.ComponentProps<"div"> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  /** "card" avvolge trigger e contenuto in una superficie con rilievo. Default: "plain". */
  variant?: "plain" | "card"
}

export function Collapsible({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  variant = "plain",
  className,
  ...props
}: CollapsibleProps) {
  const [internal, setInternal] = React.useState(defaultOpen)
  const open = openProp ?? internal
  const id = React.useId()
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInternal(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange]
  )
  const toggle = React.useCallback(() => {
    if (!disabled) setOpen(!open)
  }, [disabled, open, setOpen])

  return (
    <CollapsibleContext.Provider
      value={{ open, disabled, toggle, setOpen, triggerId: `${id}-trigger`, contentId: `${id}-content` }}
    >
      <div
        data-slot="collapsible"
        data-state={open ? "open" : "closed"}
        data-variant={variant}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "group/collapsible",
          variant === "card" &&
            "rounded-2xl bg-card text-card-foreground transition-shadow duration-200 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] data-[state=open]:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.14)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)] dark:data-[state=open]:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
          className
        )}
        {...props}
      />
    </CollapsibleContext.Provider>
  )
}

export interface CollapsibleTriggerProps extends React.ComponentProps<"button"> {
  /** Passa comportamento e attributi ARIA al figlio invece di renderizzare un <button>. */
  asChild?: boolean
}

export function CollapsibleTrigger({ asChild, className, onClick, ...props }: CollapsibleTriggerProps) {
  const ctx = useCollapsible()
  const triggerProps = {
    id: ctx.triggerId,
    "data-slot": "collapsible-trigger",
    "data-state": ctx.open ? "open" : "closed",
    "data-disabled": ctx.disabled ? "" : undefined,
    "aria-expanded": ctx.open,
    "aria-controls": ctx.contentId,
    disabled: ctx.disabled || undefined,
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (!e.defaultPrevented) ctx.toggle()
    },
    ...props,
  }
  if (asChild) return <Slot {...triggerProps} className={className} />
  return (
    <button
      type="button"
      {...triggerProps}
      className={cn(
        "group/trigger flex w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm font-semibold tracking-[-0.01em] outline-none select-none",
        "transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent/70 motion-safe:active:scale-[0.99]",
        "focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-50",
        "group-data-[variant=card]/collapsible:rounded-2xl group-data-[variant=card]/collapsible:px-4 group-data-[variant=card]/collapsible:py-3.5",
        className
      )}
    />
  )
}

/** Chevron circolare che ruota di 180° all'apertura e si illumina di violet. */
export function CollapsibleChevron({ className, ...props }: React.ComponentProps<"span">) {
  const { open } = useCollapsible()
  return (
    <span
      aria-hidden="true"
      data-slot="collapsible-chevron"
      data-state={open ? "open" : "closed"}
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground",
        "transition-[transform,background-color,color] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        "group-hover/trigger:bg-brand/10 group-hover/trigger:text-brand",
        "data-[state=open]:rotate-180 data-[state=open]:bg-brand/10 data-[state=open]:text-brand",
        className
      )}
      {...props}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>
  )
}

export interface CollapsibleContentProps extends React.ComponentProps<"div"> {
  /** Classi del contenitore interno (padding). */
  innerClassName?: string
}

/**
 * Regione animata in altezza con la tecnica grid-rows 0fr → 1fr (nessuna misura in JS, nessun salto).
 * Da chiusa è `inert`: niente focus né lettura da screen reader.
 */
export function CollapsibleContent({ className, innerClassName, children, ...props }: CollapsibleContentProps) {
  const ctx = useCollapsible()
  return (
    <div
      id={ctx.contentId}
      role="region"
      aria-labelledby={ctx.triggerId}
      data-slot="collapsible-content"
      data-state={ctx.open ? "open" : "closed"}
      inert={!ctx.open}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        ctx.open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        className
      )}
      {...props}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          className={cn(
            "transition-transform duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
            ctx.open ? "translate-y-0" : "-translate-y-1.5",
            "group-data-[variant=card]/collapsible:px-4 group-data-[variant=card]/collapsible:pb-4",
            innerClassName
          )}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
