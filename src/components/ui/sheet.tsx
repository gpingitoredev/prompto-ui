import * as React from "react"
import { createPortal } from "react-dom"
import { XIcon } from "lucide-react"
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

/**
 * Montaggio con animazione di entrata/uscita basata su transizioni CSS:
 * monta con data-state="closed", al frame successivo passa a "open"; alla chiusura attende `ms` prima di smontare.
 */
function usePresence(open: boolean, ms: number) {
  const [mounted, setMounted] = React.useState(open)
  const [visible, setVisible] = React.useState(false)
  if (open && !mounted) setMounted(true)
  React.useEffect(() => {
    if (open) {
      let raf2 = 0
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setVisible(true))
      })
      return () => {
        cancelAnimationFrame(raf1)
        cancelAnimationFrame(raf2)
        setVisible(false)
      }
    }
    if (!mounted) return
    const t = window.setTimeout(() => setMounted(false), ms)
    return () => window.clearTimeout(t)
  }, [open, mounted, ms])
  return { mounted: mounted || open, state: open && visible ? ("open" as const) : ("closed" as const) }
}

function useScrollLock(active: boolean) {
  React.useEffect(() => {
    if (!active) return
    const body = document.body
    const count = Number(body.dataset.scrollLocks ?? 0)
    if (count === 0) {
      const scrollbar = window.innerWidth - document.documentElement.clientWidth
      body.dataset.prevOverflow = body.style.overflow
      body.dataset.prevPaddingRight = body.style.paddingRight
      body.style.overflow = "hidden"
      if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
    }
    body.dataset.scrollLocks = String(count + 1)
    return () => {
      const next = Number(body.dataset.scrollLocks ?? 1) - 1
      body.dataset.scrollLocks = String(next)
      if (next <= 0) {
        body.style.overflow = body.dataset.prevOverflow ?? ""
        body.style.paddingRight = body.dataset.prevPaddingRight ?? ""
        delete body.dataset.scrollLocks
        delete body.dataset.prevOverflow
        delete body.dataset.prevPaddingRight
      }
    }
  }, [active])
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"]),[contenteditable="true"]'

function getFocusable(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.getClientRects().length > 0 && !el.closest("[inert]")
  )
}

/* ───────────────────────── Contesto ───────────────────────── */

type SheetContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  triggerRef: React.RefObject<HTMLElement | null>
  contentId: string
  titleId: string
  descriptionId: string
  hasDescription: boolean
  setHasDescription: (v: boolean) => void
}

const SheetContext = React.createContext<SheetContextValue | null>(null)

function useSheet() {
  const ctx = React.useContext(SheetContext)
  if (!ctx) throw new Error("I componenti Sheet vanno usati dentro <Sheet>")
  return ctx
}

export interface SheetProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

export function Sheet({ open: openProp, defaultOpen = false, onOpenChange, children }: SheetProps) {
  const [internal, setInternal] = React.useState(defaultOpen)
  const open = openProp ?? internal
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const [hasDescription, setHasDescription] = React.useState(false)
  const id = React.useId()
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInternal(next)
      onOpenChange?.(next)
    },
    [openProp, onOpenChange]
  )
  return (
    <SheetContext.Provider
      value={{
        open,
        setOpen,
        triggerRef,
        contentId: `${id}-content`,
        titleId: `${id}-title`,
        descriptionId: `${id}-description`,
        hasDescription,
        setHasDescription,
      }}
    >
      {children}
    </SheetContext.Provider>
  )
}

export interface SheetTriggerProps extends React.ComponentProps<"button"> {
  asChild?: boolean
}

export function SheetTrigger({ asChild, onClick, ref, ...props }: SheetTriggerProps) {
  const ctx = useSheet()
  const triggerProps = {
    "data-slot": "sheet-trigger",
    "data-state": ctx.open ? "open" : "closed",
    "aria-haspopup": "dialog" as const,
    "aria-expanded": ctx.open,
    "aria-controls": ctx.open ? ctx.contentId : undefined,
    ref: composeRefs(ref, ctx.triggerRef as React.Ref<HTMLButtonElement>),
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (!e.defaultPrevented) ctx.setOpen(true)
    },
    ...props,
  }
  if (asChild) return <Slot {...triggerProps} />
  return <button type="button" {...triggerProps} />
}

export type SheetSide = "top" | "right" | "bottom" | "left"

const sides: Record<SheetSide, string> = {
  right:
    "inset-y-2 right-2 h-[calc(100%-1rem)] w-[calc(85%-0.5rem)] rounded-2xl sm:max-w-sm data-[state=closed]:translate-x-[calc(100%+1rem)]",
  left: "inset-y-2 left-2 h-[calc(100%-1rem)] w-[calc(85%-0.5rem)] rounded-2xl sm:max-w-sm data-[state=closed]:-translate-x-[calc(100%+1rem)]",
  top: "inset-x-2 top-2 h-auto max-h-[85dvh] rounded-2xl data-[state=closed]:-translate-y-[calc(100%+1rem)]",
  bottom: "inset-x-2 bottom-0 h-auto max-h-[85dvh] rounded-t-2xl data-[state=closed]:translate-y-full",
}

export interface SheetContentProps extends React.ComponentProps<"div"> {
  /** Lato da cui scorre il pannello. Default: "right". */
  side?: SheetSide
  /** Mostra la "X" in alto a destra. Default: true. */
  showCloseButton?: boolean
  /** Chiude cliccando sullo sfondo. Default: true. */
  closeOnOutsideClick?: boolean
}

export function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  closeOnOutsideClick = true,
  onKeyDown,
  ref,
  ...props
}: SheetContentProps) {
  const ctx = useSheet()
  const { mounted, state } = usePresence(ctx.open, 300)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const { open, triggerRef } = ctx

  useScrollLock(open)

  React.useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const node = contentRef.current
    if (node && !node.contains(document.activeElement)) {
      const preferred = node.querySelector<HTMLElement>("[data-autofocus]")
      const target = preferred ?? getFocusable(node).find((el) => el.dataset.slot !== "sheet-close-icon") ?? node
      target.focus({ preventScroll: true })
    }
    return () => {
      const trigger = triggerRef.current
      const back = trigger?.isConnected ? trigger : previous?.isConnected ? previous : null
      back?.focus({ preventScroll: true })
    }
  }, [open, triggerRef])

  if (!mounted || typeof document === "undefined") return null

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return
    if (e.key === "Escape") {
      e.stopPropagation()
      ctx.setOpen(false)
      return
    }
    if (e.key !== "Tab" || !contentRef.current) return
    const items = getFocusable(contentRef.current)
    if (items.length === 0) {
      e.preventDefault()
      return
    }
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    if (e.shiftKey && (active === first || active === contentRef.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && active === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return createPortal(
    <>
      <div
        data-slot="sheet-overlay"
        data-state={state}
        aria-hidden="true"
        onClick={() => closeOnOutsideClick && ctx.setOpen(false)}
        className={cn(
          "fixed inset-0 z-50 bg-[oklch(0.2_0.02_285/0.42)] transition-opacity supports-[backdrop-filter]:backdrop-blur-[4px] dark:bg-black/60 duration-300 ease-out motion-reduce:transition-none",
          "data-[state=closed]:opacity-0",
          !open && "pointer-events-none"
        )}
      />
      <div
        ref={composeRefs(ref, contentRef)}
        id={ctx.contentId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={ctx.titleId}
        aria-describedby={ctx.hasDescription ? ctx.descriptionId : undefined}
        tabIndex={-1}
        data-slot="sheet-content"
        data-side={side}
        data-state={state}
        onKeyDown={handleKeyDown}
        className={cn(
          "fixed z-50 flex flex-col gap-4 overflow-y-auto bg-card text-card-foreground outline-none",
          "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_24px_64px_-12px_rgb(0_0_0/0.3)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_24px_64px_-12px_rgb(0_0_0/0.7)]",
          "transition-[translate,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          sides[side],
          !open && "pointer-events-none",
          className
        )}
        {...props}
      >
        {side === "bottom" && (
          <div aria-hidden="true" className="mx-auto mt-2.5 -mb-1.5 h-1.5 w-11 shrink-0 rounded-full bg-muted-foreground/20 shadow-[inset_0_1px_1px_rgb(0_0_0/0.06)]" />
        )}
        {children}
        {showCloseButton && (
          <button
            type="button"
            data-slot="sheet-close-icon"
            onClick={() => ctx.setOpen(false)}
            className={cn(
              "absolute top-4 right-4 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none transition-[background-color,color,transform,box-shadow] duration-150 ease-out motion-safe:active:scale-[0.92]",
              "hover:bg-muted hover:text-foreground hover:shadow-[inset_0_0_0_1px_var(--border)] focus-visible:ring-4 focus-visible:ring-brand/25 dark:hover:bg-input/40"
            )}
          >
            <XIcon className="size-4" aria-hidden="true" />
            <span className="sr-only">Chiudi</span>
          </button>
        )}
      </div>
    </>,
    document.body
  )
}

export function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-header" className={cn("flex flex-col gap-1.5 p-6 pr-12 pb-0", className)} {...props} />
}

export function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-body" className={cn("flex-1 px-6", className)} {...props} />
}

export function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-footer" className={cn("mt-auto flex flex-col gap-2 p-6 pt-2", className)} {...props} />
}

export function SheetTitle({ className, ...props }: React.ComponentProps<"h2">) {
  const ctx = useSheet()
  return (
    <h2 id={ctx.titleId} data-slot="sheet-title" className={cn("font-display text-lg leading-tight font-semibold tracking-[-0.02em] text-foreground", className)} {...props} />
  )
}

export function SheetDescription({ className, ...props }: React.ComponentProps<"p">) {
  const ctx = useSheet()
  const { setHasDescription } = ctx
  React.useLayoutEffect(() => {
    setHasDescription(true)
    return () => setHasDescription(false)
  }, [setHasDescription])
  return (
    <p id={ctx.descriptionId} data-slot="sheet-description" className={cn("text-sm leading-relaxed text-pretty text-muted-foreground", className)} {...props} />
  )
}

export interface SheetCloseProps extends React.ComponentProps<"button"> {
  asChild?: boolean
}

export function SheetClose({ asChild, onClick, ...props }: SheetCloseProps) {
  const ctx = useSheet()
  const closeProps = {
    "data-slot": "sheet-close",
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (!e.defaultPrevented) ctx.setOpen(false)
    },
    ...props,
  }
  if (asChild) return <Slot {...closeProps} />
  return <button type="button" {...closeProps} />
}
