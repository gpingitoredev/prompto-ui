import * as React from "react"
import { cn } from "@/lib/utils"

type RadioGroupCtx = {
  value: string | undefined
  select: (v: string) => void
  name?: string
  disabled: boolean
  required: boolean
  focusable: string | undefined
}

const Ctx = React.createContext<RadioGroupCtx | null>(null)
function useRadioGroup() {
  const c = React.useContext(Ctx)
  if (!c) throw new Error("RadioGroupItem va usato dentro <RadioGroup>")
  return c
}

export interface RadioGroupProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "dir"> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Nome del campo per l'invio dei form nativi */
  name?: string
  disabled?: boolean
  required?: boolean
  orientation?: "vertical" | "horizontal"
}

export function RadioGroup({
  value,
  defaultValue,
  onValueChange,
  name,
  disabled = false,
  required = false,
  orientation = "vertical",
  className,
  children,
  onKeyDown,
  ...props
}: RadioGroupProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const [first, setFirst] = React.useState<string>()
  const ref = React.useRef<HTMLDivElement>(null)
  const current = value !== undefined ? value : internal

  const select = React.useCallback(
    (v: string) => {
      if (value === undefined) setInternal(v)
      onValueChange?.(v)
    },
    [value, onValueChange]
  )

  // Se nessuna opzione è selezionata, il Tab porta alla prima opzione abilitata
  React.useLayoutEffect(() => {
    const el = ref.current?.querySelector<HTMLButtonElement>('[role="radio"]:not(:disabled)')
    setFirst(el?.dataset.value)
  }, [children])

  return (
    <Ctx.Provider value={{ value: current, select, name, disabled, required, focusable: current ?? first }}>
      <div
        ref={ref}
        role="radiogroup"
        data-slot="radio-group"
        aria-orientation={orientation}
        aria-required={required || undefined}
        aria-disabled={disabled || undefined}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.defaultPrevented) return
          const keys = ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"]
          if (!keys.includes(e.key)) return
          const radios = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)'))
          const i = radios.indexOf(document.activeElement as HTMLButtonElement)
          if (i === -1) return
          const forward = e.key === "ArrowDown" || e.key === "ArrowRight"
          const next =
            e.key === "Home"
              ? radios[0]
              : e.key === "End"
                ? radios.at(-1)
                : radios[(i + (forward ? 1 : -1) + radios.length) % radios.length]
          e.preventDefault()
          next?.focus()
          if (next?.dataset.value) select(next.dataset.value)
        }}
        className={cn("grid gap-3", orientation === "horizontal" && "grid-flow-col auto-cols-max", className)}
        {...props}
      >
        {children}
        {name && <input type="hidden" name={name} value={current ?? ""} disabled={disabled} />}
      </div>
    </Ctx.Provider>
  )
}

export interface RadioGroupItemProps extends Omit<React.ComponentProps<"button">, "value"> {
  value: string
}

export function RadioGroupItem({ value, className, disabled, onClick, ...props }: RadioGroupItemProps) {
  const g = useRadioGroup()
  const checked = g.value === value
  const isDisabled = disabled || g.disabled

  return (
    <button
      type="button"
      role="radio"
      data-slot="radio-group-item"
      data-value={value}
      data-state={checked ? "checked" : "unchecked"}
      aria-checked={checked}
      disabled={isDisabled}
      tabIndex={g.focusable === value ? 0 : -1}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) g.select(value)
      }}
      className={cn(
        "peer relative aspect-square size-4 shrink-0 cursor-pointer rounded-full border border-input text-primary shadow-xs transition-[color,box-shadow] outline-none dark:bg-input/30",
        "data-[state=checked]:border-primary",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      <span
        data-slot="radio-group-indicator"
        className={cn(
          "absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary transition-transform duration-150 ease-out",
          checked ? "scale-100" : "scale-0"
        )}
        aria-hidden="true"
      />
    </button>
  )
}
