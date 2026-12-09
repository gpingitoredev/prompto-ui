import * as React from "react"
import { cn } from "@/lib/utils"

type AccordionVariant = "default" | "card"
const VariantCtx = React.createContext<AccordionVariant>("default")

export interface AccordionProps extends React.ComponentProps<"div"> {
  /** `default`: elenco con separatori. `card`: ogni voce è una card in rilievo che si illumina quando è aperta. */
  variant?: AccordionVariant
}

export function Accordion({ className, variant = "default", ...props }: AccordionProps) {
  return (
    <VariantCtx.Provider value={variant}>
      <div data-slot="accordion" data-variant={variant} className={cn("w-full", variant === "card" && "grid gap-2.5", className)} {...props} />
    </VariantCtx.Provider>
  )
}

export interface AccordionItemProps extends Omit<React.ComponentProps<"div">, "title"> {
  title: React.ReactNode
  defaultOpen?: boolean
  /** Icona opzionale mostrata prima del titolo */
  icon?: React.ReactNode
}

export function AccordionItem({ title, defaultOpen = false, icon, className, children, ...props }: AccordionItemProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const variant = React.useContext(VariantCtx)
  const id = React.useId()
  const card = variant === "card"
  return (
    <div
      data-slot="accordion-item"
      data-state={open ? "open" : "closed"}
      className={cn(
        card
          ? [
              "rounded-2xl bg-card px-5 transition-shadow duration-200",
              "shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] hover:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.12)]",
              "data-[state=open]:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_30%,var(--border)),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_color-mix(in_oklch,var(--brand)_40%,transparent)]",
              "dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)] dark:hover:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]",
              "dark:data-[state=open]:shadow-[0_0_0_1px_color-mix(in_oklch,var(--brand)_40%,var(--border)),inset_0_1px_0_rgb(255_255_255/0.06)]",
            ]
          : "border-b border-border/70 last:border-b-0",
        className
      )}
      {...props}
    >
      <h3 className="flex">
        <button
          type="button"
          id={`${id}-trigger`}
          aria-expanded={open}
          aria-controls={`${id}-content`}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "group/trigger flex flex-1 cursor-pointer items-center justify-between gap-4 rounded-lg py-4 text-left text-[15px] font-semibold tracking-[-0.01em] outline-none",
            "transition-colors duration-150 hover:text-brand focus-visible:ring-4 focus-visible:ring-brand/25",
            card && "-mx-2 px-2"
          )}
        >
          <span className="flex min-w-0 items-center gap-3">
            {icon && (
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-[10px] bg-muted text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] transition-colors duration-200 [&_svg]:size-4",
                  "group-hover/trigger:text-brand",
                  open && "bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent)]"
                )}
              >
                {icon}
              </span>
            )}
            <span className="min-w-0">{title}</span>
          </span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn(
              "pointer-events-none size-6 shrink-0 rounded-full bg-muted p-1 text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)]",
              "transition-[transform,background-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
              "group-hover/trigger:bg-brand/10 group-hover/trigger:text-brand",
              open && "rotate-180 bg-brand/10 text-brand shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand)_25%,transparent)]"
            )}
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </h3>
      <div
        id={`${id}-content`}
        role="region"
        aria-labelledby={`${id}-trigger`}
        className={cn(
          "grid text-sm transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
        inert={!open}
      >
        <div className="overflow-hidden">
          <div className={cn("pb-4 leading-relaxed text-muted-foreground", icon && "pl-11")}>{children}</div>
        </div>
      </div>
    </div>
  )
}
