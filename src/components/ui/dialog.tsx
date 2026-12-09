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

/** Passa le props al figlio unico (pattern `asChild`), unendo handler, classi e ref. */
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

/** Mantiene montato il contenuto per `ms` dopo la chiusura, così l'animazione di uscita può completarsi. */
function usePresence(open: boolean, ms: number) {
  const [mounted, setMounted] = React.useState(open)
  if (open && !mounted) setMounted(true)
  React.useEffect(() => {
    if (open || !mounted) return
    const t = window.setTimeout(() => setMounted(false), ms)
    return () => window.clearTimeout(t)
  }, [open, mounted, ms])
  return mounted
}

/** Blocca lo scroll della pagina (con contatore condiviso fra overlay annidati e compensazione della scrollbar). */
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

type DialogContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  triggerRef: React.RefObject<HTMLElement | null>
  contentId: string
  titleId: string
  descriptionId: string
  hasDescription: boolean
  setHasDescription: (v: boolean) => void
}

const DialogContext = React.createContext<DialogContextValue | null>(null)

function useDialog() {
  const ctx = React.useContext(DialogContext)
  if (!ctx) throw new Error("I componenti Dialog vanno usati dentro <Dialog>")
  return ctx
}

export interface DialogProps {
  /** Stato controllato. */
  open?: boolean
  /** Stato iniziale (non controllato). */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

export function Dialog({ open: openProp, defaultOpen = false, onOpenChange, children }: DialogProps) {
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
    <DialogContext.Provider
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
    </DialogContext.Provider>
  )
}

export interface DialogTriggerProps extends React.ComponentProps<"button"> {
  /** Usa il figlio come trigger (es. un <Button>) invece di un <button> nativo. */
  asChild?: boolean
}

export function DialogTrigger({ asChild, onClick, ref, ...props }: DialogTriggerProps) {
  const ctx = useDialog()
  const triggerProps = {
    "data-slot": "dialog-trigger",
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

export interface DialogContentProps extends React.ComponentProps<"div"> {
  /** Mostra la "X" in alto a destra. Default: true. */
  showCloseButton?: boolean
  /** Chiude cliccando sullo sfondo. Default: true. */
  closeOnOutsideClick?: boolean
  /** Chiamata alla pressione di Escape: `event.preventDefault()` impedisce la chiusura. */
  onEscapeKeyDown?: (event: React.KeyboardEvent<HTMLDivElement>) => void
}

export function DialogContent({
  className,
  children,
  showCloseButton = true,
  closeOnOutsideClick = true,
  onEscapeKeyDown,
  onKeyDown,
  role = "dialog",
  ref,
  ...props
}: DialogContentProps) {
  const ctx = useDialog()
  const mounted = usePresence(ctx.open, 150)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const [pulse, setPulse] = React.useState(false)
  const { open, triggerRef } = ctx

  useScrollLock(open)

  // Focus iniziale e ritorno del focus al trigger alla chiusura
  React.useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const node = contentRef.current
    if (node && !node.contains(document.activeElement)) {
      const preferred = node.querySelector<HTMLElement>("[data-autofocus]")
      const target = preferred ?? getFocusable(node).find((el) => el.dataset.slot !== "dialog-close-icon") ?? node
      target.focus({ preventScroll: true })
    }
    return () => {
      const trigger = triggerRef.current
      const back = trigger?.isConnected ? trigger : previous?.isConnected ? previous : null
      back?.focus({ preventScroll: true })
    }
  }, [open, triggerRef])

  React.useEffect(() => {
    if (!pulse) return
    const t = window.setTimeout(() => setPulse(false), 180)
    return () => window.clearTimeout(t)
  }, [pulse])

  if (!mounted || typeof document === "undefined") return null
  const state = open ? "open" : "closed"

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e)
    if (e.defaultPrevented) return
    if (e.key === "Escape") {
      e.stopPropagation()
      onEscapeKeyDown?.(e)
      if (!e.defaultPrevented) ctx.setOpen(false)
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
        data-slot="dialog-overlay"
        data-state={state}
        aria-hidden="true"
        onClick={() => (closeOnOutsideClick ? ctx.setOpen(false) : setPulse(true))}
        className={cn(
          "fixed inset-0 z-50 bg-[oklch(0.2_0.02_285/0.42)] animate-fade supports-[backdrop-filter]:backdrop-blur-[4px] dark:bg-black/60 transition-opacity duration-150 ease-out",
          "bg-[radial-gradient(60%_50%_at_50%_45%,color-mix(in_oklch,var(--brand)_14%,transparent),transparent)]",
          "data-[state=closed]:pointer-events-none data-[state=closed]:opacity-0 motion-reduce:animate-none"
        )}
      />
      <div
        ref={composeRefs(ref, contentRef)}
        id={ctx.contentId}
        role={role}
        aria-modal="true"
        aria-labelledby={ctx.titleId}
        aria-describedby={ctx.hasDescription ? ctx.descriptionId : undefined}
        tabIndex={-1}
        data-slot="dialog-content"
        data-state={state}
        data-pulse={pulse ? "" : undefined}
        onKeyDown={handleKeyDown}
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto",
          "rounded-2xl bg-card p-6 text-card-foreground outline-none sm:max-w-lg",
          "shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.6),0_2px_4px_rgb(0_0_0/0.04),0_24px_64px_-16px_rgb(0_0_0/0.3)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.07),0_24px_64px_-16px_rgb(0_0_0/0.7)]",
          "motion-safe:animate-[prompto-dialog-in_240ms_cubic-bezier(0.2,0.9,0.3,1.05)] transition-[opacity,scale] duration-150 ease-out motion-reduce:transition-none",
          "data-[state=closed]:pointer-events-none data-[state=closed]:scale-[0.96] data-[state=closed]:opacity-0 data-pulse:scale-[1.015]",
          className
        )}
        {...props}
      >
        <style href="prompto-dialog" precedence="prompto">{`@keyframes prompto-dialog-in{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}`}</style>
        {children}
        {showCloseButton && (
          <button
            type="button"
            data-slot="dialog-close-icon"
            onClick={() => ctx.setOpen(false)}
            className={cn(
              "absolute top-3.5 right-3.5 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none transition-[background-color,color,transform,box-shadow] duration-150 ease-out motion-safe:active:scale-[0.92]",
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

export function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-1.5 pr-6 text-center sm:text-left", className)} {...props} />
}

export function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  )
}

export function DialogTitle({ className, ...props }: React.ComponentProps<"h2">) {
  const ctx = useDialog()
  return (
    <h2
      id={ctx.titleId}
      data-slot="dialog-title"
      className={cn("font-display text-[19px] leading-tight font-semibold tracking-[-0.02em] text-balance", className)}
      {...props}
    />
  )
}

export function DialogDescription({ className, ...props }: React.ComponentProps<"p">) {
  const ctx = useDialog()
  const { setHasDescription } = ctx
  React.useLayoutEffect(() => {
    setHasDescription(true)
    return () => setHasDescription(false)
  }, [setHasDescription])
  return (
    <p
      id={ctx.descriptionId}
      data-slot="dialog-description"
      className={cn("text-sm leading-relaxed text-pretty text-muted-foreground", className)}
      {...props}
    />
  )
}

export interface DialogCloseProps extends React.ComponentProps<"button"> {
  asChild?: boolean
}

export function DialogClose({ asChild, onClick, ...props }: DialogCloseProps) {
  const ctx = useDialog()
  const closeProps = {
    "data-slot": "dialog-close",
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e)
      if (!e.defaultPrevented) ctx.setOpen(false)
    },
    ...props,
  }
  if (asChild) return <Slot {...closeProps} />
  return <button type="button" {...closeProps} />
}
