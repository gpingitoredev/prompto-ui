import * as React from "react"
import { cn } from "@/lib/utils"

export interface SwitchProps extends Omit<React.ComponentProps<"button">, "onChange"> {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
}

export function Switch({ checked, defaultChecked = false, onCheckedChange, className, onClick, ...props }: SwitchProps) {
  const [internal, setInternal] = React.useState(defaultChecked)
  const isOn = checked ?? internal

  return (
    <button
      type="button"
      role="switch"
      data-slot="switch"
      aria-checked={isOn}
      data-state={isOn ? "checked" : "unchecked"}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        if (checked === undefined) setInternal(!isOn)
        onCheckedChange?.(!isOn)
      }}
      className={cn(
        "peer group/switch inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full p-0.5 outline-none transition-[background-color,box-shadow] duration-200 ease-out",
        "focus-visible:ring-4 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-50",
        "data-[state=unchecked]:bg-muted data-[state=unchecked]:shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.06)] dark:data-[state=unchecked]:bg-input/50",
        "data-[state=unchecked]:hover:bg-[color-mix(in_oklch,var(--muted)_80%,var(--foreground)_8%)] dark:data-[state=unchecked]:hover:bg-input/70",
        "data-[state=checked]:bg-brand data-[state=checked]:shadow-[inset_0_1px_2px_rgb(0_0_0/0.12),0_4px_14px_-4px_var(--brand)] dark:data-[state=checked]:shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_4px_14px_-6px_var(--brand)]",
        "aria-invalid:data-[state=unchecked]:shadow-[inset_0_0_0_1.5px_var(--destructive)] aria-invalid:ring-destructive/20",
        className
      )}
      {...props}
    >
      <span
        data-state={isOn ? "checked" : "unchecked"}
        className={cn(
          "pointer-events-none block h-5 w-5 rounded-full bg-white bg-[linear-gradient(to_bottom,#fff,rgb(0_0_0/0.03))] shadow-[0_1px_3px_rgb(0_0_0/0.2),0_0_0_0.5px_rgb(0_0_0/0.06)]",
          "transition-[transform,width] duration-200 ease-[cubic-bezier(0.3,1.4,0.6,1)] motion-reduce:transition-none",
          "data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0",
          // Alla pressione il pollice si allunga verso la direzione di arrivo, come su iOS
          "motion-safe:group-active/switch:w-6 motion-safe:group-active/switch:data-[state=checked]:translate-x-3 motion-safe:group-disabled/switch:w-5"
        )}
      />
    </button>
  )
}
