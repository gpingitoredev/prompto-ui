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
          status === "complete" ? "bg-foreground/80 dark:bg-foreground/60" : "bg-border",
          status === "current" && "bg-gradient-to-b from-brand/60 to-border"
        )}
      />

      <span className="relative flex size-8 items-center justify-center" aria-hidden>
        {status === "current" && (
          <span className="absolute inset-0 rounded-full bg-brand/20 motion-safe:animate-ping motion-safe:[animation-duration:2s]" />
        )}
        <span
          className={cn(
            "relative flex items-center justify-center rounded-full transition-colors [&_svg]:size-4",
            icon ? "size-8 border" : "size-3",
            icon
              ? cn(
                  status === "complete" && "border-primary bg-primary text-primary-foreground",
                  status === "current" && "border-brand bg-brand text-brand-foreground shadow-[0_4px_14px_-4px] shadow-brand/60",
                  status === "upcoming" && "border-dashed border-border bg-background text-muted-foreground dark:bg-input/20",
                  status === "error" && "border-destructive/30 bg-destructive/10 text-destructive"
                )
              : cn(
                  status === "complete" && "bg-foreground",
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
              "text-sm font-medium leading-6",
              status === "upcoming" && "text-muted-foreground",
              status === "error" && "text-destructive"
            )}
          >
            {title}
            <span className="sr-only"> — {statusText[status]}</span>
          </h4>
          {date && <span className="text-xs text-muted-foreground tabular-nums">{date}</span>}
        </div>
        {description && <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{description}</p>}
        {children && <div className="mt-3">{children}</div>}
      </div>
    </li>
  )
}
