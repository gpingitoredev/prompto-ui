import * as React from "react"
import { cn } from "@/lib/utils"

export function Checkbox({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <span data-slot="checkbox" className={cn("relative inline-flex size-[18px] shrink-0", className)}>
      <input
        type="checkbox"
        className={cn(
          "peer size-[18px] shrink-0 cursor-pointer appearance-none rounded-[6px] bg-background outline-none transition-[background-color,box-shadow] duration-150",
          "shadow-[inset_0_0_0_1.5px_var(--input),0_1px_2px_rgb(0_0_0/0.05)] hover:shadow-[inset_0_0_0_1.5px_color-mix(in_oklch,var(--brand)_55%,var(--input))] dark:bg-input/25",
          "checked:bg-brand checked:shadow-[inset_0_0_0_1px_var(--brand),inset_0_1px_0_rgb(255_255_255/0.2),0_2px_8px_-2px_var(--brand)] dark:checked:bg-brand",
          "focus-visible:ring-4 focus-visible:ring-brand/25",
          "aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-50"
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
        className="pointer-events-none absolute inset-0 size-[18px] scale-50 p-[3px] text-brand-foreground opacity-0 transition-[opacity,transform] duration-150 ease-out peer-checked:scale-100 peer-checked:opacity-100 motion-reduce:transition-none"
        aria-hidden="true"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  )
}
