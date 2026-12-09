import * as React from "react"
import { cn } from "@/lib/utils"

export function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-10 w-full min-w-0 rounded-[10px] border-0 bg-muted/55 px-3.5 py-1 text-base outline-none md:text-sm",
        "shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.03)] transition-[background-color,box-shadow,color] duration-150 ease-out hover:bg-muted/80",
        "dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)] dark:hover:bg-input/35",
        "placeholder:text-muted-foreground/80 selection:bg-brand/25 selection:text-foreground",
        "[&[type=number]]:tabular-nums",
        // Pulsante "Scegli file" come una piccola pillola in rilievo
        "file:mr-3 file:-ml-1.5 file:inline-flex file:h-7 file:cursor-pointer file:items-center file:rounded-[7px] file:border-0 file:bg-background file:px-2.5 file:text-[13px] file:font-semibold file:text-foreground",
        "file:shadow-[inset_0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:file:bg-input/50 dark:file:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.06)]",
        "[&[type=file]]:cursor-pointer [&[type=file]]:py-1.5 [&[type=file]]:text-muted-foreground",
        "focus-visible:bg-background focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_18%,transparent)] dark:focus-visible:bg-input/15 dark:focus-visible:shadow-[inset_0_0_0_1px_var(--brand),0_0_0_4px_color-mix(in_oklch,var(--brand)_22%,transparent)]",
        "aria-invalid:bg-destructive/[0.03] aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_15%,transparent)] dark:aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_4px_color-mix(in_oklch,var(--destructive)_20%,transparent)]",
        "[&[readonly]]:bg-muted/30 [&[readonly]]:hover:bg-muted/30 dark:[&[readonly]]:bg-input/15",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}
