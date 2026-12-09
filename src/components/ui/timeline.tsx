import * as React from "react"
import { cn } from "@/lib/utils"

export type TimelineStatus = "complete" | "current" | "upcoming" | "error"

export function Timeline({ className, ...props }: React.ComponentProps<"ol">) {
  return <ol data-slot="timeline" className={cn("relative flex flex-col", className)} {...props} />
}

export interface TimelineItemProps extends Omit<React.ComponentProps<"li">, "title"> {
  title: React.ReactNode
  description?: React.ReactNode
  /** Data o ora mostrata accanto al titolo. Usa un elemento <time> per la semantica. */
  date?: React.ReactNode
  /** Icona nel marcatore; senza icona viene mostrato un punto. */
  icon?: React.ReactNode
  status?: TimelineStatus
}

const statusText: Record<TimelineStatus, string> = {
  complete: "Completato",
  current: "In corso",
  upcoming: "Previsto",
  error: "Problema",
}

export function TimelineItem({ title, description, date, icon, status = "complete", className, children, ...props }: TimelineItemProps) {
  return (
    <li
      data-slot="timeline-item"
      data-status={status}
      aria-current={status === "current" ? "step" : undefined}
      className={cn("group/tl relative grid grid-cols-[2rem_1fr] gap-x-4 pb-8 last:pb-0", className)}
      {...props}
    >
      {/* Linea verso l'elemento successivo */}
      <span
        aria-hidden
        className={cn(
          "absolute top-9 bottom-1 left-[15px] w-0.5 rounded-full group-last/tl:hidden",
          status === "complete" ? "bg-[linear-gradient(to_bottom,color-mix(in_oklch,var(--brand)_55%,transparent),color-mix(in_oklch,var(--brand)_35%,transparent))]" : "bg-border/80",
          status === "current" && "bg-[linear-gradient(to_bottom,color-mix(in_oklch,var(--brand)_45%,transparent),var(--border))]",
          status === "upcoming" && "bg-[repeating-linear-gradient(to_bottom,var(--border)_0_4px,transparent_4px_8px)]"
        )}
      />

      <span className="relative flex size-8 items-center justify-center" aria-hidden>
        {status === "current" && (
          <span className="absolute inset-0 rounded-full bg-brand/20 motion-safe:animate-ping motion-safe:[animation-duration:2s]" />
        )}
        <span
          className={cn(
            "relative flex items-center justify-center rounded-full transition-[background-color,box-shadow,color,transform] duration-200 ease-out motion-safe:group-hover/tl:scale-[1.06] motion-reduce:transition-none [&_svg]:size-4",
            icon ? "size-8 border" : "size-3",
            icon
              ? cn(
                  status === "complete" && "border-primary bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_1px_2px_rgb(0_0_0/0.2)]",
                  status === "current" && "border-brand bg-brand text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_0_0_4px_color-mix(in_oklch,var(--brand)_16%,transparent),0_6px_16px_-6px_var(--brand)]",
                  status === "upcoming" && "border-dashed border-border bg-muted/55 text-muted-foreground dark:border-input dark:bg-input/25",
                  status === "error" && "border-destructive/25 bg-destructive/10 text-destructive"
                )
              : cn(
                  status === "complete" && "bg-foreground shadow-[0_0_0_3px_var(--background)]",
                  status === "current" && "bg-brand ring-4 ring-brand/20",
                  status === "upcoming" && "border-2 border-border bg-background",
                  status === "error" && "bg-destructive ring-4 ring-destructive/15"
                )
          )}
        >
          {icon}
        </span>
      </span>

      <div className={cn("min-w-0 pt-1", status === "upcoming" && "opacity-70")}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <h4
            className={cn(
              "text-sm font-semibold leading-6 tracking-[-0.01em]",
              status === "current" && "text-foreground",
              status === "upcoming" && "text-muted-foreground",
              status === "error" && "text-destructive"
            )}
          >
            {title}
            <span className="sr-only"> — {statusText[status]}</span>
          </h4>
          {date && <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">{date}</span>}
        </div>
        {description && <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{description}</p>}
        {children && <div className="mt-3">{children}</div>}
      </div>
    </li>
  )
}
