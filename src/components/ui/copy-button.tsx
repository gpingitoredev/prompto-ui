import * as React from "react"
import { Check, Copy } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import type { ButtonSize, ButtonVariant } from "@/components/ui/button"
import { cn } from "@/lib/utils"

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Ripiego per contesti non sicuri o browser datati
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

export interface CopyButtonProps extends Omit<React.ComponentProps<"button">, "value" | "onCopy"> {
  /** Testo da copiare, o funzione che lo restituisce al momento del clic. */
  value: string | (() => string)
  /** Durata dello stato "copiato" in ms (default 2000). */
  timeout?: number
  onCopy?: (text: string) => void
  variant?: ButtonVariant
  size?: ButtonSize
  /** Testo del tooltip a riposo (default "Copia"); `false` per nasconderlo. */
  tooltip?: string | false
  /** Testo dopo la copia (default "Copiato!"). */
  copiedLabel?: string
}

export function CopyButton({
  value,
  timeout = 2000,
  onCopy,
  variant = "outline",
  size,
  tooltip = "Copia",
  copiedLabel = "Copiato!",
  className,
  children,
  onClick,
  "aria-label": ariaLabel,
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false)
  const [hint, setHint] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)
  const iconOnly = !children

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e)
    if (e.defaultPrevented) return
    const text = typeof value === "function" ? value() : value
    const ok = await writeClipboard(text)
    if (!ok) return
    setCopied(true)
    onCopy?.(text)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), timeout)
  }

  const bubble = copied ? copiedLabel : tooltip || null
  const showBubble = copied || (hint && !!tooltip)

  return (
    <>
    <button
      type="button"
      data-slot="copy-button"
      data-copied={copied || undefined}
      aria-label={ariaLabel ?? (iconOnly ? (typeof tooltip === "string" ? tooltip : "Copia") : undefined)}
      onClick={handleClick}
      onPointerEnter={() => setHint(true)}
      onPointerLeave={() => setHint(false)}
      onFocus={(e) => setHint(e.currentTarget.matches(":focus-visible"))}
      onBlur={() => setHint(false)}
      className={buttonVariants({
        variant,
        size: size ?? (iconOnly ? "icon-sm" : "sm"),
        className: cn("relative data-copied:ring-4 data-copied:ring-brand/15 dark:data-copied:ring-brand/25", className),
      })}
      {...props}
    >
      <span className="relative inline-flex size-4 shrink-0 items-center justify-center" aria-hidden>
        <Copy
          className={cn(
            "absolute size-4 transition-[transform,opacity,filter] duration-200 ease-out motion-reduce:transition-none",
            copied ? "scale-50 rotate-[-30deg] opacity-0 blur-[2px]" : "scale-100 rotate-0 opacity-100 blur-0"
          )}
        />
        <Check
          className={cn(
            "absolute size-4 transition-[transform,opacity,filter] duration-200 ease-out motion-reduce:transition-none",
            variant === "default" || variant === "brand" || variant === "destructive" ? "text-current" : "text-brand",
            copied ? "scale-100 opacity-100 blur-0" : "scale-50 opacity-0 blur-[2px]"
          )}
          strokeWidth={2.5}
        />
      </span>
      {children && (
        <span className="inline-grid">
          <span className={cn("col-start-1 row-start-1 transition-opacity duration-150 motion-reduce:transition-none", copied && "opacity-0")}>{children}</span>
          <span aria-hidden className={cn("col-start-1 row-start-1 text-center transition-opacity duration-150 motion-reduce:transition-none", !copied && "opacity-0")}>
            {copiedLabel.replace(/!$/, "")}
          </span>
        </span>
      )}

      {bubble && showBubble && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(0_0_0/0.18),0_6px_16px_-6px_rgb(0_0_0/0.3)] transition-[opacity,translate] duration-150 ease-out motion-reduce:transition-none dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_6px_16px_-6px_rgb(0_0_0/0.5)]",
            "translate-y-0 opacity-100 starting:translate-y-1 starting:opacity-0",
            "after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-4 after:border-transparent after:border-t-primary"
          )}
        >
          {bubble}
        </span>
      )}
    </button>
    <span className="sr-only" role="status" aria-live="polite">
      {copied ? "Copiato negli appunti" : ""}
    </span>
    </>
  )
}
