import * as React from "react"
import { ChevronRightIcon, ChevronsUpDownIcon, PanelLeftIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/* ───────────────────────── Utilità interne ───────────────────────── */

type AnyProps = Record<string, unknown>

function composeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<T | null>).current = node
    }
  }
}

function Slot({ children, ...props }: AnyProps & { children?: React.ReactNode }) {
  if (!React.isValidElement(children)) return null
  const child = children as React.ReactElement<AnyProps>
  const merged: AnyProps = { ...props, ...child.props }
  for (const key of Object.keys(props)) {
    const ours = props[key]
    const theirs = child.props[key]
    if (/^on[A-Z]/.test(key) && typeof ours === "function" && typeof theirs === "function") {
      merged[key] = (...args: unknown[]) => {
        theirs(...args)
        ours(...args)
      }
    }
  }
  merged.className = cn(props.className as string, child.props.className as string)
  merged.ref = composeRefs(props.ref as React.Ref<unknown>, child.props.ref as React.Ref<unknown>)
  return React.cloneElement(child, merged)
}

/** true sotto il breakpoint indicato; valore corretto già al primo render sul client. */
function useIsMobile(breakpoint: number) {
  const query = `(max-width: ${breakpoint - 1}px)`
  return React.useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener("change", onChange)
      return () => mql.removeEventListener("change", onChange)
    },
    () => window.matchMedia(query).matches,
    () => false
  )
}

const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_ICON = "3.25rem"

/* ───────────────────────── Contesto ───────────────────────── */

export interface SidebarLabels {
  /** Etichetta del pulsante che mostra/nasconde la barra. */
  toggle: (open: boolean) => string
  /** Titolo (per i lettori di schermo) del pannello mobile. */
  mobileTitle: string
  /** Annuncio aria-live dopo ogni cambio di stato. */
  announce: (open: boolean) => string
}

export const sidebarLabelsIt: SidebarLabels = {
  toggle: (open) => (open ? "Comprimi barra laterale" : "Espandi barra laterale"),
  mobileTitle: "Menu di navigazione",
  announce: (open) => (open ? "Barra laterale espansa" : "Barra laterale compressa a icone"),
}

type SidebarContextValue = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggle: () => void
  labels: SidebarLabels
  shortcut: string | false
  sidebarId: string
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null)

/** Stato e azioni della sidebar più vicina (per costruire controlli personalizzati). */
export function useSidebar() {
  const ctx = React.useContext(SidebarContext)
  if (!ctx) throw new Error("useSidebar va usato dentro <SidebarProvider>")
  return ctx
}

export interface SidebarProviderProps extends React.ComponentProps<"div"> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Tasto che con ⌘ (Mac) o Ctrl mostra/nasconde la barra. `false` per disattivarlo. Default: "b". */
  shortcut?: string | false
  /** Larghezza in px sotto la quale la barra diventa un pannello off-canvas. Default: 768. */
  mobileBreakpoint?: number
  labels?: Partial<SidebarLabels>
}

export function SidebarProvider({
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  shortcut = "b",
  mobileBreakpoint = 768,
  labels: labelsProp,
  className,
  style,
  children,
  ...props
}: SidebarProviderProps) {
  const labels = { ...sidebarLabelsIt, ...labelsProp }
  const isMobile = useIsMobile(mobileBreakpoint)
  const [internal, setInternal] = React.useState(defaultOpen)
  const open = openProp ?? internal
  const [openMobile, setOpenMobile] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState("")
  const id = React.useId()
  const announceRef = React.useRef(labels.announce)
  announceRef.current = labels.announce

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInternal(next)
      onOpenChange?.(next)
      setAnnouncement(announceRef.current(next))
    },
    [openProp, onOpenChange]
  )
  const toggle = React.useCallback(() => {
    if (isMobile) setOpenMobile((o) => !o)
    else setOpen(!open)
  }, [isMobile, open, setOpen])

  // Scorciatoia globale ⌘/Ctrl + tasto (ignorata mentre si scrive in un campo)
  React.useEffect(() => {
    if (!shortcut) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== shortcut.toLowerCase() || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      e.preventDefault()
      toggle()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [shortcut, toggle])

  return (
    <SidebarContext.Provider
      value={{
        state: open ? "expanded" : "collapsed",
        open,
        setOpen,
        openMobile,
        setOpenMobile,
        isMobile,
        toggle,
        labels,
        shortcut,
        sidebarId: `${id}-sidebar`,
      }}
    >
      <div
        data-slot="sidebar-wrapper"
        style={{ "--sidebar-width": SIDEBAR_WIDTH, "--sidebar-width-icon": SIDEBAR_WIDTH_ICON, ...style } as React.CSSProperties}
        className={cn("flex min-h-svh w-full has-data-[variant=inset]:bg-sidebar", className)}
        {...props}
      >
        {children}
        <span role="status" aria-live="polite" className="sr-only">
          {announcement}
        </span>
      </div>
    </SidebarContext.Provider>
  )
}

/* ───────────────────────── Sidebar ───────────────────────── */

export interface SidebarProps extends React.ComponentProps<"aside"> {
  side?: "left" | "right"
  /** `sidebar`: a filo con bordo. `floating`: card staccata. `inset`: il contenuto principale diventa una card. */
  variant?: "sidebar" | "floating" | "inset"
  /** `icon`: si comprime a una colonna di icone. `offcanvas`: scompare del tutto. `none`: fissa. */
  collapsible?: "icon" | "offcanvas" | "none"
}

export function Sidebar({ side = "left", variant = "sidebar", collapsible = "icon", className, children, style, ...props }: SidebarProps) {
  const ctx = useSidebar()

  if (ctx.isMobile) {
    return (
      <Sheet open={ctx.openMobile} onOpenChange={ctx.setOpenMobile}>
        <SheetContent
          side={side}
          showCloseButton={false}
          data-slot="sidebar-mobile"
          style={{ "--sidebar-width": SIDEBAR_WIDTH, width: "min(var(--sidebar-width), 85vw)" } as React.CSSProperties}
          className="gap-0 overflow-hidden bg-sidebar p-0 text-sidebar-foreground sm:max-w-none"
        >
          <SheetTitle className="sr-only">{ctx.labels.mobileTitle}</SheetTitle>
          <div data-state="expanded" data-collapsible="" className="group/sidebar flex h-full w-full flex-col">
            {children}
          </div>
        </SheetContent>
      </Sheet>
    )
  }

  const collapsed = collapsible !== "none" && ctx.state === "collapsed"
  const padded = variant === "floating" || variant === "inset"

  return (
    <aside
      id={ctx.sidebarId}
      data-slot="sidebar"
      data-state={collapsible === "none" ? "expanded" : ctx.state}
      data-collapsible={collapsed ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      style={style}
      className={cn(
        "group/sidebar peer relative flex shrink-0 text-sidebar-foreground",
        "transition-[width] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        "w-(--sidebar-width)",
        collapsed && collapsible === "icon" && (padded ? "w-[calc(var(--sidebar-width-icon)+1rem)]" : "w-(--sidebar-width-icon)"),
        collapsed && collapsible === "offcanvas" && "w-0",
        padded && "p-2",
        side === "right" && "order-last",
        className
      )}
      {...props}
    >
      <div
        data-slot="sidebar-inner"
        inert={collapsed && collapsible === "offcanvas"}
        className={cn(
          "flex size-full min-w-0 flex-col overflow-hidden bg-sidebar",
          variant === "sidebar" && (side === "left" ? "border-r border-sidebar-border" : "border-l border-sidebar-border"),
          variant === "floating" &&
            "rounded-2xl shadow-[0_0_0_1px_var(--sidebar-border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.14)] dark:shadow-[0_0_0_1px_var(--sidebar-border),inset_0_1px_0_rgb(255_255_255/0.05)]",
          collapsed && collapsible === "offcanvas" && "opacity-0"
        )}
      >
        {children}
      </div>
    </aside>
  )
}

export interface SidebarTriggerProps extends React.ComponentProps<"button"> {
  /** Mostra un tooltip con l'etichetta e la scorciatoia. Default: true. */
  showTooltip?: boolean
}

export function SidebarTrigger({ className, onClick, showTooltip = true, ...props }: SidebarTriggerProps) {
  const ctx = useSidebar()
  const expanded = ctx.isMobile ? ctx.openMobile : ctx.open
  const label = ctx.labels.toggle(expanded)
  const button = (
    <Button
      variant="ghost"
      size="icon-sm"
      data-slot="sidebar-trigger"
      aria-label={label}
      aria-expanded={expanded}
      aria-controls={ctx.isMobile ? undefined : ctx.sidebarId}
      aria-keyshortcuts={ctx.shortcut ? `Meta+${ctx.shortcut.toUpperCase()} Control+${ctx.shortcut.toUpperCase()}` : undefined}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) ctx.toggle()
      }}
      className={cn("text-muted-foreground hover:text-foreground", className)}
      {...props}
    >
      <PanelLeftIcon className={cn("transition-transform duration-200 motion-reduce:transition-none", !expanded && "scale-x-[-1]")} />
    </Button>
  )
  if (!showTooltip) return button
  return (
    <Tooltip delayDuration={400}>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="bottom">
        {label}
        {ctx.shortcut && (
          <KbdGroup>
            <Kbd>{isMac() ? "⌘" : "Ctrl"}</Kbd>
            <Kbd>{ctx.shortcut.toUpperCase()}</Kbd>
          </KbdGroup>
        )}
      </TooltipContent>
    </Tooltip>
  )
}

/** Bordo cliccabile della barra: un clic la comprime o la espande; al passaggio si accende una linea violet. */
export function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
  const ctx = useSidebar()
  if (ctx.isMobile) return null
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      data-slot="sidebar-rail"
      onClick={ctx.toggle}
      className={cn(
        "absolute inset-y-0 z-20 hidden w-4 cursor-ew-resize sm:flex",
        "group-data-[side=left]/sidebar:-right-2 group-data-[side=right]/sidebar:-left-2",
        "after:absolute after:inset-y-3 after:left-1/2 after:w-[2px] after:-translate-x-1/2 after:rounded-full after:transition-colors after:duration-150",
        "hover:after:bg-brand/50",
        className
      )}
      {...props}
    />
  )
}

/** Area principale accanto alla sidebar. Con variant="inset" diventa una card in rilievo. */
export function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "relative flex min-w-0 flex-1 flex-col bg-background",
        "md:peer-data-[variant=inset]:my-2 md:peer-data-[variant=inset]:mr-2 md:peer-data-[variant=inset]:rounded-2xl",
        "md:peer-data-[variant=inset]:shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:md:peer-data-[variant=inset]:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.04)]",
        className
      )}
      {...props}
    />
  )
}

/* ───────────────────────── Struttura ───────────────────────── */

export function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-header" className={cn("flex flex-col gap-2 p-2", className)} {...props} />
}

export function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" className={cn("mt-auto flex flex-col gap-2 p-2", className)} {...props} />
}

export function SidebarSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="separator" data-slot="sidebar-separator" className={cn("mx-3 h-px shrink-0 bg-sidebar-border", className)} {...props} />
}

export function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-1 overflow-x-hidden overflow-y-auto [scrollbar-width:thin]",
        "group-data-[collapsible=icon]/sidebar:overflow-y-auto",
        className
      )}
      {...props}
    />
  )
}

export function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="group" data-slot="sidebar-group" className={cn("relative flex w-full min-w-0 flex-col px-2 py-1.5", className)} {...props} />
}

export function SidebarGroupLabel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-label"
      className={cn(
        "flex h-8 shrink-0 items-center overflow-hidden px-2.5 text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap text-muted-foreground uppercase",
        "transition-[height,opacity] duration-200 ease-out motion-reduce:transition-none",
        "group-data-[collapsible=icon]/sidebar:h-2 group-data-[collapsible=icon]/sidebar:opacity-0",
        className
      )}
      {...props}
    />
  )
}

export function SidebarGroupContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-group-content" className={cn("w-full text-sm", className)} {...props} />
}

/* ───────────────────────── Menu ───────────────────────── */

export function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="sidebar-menu" className={cn("flex w-full min-w-0 list-none flex-col gap-0.5", className)} {...props} />
}

export function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" className={cn("group/menu-item relative list-none", className)} {...props} />
}

const menuButtonSizes = {
  default: "h-9 text-sm",
  sm: "h-8 text-[13px]",
  lg: "h-12 gap-3 px-2 group-data-[collapsible=icon]/sidebar:h-9 group-data-[collapsible=icon]/sidebar:px-0.5",
} as const

const menuButtonClass = cn(
  "relative flex w-full cursor-pointer items-center gap-2.5 overflow-hidden rounded-[10px] px-2.5 text-left font-medium whitespace-nowrap text-sidebar-foreground/75 outline-none select-none",
  "transition-[background-color,color,width,height,padding,transform] duration-150 ease-out motion-safe:active:scale-[0.98]",
  "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-4 focus-visible:ring-brand/25",
  "aria-expanded:text-sidebar-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  // Voce attiva in luce violet, con barretta luminosa a sinistra
  "data-[active=true]:bg-brand/10 data-[active=true]:font-semibold data-[active=true]:text-brand dark:data-[active=true]:bg-brand/15",
  "before:absolute before:top-1/2 before:left-0 before:h-4 before:w-[3px] before:-translate-y-1/2 before:rounded-r-full before:bg-brand before:opacity-0 before:shadow-[0_0_8px_var(--brand)] before:transition-opacity data-[active=true]:before:opacity-100",
  "[&>svg]:size-4 [&>svg]:shrink-0 [&>svg:not([class*='text-'])]:text-muted-foreground hover:[&>svg:not([class*='text-'])]:text-foreground data-[active=true]:[&>svg]:text-brand!",
  "[&>span:not([data-slot])]:min-w-0 [&>span:not([data-slot])]:truncate",
  "group-data-[collapsible=icon]/sidebar:w-9 group-data-[collapsible=icon]/sidebar:px-2.5"
)

export interface SidebarMenuButtonProps extends React.ComponentProps<"button"> {
  asChild?: boolean
  /** Voce della pagina corrente: luce violet e aria-current="page". */
  isActive?: boolean
  /** Testo del tooltip mostrato quando la barra è compressa a icone. */
  tooltip?: React.ReactNode
  size?: keyof typeof menuButtonSizes
}

export function SidebarMenuButton({ asChild, isActive = false, tooltip, size = "default", className, onClick, ...props }: SidebarMenuButtonProps) {
  const ctx = useSidebar()
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = e.currentTarget
    // Voce che apre qualcosa (sotto-menu o menu a tendina) invece di navigare
    const isToggle = el.hasAttribute("aria-expanded")
    const isSubmenuToggle = isToggle && !el.hasAttribute("aria-haspopup")
    // Barra a icone + voce con sotto-menu: espande la barra e apre il gruppo
    if (isSubmenuToggle && !ctx.isMobile && ctx.state === "collapsed") {
      ctx.setOpen(true)
      if (el.getAttribute("aria-expanded") === "true") return
    }
    onClick?.(e)
    // Su mobile, scegliere una destinazione chiude il pannello
    if (ctx.isMobile && !isToggle && !e.defaultPrevented) ctx.setOpenMobile(false)
  }
  const buttonProps = {
    "data-slot": "sidebar-menu-button",
    "data-active": isActive,
    "data-size": size,
    "aria-current": isActive ? ("page" as const) : undefined,
    onClick: handleClick,
    className: cn(menuButtonClass, menuButtonSizes[size], className),
    ...props,
  }
  const button = asChild ? <Slot {...buttonProps} /> : <button type="button" {...buttonProps} />
  if (!tooltip) return button
  return (
    <Tooltip delayDuration={0} disabled={ctx.state !== "collapsed" || ctx.isMobile}>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={12}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  )
}

export interface SidebarMenuBadgeProps extends React.ComponentProps<"span"> {
  /** `brand` per contatori che richiedono attenzione. */
  variant?: "default" | "brand"
}

/** Contatore a pillola a destra della voce; con la barra a icone diventa un pallino sull'icona. */
export function SidebarMenuBadge({ className, variant = "default", ...props }: SidebarMenuBadgeProps) {
  return (
    <span
      data-slot="sidebar-menu-badge"
      data-variant={variant}
      className={cn(
        "pointer-events-none ml-auto inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums ring-1 ring-inset",
        "bg-sidebar-accent text-muted-foreground ring-sidebar-border [[data-active=true]>&]:bg-brand/15 [[data-active=true]>&]:text-brand [[data-active=true]>&]:ring-brand/20",
        "data-[variant=brand]:bg-brand data-[variant=brand]:text-brand-foreground data-[variant=brand]:ring-transparent data-[variant=brand]:shadow-[0_2px_8px_-2px_var(--brand)]",
        "transition-[opacity,scale] duration-200",
        "group-data-[collapsible=icon]/sidebar:absolute group-data-[collapsible=icon]/sidebar:top-1 group-data-[collapsible=icon]/sidebar:right-1 group-data-[collapsible=icon]/sidebar:size-2 group-data-[collapsible=icon]/sidebar:min-w-0 group-data-[collapsible=icon]/sidebar:p-0",
        "group-data-[collapsible=icon]/sidebar:bg-brand group-data-[collapsible=icon]/sidebar:text-[0px] group-data-[collapsible=icon]/sidebar:ring-2 group-data-[collapsible=icon]/sidebar:ring-sidebar",
        className
      )}
      {...props}
    />
  )
}

/** Chevron per le voci con sotto-menu: ruota quando il Collapsible che le contiene è aperto. */
export function SidebarMenuChevron({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <ChevronRightIcon
      aria-hidden="true"
      data-slot="sidebar-menu-chevron"
      className={cn(
        "ml-auto size-3.5! text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        "group-data-[state=open]/collapsible:rotate-90",
        className
      )}
      {...props}
    />
  )
}

/* ───────────────────────── Sotto-menu ───────────────────────── */

export function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      className={cn(
        "relative ml-[17px] flex min-w-0 list-none flex-col gap-0.5 border-l border-sidebar-border py-1 pl-2.5",
        "group-data-[collapsible=icon]/sidebar:hidden",
        className
      )}
      {...props}
    />
  )
}

export function SidebarMenuSubItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-sub-item" className={cn("relative list-none", className)} {...props} />
}

export interface SidebarMenuSubButtonProps extends React.ComponentProps<"a"> {
  asChild?: boolean
  isActive?: boolean
}

export function SidebarMenuSubButton({ asChild, isActive = false, className, onClick, ...props }: SidebarMenuSubButtonProps) {
  const ctx = useSidebar()
  const subProps = {
    "data-slot": "sidebar-menu-sub-button",
    "data-active": isActive,
    "aria-current": isActive ? ("page" as const) : undefined,
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(e)
      if (ctx.isMobile && !e.defaultPrevented) ctx.setOpenMobile(false)
    },
    className: cn(
      "relative flex h-8 min-w-0 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium whitespace-nowrap text-sidebar-foreground/65 outline-none",
      "transition-[background-color,color] duration-150 hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-4 focus-visible:ring-brand/25",
      "data-[active=true]:bg-brand/[0.07] data-[active=true]:font-semibold data-[active=true]:text-brand",
      // Il tratto della guida verticale si accende accanto alla voce attiva
      "before:absolute before:inset-y-1.5 before:-left-[11px] before:w-[2px] before:rounded-full before:bg-brand before:opacity-0 before:transition-opacity data-[active=true]:before:opacity-100",
      "[&>svg]:size-3.5 [&>svg]:shrink-0 [&>span:not([data-slot])]:truncate",
      className
    ),
    ...props,
  }
  if (asChild) return <Slot {...subProps} />
  return <a {...subProps} />
}

/* ───────────────────────── Card utente ───────────────────────── */

export interface SidebarUserCardProps extends React.ComponentProps<"button"> {
  name: string
  email?: string
  avatarSrc?: string
  /** Iniziali mostrate senza immagine. Default: dalle iniziali del nome. */
  fallback?: string
  /** Icona a destra (default: frecce su/giù, per un menu account). */
  icon?: React.ReactNode
}

/** Card utente per il footer: avatar, nome ed email; con la barra a icone resta solo l'avatar. */
export function SidebarUserCard({ name, email, avatarSrc, fallback, icon, className, ...props }: SidebarUserCardProps) {
  const ctx = useSidebar()
  const initials =
    fallback ??
    name
      .split(/\s+/)
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase()
  const button = (
    <button
      type="button"
      data-slot="sidebar-user-card"
      className={cn(
        menuButtonClass,
        "h-14 gap-3 px-2 text-sidebar-foreground",
        "bg-sidebar-accent/40 shadow-[inset_0_0_0_1px_var(--sidebar-border)] hover:bg-sidebar-accent aria-expanded:bg-sidebar-accent",
        "group-data-[collapsible=icon]/sidebar:h-9 group-data-[collapsible=icon]/sidebar:bg-transparent group-data-[collapsible=icon]/sidebar:px-0.5 group-data-[collapsible=icon]/sidebar:shadow-none",
        className
      )}
      {...props}
    >
      <Avatar src={avatarSrc} alt="" fallback={initials} className="size-8 rounded-[10px] [&>span]:rounded-[10px]" />
      <span data-slot="sidebar-user-text" className="flex min-w-0 flex-1 flex-col leading-tight">
        <span className="truncate text-sm font-semibold">{name}</span>
        {email && <span className="truncate text-xs font-normal text-muted-foreground">{email}</span>}
      </span>
      {icon ?? <ChevronsUpDownIcon aria-hidden="true" className="ml-auto size-4 text-muted-foreground" />}
    </button>
  )
  return (
    <Tooltip delayDuration={0} disabled={ctx.state !== "collapsed" || ctx.isMobile}>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={12}>
        {name}
      </TooltipContent>
    </Tooltip>
  )
}
