import * as React from "react"
import { cn } from "@/lib/utils"

type TabsCtx = { value: string; setValue: (v: string) => void; id: string }
const Ctx = React.createContext<TabsCtx | null>(null)
function useTabs() {
  const c = React.useContext(Ctx)
  if (!c) throw new Error("I componenti Tabs vanno usati dentro <Tabs>")
  return c
}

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
      <div data-slot="tabs" className={cn("flex flex-col gap-2", className)} {...props} />
    </Ctx.Provider>
  )
}

export function TabsList({ className, onKeyDown, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="tablist"
      data-slot="tabs-list"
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
      className={cn("inline-flex h-10 w-fit items-center justify-center gap-0.5 rounded-xl bg-muted/80 p-1 text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/25", className)}
      {...props}
    />
  )
}

export function TabsTrigger({ value, className, ...props }: React.ComponentProps<"button"> & { value: string }) {
  const t = useTabs()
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
        "inline-flex h-full flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[9px] px-3 text-sm font-semibold text-muted-foreground outline-none transition-[color,background-color,box-shadow] duration-150 hover:text-foreground",
        "focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-50",
        "data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-[0_0_0_1px_var(--border),0_1px_3px_rgb(0_0_0/0.08)] dark:data-[state=active]:bg-input/50 dark:data-[state=active]:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  )
}
