import * as React from "react"
import { CheckIcon, ChevronDownIcon, CopyIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Testi ───────────────────────── */

export interface InputGroupLabels {
  copy: string
  copied: string
  clear: string
}

export const inputGroupLabelsIt: InputGroupLabels = {
  copy: "Copia",
  copied: "Copiato negli appunti",
  clear: "Cancella",
}

/* ───────────────────────── Utilità ───────────────────────── */

const CONTROL = "[data-slot=input-group-control]"

function getControl(from: Element | null) {
  return from?.closest("[data-slot=input-group]")?.querySelector<HTMLInputElement | HTMLTextAreaElement>(CONTROL) ?? null
}

/** Imposta il valore di un input controllato da React e notifica onChange. */
function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, value)
  el.dispatchEvent(new Event("input", { bubbles: true }))
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement("textarea")
    ta.value = text
    ta.setAttribute("readonly", "")
    ta.style.position = "fixed"
    ta.style.opacity = "0"
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand("copy")
    document.body.removeChild(ta)
    return ok
  }
}

/* ───────────────────────── InputGroup ───────────────────────── */

export interface InputGroupProps extends React.ComponentProps<"div"> {
  /** Dimensione del campo. Default "default" (h-10). */
  size?: "sm" | "default" | "lg"
}

/**
 * Campo morbido Prompto che ospita prefissi e suffissi. Il focus del controllo interno accende l'alone
 * su tutto il gruppo; un clic su un'etichetta non interattiva porta il focus al campo.
 */
export function InputGroup({ size = "default", className, onMouseDown, ...props }: InputGroupProps) {
  return (
    <div
      role="group"
      data-slot="input-group"
      data-size={size}
      onMouseDown={(e) => {
        onMouseDown?.(e)
        if (e.defaultPrevented) return
        const target = e.target as HTMLElement
        if (target.closest("button,a,input,textarea,select,[role=button],[tabindex]")) return
        const control = getControl(e.currentTarget)
        if (control && !control.disabled) {
          e.preventDefault()
          control.focus({ preventScroll: true })
        }
      }}
      className={cn(
        "group/input-group relative flex w-full min-w-0 cursor-text items-center rounded-[10px] bg-muted/55 text-base md:text-sm",
        "data-[size=sm]:h-8 data-[size=sm]:rounded-[9px] data-[size=default]:h-10 data-[size=lg]:h-12 data-[size=lg]:rounded-xl",
        "has-[textarea]:h-auto has-[textarea]:data-[size]:h-auto has-[textarea]:flex-col has-[textarea]:items-stretch",
        "shadow-[inset_0_0_0_1px_var(--border)] transition-[background-color,box-shadow] duration-150 ease-out hover:bg-muted/80 motion-reduce:transition-none",
        "dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35",
        // Alone di focus (ripetuto in dark: perché dark:shadow altrimenti lo sovrascrive)
        "has-[[data-slot=input-group-control]:focus]:bg-background has-[[data-slot=input-group-control]:focus]:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)]",
        "dark:has-[[data-slot=input-group-control]:focus]:bg-input/15 dark:has-[[data-slot=input-group-control]:focus]:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
        // Stato non valido
        "has-[[data-slot=input-group-control][aria-invalid=true]]:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)]",
        "dark:has-[[data-slot=input-group-control][aria-invalid=true]]:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_20%,transparent)]",
        "has-[[data-slot=input-group-control]:disabled]:pointer-events-none has-[[data-slot=input-group-control]:disabled]:opacity-50",
        className
      )}
      {...props}
    />
  )
}

/* ───────────────────────── Controlli ───────────────────────── */

export function InputGroupInput({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input-group-control"
      className={cn(
        "h-full w-full min-w-0 flex-1 bg-transparent px-3.5 outline-none placeholder:text-muted-foreground",
        "selection:bg-primary selection:text-primary-foreground disabled:cursor-not-allowed",
        "group-has-[[data-align=inline-start][data-variant=inline]]/input-group:pl-2 group-has-[[data-align=inline-end][data-variant=inline]]/input-group:pr-2",
        "[&::-webkit-search-cancel-button]:appearance-none",
        className
      )}
      {...props}
    />
  )
}

export function InputGroupTextarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="input-group-control"
      className={cn(
        "field-sizing-content min-h-20 w-full flex-1 resize-none bg-transparent px-3.5 py-3 outline-none placeholder:text-muted-foreground",
        "selection:bg-primary selection:text-primary-foreground disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

/* ───────────────────────── Addon ───────────────────────── */

export type InputGroupAddonAlign = "inline-start" | "inline-end" | "block-start" | "block-end"

export interface InputGroupAddonProps extends React.ComponentProps<"div"> {
  /** Posizione dell'addon. Default "inline-start". block-* per le textarea. */
  align?: InputGroupAddonAlign
  /** "inline": testo/icone nel campo; "segment": blocco separato da un filo (es. "https://"). Default "inline". */
  variant?: "inline" | "segment"
}

export function InputGroupAddon({ align = "inline-start", variant = "inline", className, ...props }: InputGroupAddonProps) {
  const segment = variant === "segment"
  return (
    <div
      data-slot="input-group-addon"
      data-align={align}
      data-variant={variant}
      className={cn(
        "flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground select-none",
        "[&>svg]:pointer-events-none [&>svg:not([class*='size-'])]:size-4",
        "transition-colors duration-150 group-has-[[data-slot=input-group-control]:focus]/input-group:[&>svg]:text-brand",
        align === "inline-start" && "order-first pl-3.5",
        align === "inline-end" && "order-last pr-3.5 has-[>button]:pr-1.5 has-[>[data-slot=input-group-select]]:pr-1.5",
        align === "block-start" && "order-first w-full px-3.5 pt-3",
        align === "block-end" && "order-last w-full px-2 pb-2",
        segment &&
          "self-stretch bg-muted/70 font-mono text-[13px] dark:bg-input/30 [&_select]:font-sans",
        // Il segmento resta 1px dentro il bordo del gruppo, così l'alone di focus lo avvolge intero.
        segment && align === "inline-start" && "my-px ml-px rounded-l-[9px] pr-3 pl-3 shadow-[inset_-1px_0_0_var(--border)] has-[select]:pl-1 dark:shadow-[inset_-1px_0_0_var(--input)]",
        segment && align === "inline-end" && "my-px mr-px rounded-r-[9px] pr-3 pl-3 shadow-[inset_1px_0_0_var(--border)] has-[select]:pr-1 dark:shadow-[inset_1px_0_0_var(--input)]",
        segment && "group-has-[[data-slot=input-group-control]:focus]/input-group:bg-brand/[0.06] group-has-[[data-slot=input-group-control]:focus]/input-group:text-foreground",
        className
      )}
      {...props}
    />
  )
}

/** Testo semplice dentro un addon (valuta, unità di misura, dominio…). */
export function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="input-group-text" className={cn("whitespace-nowrap tabular-nums", className)} {...props} />
}

/* ───────────────────────── Pulsanti ───────────────────────── */

export interface InputGroupButtonProps extends React.ComponentProps<"button"> {
  /** "ghost" (default) per azioni secondarie, "brand" per l'azione principale. */
  variant?: "ghost" | "brand" | "secondary"
  size?: "xs" | "icon-xs" | "sm"
}

const groupButtonVariants = {
  ghost: "text-muted-foreground hover:bg-accent hover:text-foreground",
  secondary: "bg-background text-foreground shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] hover:bg-accent dark:bg-input/40 dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.05)]",
  brand:
    "bg-brand text-brand-foreground bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.15),0_6px_16px_-8px_var(--brand)] hover:bg-brand/92",
}

const groupButtonSizes = {
  xs: "h-7 gap-1 rounded-[7px] px-2.5 text-xs",
  sm: "h-8 gap-1.5 rounded-[8px] px-3 text-[13px]",
  "icon-xs": "size-7 rounded-[7px]",
}

export function InputGroupButton({ variant = "ghost", size = "xs", type = "button", className, ...props }: InputGroupButtonProps) {
  return (
    <button
      type={type}
      data-slot="input-group-button"
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center font-semibold whitespace-nowrap outline-none",
        "transition-[background-color,color,box-shadow,transform] duration-150 ease-out motion-safe:active:scale-[0.96]",
        "focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        groupButtonVariants[variant],
        groupButtonSizes[size],
        className
      )}
      {...props}
    />
  )
}

export interface InputGroupCopyButtonProps extends Omit<InputGroupButtonProps, "value" | "onCopy"> {
  /** Testo da copiare. Default: il valore del campo del gruppo. */
  value?: string
  onCopy?: (text: string) => void
  labels?: Partial<InputGroupLabels>
}

/** Copia negli appunti con conferma animata (icona che si trasforma in spunta) e annuncio aria-live. */
export function InputGroupCopyButton({ value, onCopy, labels, onClick, className, ...props }: InputGroupCopyButtonProps) {
  const l = { ...inputGroupLabelsIt, ...labels }
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  return (
    <>
      <InputGroupButton
        size="icon-xs"
        aria-label={copied ? l.copied : l.copy}
        title={l.copy}
        data-copied={copied ? "" : undefined}
        onClick={async (e) => {
          onClick?.(e)
          if (e.defaultPrevented) return
          const text = value ?? getControl(e.currentTarget)?.value ?? ""
          if (!(await writeClipboard(text))) return
          setCopied(true)
          onCopy?.(text)
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(() => setCopied(false), 1800)
        }}
        className={cn("relative data-[copied]:text-brand", className)}
        {...props}
      >
        <CopyIcon
          aria-hidden="true"
          className={cn("transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none", copied && "scale-50 opacity-0")}
        />
        <CheckIcon
          aria-hidden="true"
          strokeWidth={2.5}
          className={cn("absolute transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none", copied ? "scale-100 opacity-100" : "scale-50 opacity-0")}
        />
      </InputGroupButton>
      <span className="sr-only" aria-live="polite">
        {copied ? l.copied : ""}
      </span>
    </>
  )
}

export interface InputGroupClearButtonProps extends InputGroupButtonProps {
  labels?: Partial<InputGroupLabels>
  /** Chiamato dopo aver svuotato il campo. */
  onClear?: () => void
}

/** Svuota il campo del gruppo (anche se controllato: genera un evento input) e riporta lì il focus. */
export function InputGroupClearButton({ labels, onClear, onClick, className, ...props }: InputGroupClearButtonProps) {
  const l = { ...inputGroupLabelsIt, ...labels }
  return (
    <InputGroupButton
      size="icon-xs"
      aria-label={l.clear}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        const control = getControl(e.currentTarget)
        if (control) {
          setNativeValue(control, "")
          control.focus({ preventScroll: true })
        }
        onClear?.()
      }}
      className={cn("rounded-full", className)}
      {...props}
    >
      <XIcon aria-hidden="true" />
    </InputGroupButton>
  )
}

/* ───────────────────────── Select compatta ───────────────────────── */

/** Select nativa compatta per gli addon (valuta, prefisso, protocollo): accessibile e mobile-friendly. */
export function InputGroupSelect({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <span data-slot="input-group-select" className="relative inline-flex items-center">
      <select
        className={cn(
          "h-7 cursor-pointer appearance-none rounded-[7px] bg-transparent pr-6 pl-2 text-[13px] font-medium text-foreground outline-none",
          "transition-[background-color,box-shadow] duration-150 hover:bg-accent focus-visible:ring-4 focus-visible:ring-brand/25",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDownIcon aria-hidden="true" className="pointer-events-none absolute right-1.5 size-3.5 text-muted-foreground" />
    </span>
  )
}
