import * as React from "react"
import { cn } from "@/lib/utils"

export interface CheckboxProps extends Omit<React.ComponentProps<"input">, "type"> {
  /** Stato "parziale" (es. "seleziona tutti" quando solo alcune voci sono selezionate) */
  indeterminate?: boolean
}

export function Checkbox({ className, indeterminate = false, ref, disabled, ...props }: CheckboxProps) {
  const inner = React.useRef<HTMLInputElement>(null)

  // `indeterminate` esiste solo come proprietà DOM, non come attributo HTML
  React.useEffect(() => {
    if (inner.current) inner.current.indeterminate = indeterminate
  }, [indeterminate])

  const setRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      inner.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref]
  )

  return (
    <span
      data-slot="checkbox"
      data-disabled={disabled ? "true" : undefined}
      className={cn("peer relative inline-flex size-[18px] shrink-0", className)}
    >
      <input
        ref={setRef}
        type="checkbox"
        disabled={disabled}
        aria-checked={indeterminate ? "mixed" : undefined}
        className={cn(
          "peer size-[18px] shrink-0 cursor-pointer appearance-none rounded-[6px] bg-background outline-none",
          "transition-[background-color,box-shadow,transform] duration-150 ease-out motion-safe:active:scale-[0.9]",
          "shadow-[inset_0_0_0_1.5px_var(--input),0_1px_2px_rgb(0_0_0/0.05)] hover:shadow-[inset_0_0_0_1.5px_color-mix(in_oklch,var(--brand)_55%,var(--input))] dark:bg-input/25",
          "checked:bg-brand checked:shadow-[inset_0_0_0_1px_var(--brand),inset_0_1px_0_rgb(255_255_255/0.2),0_2px_8px_-2px_var(--brand)] dark:checked:bg-brand",
          "indeterminate:bg-brand indeterminate:shadow-[inset_0_0_0_1px_var(--brand),inset_0_1px_0_rgb(255_255_255/0.2),0_2px_8px_-2px_var(--brand)] dark:indeterminate:bg-brand",
          "focus-visible:ring-4 focus-visible:ring-brand/25",
          "aria-invalid:shadow-[inset_0_0_0_1.5px_var(--destructive)] aria-invalid:ring-destructive/20 aria-invalid:checked:bg-destructive aria-invalid:checked:shadow-[inset_0_0_0_1px_var(--destructive)]",
          "disabled:cursor-not-allowed disabled:opacity-50"
        )}
        {...props}
      />
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          "pointer-events-none absolute inset-0 size-[18px] p-[3px] text-brand-foreground motion-reduce:transition-none",
          "scale-50 opacity-0 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.3,1.4,0.6,1)] peer-checked:scale-100 peer-checked:opacity-100",
          "peer-indeterminate:scale-50 peer-indeterminate:opacity-0"
        )}
        aria-hidden="true"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        className="pointer-events-none absolute inset-0 size-[18px] scale-x-0 p-[3px] text-brand-foreground opacity-0 transition-[opacity,transform] duration-200 ease-out peer-indeterminate:scale-x-100 peer-indeterminate:opacity-100 motion-reduce:transition-none"
        aria-hidden="true"
      >
        <path d="M6 12h12" />
      </svg>
    </span>
  )
}
