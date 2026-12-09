import * as React from "react"
import { cn } from "@/lib/utils"

export interface SeparatorProps extends React.ComponentProps<"div"> {
  orientation?: "horizontal" | "vertical"
  /** Se true il separatore è solo visivo (role="none") e viene ignorato dagli screen reader. */
  decorative?: boolean
  /** Testo centrato sulla linea (es. "oppure"). Solo orizzontale. */
  label?: React.ReactNode
  /** Sfuma la linea verso le estremità. */
  fade?: boolean
}

const line = (orientation: "horizontal" | "vertical", fade?: boolean) =>
  cn(
    "shrink-0",
    fade
      ? orientation === "horizontal"
        ? "bg-[linear-gradient(to_right,transparent,var(--border)_20%,var(--border)_80%,transparent)]"
        : "bg-[linear-gradient(to_bottom,transparent,var(--border)_20%,var(--border)_80%,transparent)]"
      : "bg-border/80",
    orientation === "horizontal" ? "h-px w-full" : "h-full min-h-4 w-px self-stretch"
  )

export function Separator({ className, orientation = "horizontal", decorative = false, label, fade, ...props }: SeparatorProps) {
  if (label != null && orientation === "horizontal") {
    return (
      <div
        data-slot="separator"
        data-orientation="horizontal"
        role={decorative ? "none" : "separator"}
        className={cn("flex w-full items-center gap-3 text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase", className)}
        {...props}
      >
        <span aria-hidden="true" className={cn("h-px flex-1", fade ? "bg-[linear-gradient(to_right,transparent,var(--border))]" : "bg-border/80")} />
        <span className="shrink-0">{label}</span>
        <span aria-hidden="true" className={cn("h-px flex-1", fade ? "bg-[linear-gradient(to_left,transparent,var(--border))]" : "bg-border/80")} />
      </div>
    )
  }

  return (
    <div
      data-slot="separator"
      data-orientation={orientation}
      role={decorative ? "none" : "separator"}
      aria-orientation={decorative || orientation === "horizontal" ? undefined : orientation}
      className={cn(line(orientation, fade), className)}
      {...props}
    />
  )
}
