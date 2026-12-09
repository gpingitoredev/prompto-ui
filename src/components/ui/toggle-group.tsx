import * as React from "react"
import { cn } from "@/lib/utils"
import { toggleVariants, type ToggleSize, type ToggleVariant } from "@/components/ui/toggle"

/** "segmented": controllo a segmenti con binario incassato e pastiglia in rilievo sulla voce attiva. */
export type ToggleGroupVariant = ToggleVariant | "segmented"

type ToggleGroupCtx = {
  type: "single" | "multiple"
  values: string[]
  toggle: (v: string) => void
  variant: ToggleGroupVariant
  size: ToggleSize
  spacing: number
  disabled: boolean
  focusable: string | undefined
}

const Ctx = React.createContext<ToggleGroupCtx | null>(null)
function useToggleGroup() {
  const c = React.useContext(Ctx)
  if (!c) throw new Error("ToggleGroupItem va usato dentro <ToggleGroup>")
  return c
}

type Common = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "dir"> & {
  variant?: ToggleGroupVariant
  size?: ToggleSize
  /** Spazio tra gli elementi in px: 0 li unisce in un unico blocco */
  spacing?: number
  disabled?: boolean
  orientation?: "horizontal" | "vertical"
}

type Single = Common & {
  type: "single"
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

type Multiple = Common & {
  type: "multiple"
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

export type ToggleGroupProps = Single | Multiple

export function ToggleGroup(props: ToggleGroupProps) {
  const {
    type,
    value,
    defaultValue,
    onValueChange,
    variant = "default",
    size = "default",
    spacing = 0,
    disabled = false,
    orientation = "horizontal",
    className,
    children,
    onKeyDown,
    style,
    ...rest
  } = props
  const toArray = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : v ? [v] : [])
  const [internal, setInternal] = React.useState<string[]>(toArray(defaultValue))
  const [first, setFirst] = React.useState<string>()
  const ref = React.useRef<HTMLDivElement>(null)
  const values = value !== undefined ? toArray(value) : internal

  const toggle = (v: string) => {
    const next = type === "single" ? (values.includes(v) ? [] : [v]) : values.includes(v) ? values.filter((x) => x !== v) : [...values, v]
    if (value === undefined) setInternal(next)
    if (type === "single") (onValueChange as ((v: string) => void) | undefined)?.(next[0] ?? "")
    else (onValueChange as ((v: string[]) => void) | undefined)?.(next)
  }

  React.useLayoutEffect(() => {
    const el = ref.current?.querySelector<HTMLButtonElement>('[data-slot="toggle-group-item"]:not(:disabled)')
    setFirst(el?.dataset.value)
  }, [children])

  const focusable = values.find((v) => ref.current?.querySelector(`[data-value="${CSS.escape(v)}"]:not(:disabled)`)) ?? first

  return (
    <Ctx.Provider value={{ type, values, toggle, variant, size, spacing, disabled, focusable }}>
      <div
        ref={ref}
        role="group"
        data-slot="toggle-group"
        data-variant={variant}
        data-size={size}
        data-spacing={spacing}
        aria-orientation={orientation}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.defaultPrevented) return
          const prevKey = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp"
          const nextKey = orientation === "horizontal" ? "ArrowRight" : "ArrowDown"
          if (![prevKey, nextKey, "Home", "End"].includes(e.key)) return
          const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[data-slot="toggle-group-item"]:not(:disabled)'))
          const i = items.indexOf(document.activeElement as HTMLButtonElement)
          if (i === -1) return
          e.preventDefault()
          const next =
            e.key === "Home" ? items[0] : e.key === "End" ? items.at(-1) : items[(i + (e.key === nextKey ? 1 : -1) + items.length) % items.length]
          next?.focus()
        }}
        style={{ gap: spacing ? `${spacing}px` : undefined, ...style }}
        className={cn(
          "group/toggle-group flex w-fit items-center rounded-[10px]",
          orientation === "vertical" && "flex-col items-stretch",
          spacing === 0 && variant === "outline" && "shadow-[0_1px_2px_rgb(0_0_0/0.05)]",
          variant === "segmented" &&
            "gap-0.5 rounded-xl bg-muted/70 p-1 shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.04)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--input)]",
          className
        )}
        {...rest}
      >
        {children}
      </div>
    </Ctx.Provider>
  )
}

const segmentedItem = cn(
  "rounded-[9px] text-muted-foreground hover:bg-transparent hover:text-foreground motion-safe:active:scale-[0.97]",
  "data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06),0_2px_8px_-2px_rgb(0_0_0/0.08)] data-[state=on]:hover:bg-card",
  "dark:data-[state=on]:bg-input/50 dark:data-[state=on]:hover:bg-input/50 dark:data-[state=on]:shadow-[inset_0_1px_0_rgb(255_255_255/0.07),0_1px_2px_rgb(0_0_0/0.3)]",
  "data-[state=on]:[&_svg]:text-brand"
)

export interface ToggleGroupItemProps extends Omit<React.ComponentProps<"button">, "value"> {
  value: string
  variant?: ToggleGroupVariant
  size?: ToggleSize
}

export function ToggleGroupItem({ value, variant, size, className, disabled, onClick, ...props }: ToggleGroupItemProps) {
  const g = useToggleGroup()
  const on = g.values.includes(value)
  const v = variant ?? g.variant
  const segmented = v === "segmented"
  const sz = size ?? g.size

  return (
    <button
      type="button"
      data-slot="toggle-group-item"
      data-value={value}
      data-state={on ? "on" : "off"}
      data-spacing={g.spacing}
      aria-pressed={on}
      disabled={disabled || g.disabled}
      tabIndex={g.focusable === value ? 0 : -1}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) g.toggle(value)
      }}
      className={cn(
        toggleVariants({ variant: segmented ? "default" : v, size: sz }),
        "w-auto min-w-0 shrink-0 px-3 focus:z-10 focus-visible:z-10",
        segmented && [segmentedItem, sz === "sm" ? "h-7" : sz === "lg" ? "h-9" : "h-8"],
        !segmented && g.spacing === 0 && [
          "rounded-none motion-safe:active:scale-100",
          "group-aria-[orientation=horizontal]/toggle-group:first:rounded-l-[10px] group-aria-[orientation=horizontal]/toggle-group:last:rounded-r-[10px]",
          "group-aria-[orientation=vertical]/toggle-group:first:rounded-t-[10px] group-aria-[orientation=vertical]/toggle-group:last:rounded-b-[10px]",
          v === "outline" &&
            "group-aria-[orientation=horizontal]/toggle-group:-ml-px group-aria-[orientation=horizontal]/toggle-group:first:ml-0 group-aria-[orientation=vertical]/toggle-group:-mt-px group-aria-[orientation=vertical]/toggle-group:first:mt-0 data-[state=on]:z-[1]",
        ],
        className
      )}
      {...props}
    />
  )
}
