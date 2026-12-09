import * as React from "react"
import { cn } from "@/lib/utils"

type TabsCtx = { value: string; setValue: (v: string) => void; id: string }
const Ctx = React.createContext<TabsCtx | null>(null)
function useTabs() {
  const c = React.useContext(Ctx)
  if (!c) throw new Error("I componenti Tabs vanno usati dentro <Tabs>")
  return c
}

type TabsVariant = "segmented" | "underline"
const VariantCtx = React.createContext<TabsVariant>("segmented")

export interface TabsProps extends React.ComponentProps<"div"> {
  defaultValue: string
  value?: string
  onValueChange?: (v: string) => void
}

export function Tabs({ defaultValue, value, onValueChange, className, ...props }: TabsProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const id = React.useId()
  const current = value ?? internal
  const setValue = React.useCallback(
    (v: string) => {
      if (value === undefined) setInternal(v)
      onValueChange?.(v)
    },
    [value, onValueChange]
  )
  return (
    <Ctx.Provider value={{ value: current, setValue, id }}>
      <div data-slot="tabs" className={cn("flex flex-col gap-3", className)} {...props} />
    </Ctx.Provider>
  )
}

export interface TabsListProps extends React.ComponentProps<"div"> {
  /** `segmented` (default): pillola incassata con la scheda attiva in rilievo. `underline`: linea di luce violet sotto la scheda attiva. */
  variant?: TabsVariant
}

export function TabsList({ className, onKeyDown, variant = "segmented", ...props }: TabsListProps) {
  return (
    <VariantCtx.Provider value={variant}>
      <div
        role="tablist"
        data-slot="tabs-list"
        data-variant={variant}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return
          const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'))
          const i = tabs.indexOf(document.activeElement as HTMLButtonElement)
          const next =
            e.key === "Home" ? tabs[0] : e.key === "End" ? tabs.at(-1) : tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length]
          e.preventDefault()
          next?.focus()
          next?.click()
        }}
        className={cn(
          variant === "segmented" &&
            "inline-flex h-10 w-fit items-center justify-center gap-0.5 rounded-xl bg-muted/70 p-1 text-muted-foreground shadow-[inset_0_0_0_1px_var(--border),inset_0_1px_2px_rgb(0_0_0/0.04)] dark:bg-input/25 dark:shadow-[inset_0_0_0_1px_var(--border)]",
          variant === "underline" &&
            "inline-flex h-10 w-fit items-stretch gap-5 text-muted-foreground shadow-[inset_0_-1px_0_var(--border)]",
          className
        )}
        {...props}
      />
    </VariantCtx.Provider>
  )
}

export function TabsTrigger({ value, className, ...props }: React.ComponentProps<"button"> & { value: string }) {
  const t = useTabs()
  const variant = React.useContext(VariantCtx)
  const active = t.value === value
  return (
    <button
      type="button"
      role="tab"
      data-slot="tabs-trigger"
      data-state={active ? "active" : "inactive"}
      id={`${t.id}-tab-${value}`}
      aria-selected={active}
      aria-controls={`${t.id}-panel-${value}`}
      tabIndex={active ? 0 : -1}
      onClick={() => t.setValue(value)}
      className={cn(
        "relative inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap text-sm font-semibold tracking-[-0.005em] text-muted-foreground outline-none select-none",
        "transition-[color,background-color,box-shadow,transform] duration-150 ease-out hover:text-foreground",
        "disabled:pointer-events-none disabled:opacity-45",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:transition-colors data-[state=active]:[&_svg]:text-brand",
        variant === "segmented" && [
          "h-full flex-1 rounded-[9px] px-3 motion-safe:active:scale-[0.97]",
          "focus-visible:ring-4 focus-visible:ring-brand/25",
          "hover:bg-background/50 dark:hover:bg-input/30",
          "data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.06),0_2px_8px_-2px_rgb(0_0_0/0.08)]",
          "dark:data-[state=active]:bg-input/60 dark:data-[state=active]:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.07)]",
        ],
        variant === "underline" && [
          "h-full px-0.5 focus-visible:text-foreground",
          "after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-brand after:opacity-0 after:transition-[opacity,transform] after:duration-200 after:ease-out after:scale-x-50",
          "data-[state=active]:text-foreground data-[state=active]:after:opacity-100 data-[state=active]:after:scale-x-100 data-[state=active]:after:shadow-[0_0_10px_var(--brand)]",
          "focus-visible:before:absolute focus-visible:before:-inset-x-2 focus-visible:before:inset-y-1.5 focus-visible:before:rounded-lg focus-visible:before:ring-4 focus-visible:before:ring-brand/25",
        ],
        className
      )}
      {...props}
    />
  )
}

export function TabsContent({ value, className, ...props }: React.ComponentProps<"div"> & { value: string }) {
  const t = useTabs()
  if (t.value !== value) return null
  return (
    <div
      role="tabpanel"
      data-slot="tabs-content"
      id={`${t.id}-panel-${value}`}
      aria-labelledby={`${t.id}-tab-${value}`}
      tabIndex={0}
      className={cn(
        "flex-1 rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-brand/20",
        "motion-safe:animate-[prompto-tabs-in_200ms_cubic-bezier(0.2,0.8,0.2,1)]",
        className
      )}
      {...props}
    >
      <style href="prompto-tabs" precedence="prompto">{`@keyframes prompto-tabs-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}`}</style>
      {props.children}
    </div>
  )
}
