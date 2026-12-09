import * as React from "react"
import { cn } from "@/lib/utils"

export function Accordion({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="accordion" className={cn("w-full", className)} {...props} />
}

export interface AccordionItemProps extends Omit<React.ComponentProps<"div">, "title"> {
  title: React.ReactNode
  defaultOpen?: boolean
}

export function AccordionItem({ title, defaultOpen = false, className, children, ...props }: AccordionItemProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const id = React.useId()
  return (
    <div data-slot="accordion-item" data-state={open ? "open" : "closed"} className={cn("border-b last:border-b-0", className)} {...props}>
      <h3 className="flex">
        <button
          type="button"
          id={`${id}-trigger`}
          aria-expanded={open}
          aria-controls={`${id}-content`}
          onClick={() => setOpen((o) => !o)}
          className="flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-md py-4 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {title}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn("pointer-events-none size-4 shrink-0 translate-y-0.5 text-muted-foreground transition-transform duration-200", open && "rotate-180")}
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
        className={cn("grid text-sm transition-[grid-template-rows] duration-200 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
        inert={!open}
      >
        <div className="overflow-hidden">
          <div className="pb-4">{children}</div>
        </div>
      </div>
    </div>
  )
}
