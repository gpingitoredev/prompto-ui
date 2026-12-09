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
          className="group/trigger flex flex-1 cursor-pointer items-start justify-between gap-4 rounded-lg py-4 text-left text-[15px] font-semibold tracking-[-0.01em] outline-none transition-colors hover:text-brand focus-visible:ring-4 focus-visible:ring-brand/25"
        >
          {title}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn("pointer-events-none size-5 shrink-0 rounded-full bg-muted p-0.5 text-muted-foreground transition-[transform,background-color,color] duration-200 group-hover/trigger:bg-brand/10 group-hover/trigger:text-brand", open && "rotate-180 bg-brand/10 text-brand")}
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
          <div className="pb-4 text-muted-foreground leading-relaxed">{children}</div>
        </div>
      </div>
    </div>
  )
}
