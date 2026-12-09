import * as React from "react"
import { createPortal } from "react-dom"
import { Bell, BellOff, Check, CheckCheck } from "lucide-react"
import { cn } from "@/lib/utils"

const keyframes = `@keyframes prompto-bell-ring{0%,100%{transform:rotate(0)}15%{transform:rotate(14deg)}30%{transform:rotate(-12deg)}45%{transform:rotate(8deg)}60%{transform:rotate(-5deg)}75%{transform:rotate(2deg)}}@keyframes prompto-bell-ping{0%{box-shadow:0 0 0 0 color-mix(in oklch,var(--brand) 45%,transparent)}100%{box-shadow:0 0 0 8px transparent}}@keyframes prompto-notification-in{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}`

/* ───────────────── Tempo relativo ───────────────── */

const rtf = new Intl.RelativeTimeFormat("it", { numeric: "auto", style: "long" })

/** Restituisce un tempo relativo in italiano (es. "5 minuti fa", "ieri", "2 settimane fa"). */
export function formatRelativeTime(date: Date | string | number, now: number = Date.now()) {
  const diff = (new Date(date).getTime() - now) / 1000
  const abs = Math.abs(diff)
  if (abs < 45) return "adesso"
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["minute", 60],
    ["hour", 3600],
    ["day", 86400],
    ["week", 604800],
    ["month", 2629800],
    ["year", 31557600],
  ]
  let unit: Intl.RelativeTimeFormatUnit = "minute"
  let size = 60
  for (const [u, s] of units) {
    if (abs >= s * 0.95) {
      unit = u
      size = s
    }
  }
  return rtf.format(Math.round(diff / size), unit)
}

/* ───────────────── Tipi ───────────────── */

export interface NotificationItem {
  id: string
  title: React.ReactNode
  description?: React.ReactNode
  time: Date | string | number
  read?: boolean
  /** URL dell'immagine dell'avatar. */
  avatar?: string
  /** Iniziali mostrate se manca l'immagine. */
  initials?: string
  /** Icona al posto dell'avatar (notifiche di sistema). */
  icon?: React.ReactNode
  /** Contenuto extra sotto al testo (es. pulsanti Accetta/Rifiuta). */
  action?: React.ReactNode
}

export interface NotificationCenterProps {
  notifications: NotificationItem[]
  onMarkRead?: (id: string) => void
  onMarkAllRead?: () => void
  onItemClick?: (item: NotificationItem) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  title?: React.ReactNode
  /** Contenuto in fondo al pannello (es. link "Vedi tutte"). */
  footer?: React.ReactNode
  align?: "start" | "end"
  className?: string
}

/* ───────────────── Componente ───────────────── */

export function NotificationCenter({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onItemClick,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  title = "Notifiche",
  footer,
  align = "end",
  className,
}: NotificationCenterProps) {
  const [openInternal, setOpenInternal] = React.useState(defaultOpen)
  const open = openProp ?? openInternal
  const [tab, setTab] = React.useState<"all" | "unread">("all")
  const [pos, setPos] = React.useState<{ top: number; left: number } | null>(null)
  const [now, setNow] = React.useState(() => Date.now())
  const [ringing, setRinging] = React.useState(false)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)
  const id = React.useId()

  const unread = notifications.filter((n) => !n.read).length
  const prevUnread = React.useRef(unread)
  const list = tab === "unread" ? notifications.filter((n) => !n.read) : notifications

  const setOpen = React.useCallback(
    (v: boolean) => {
      if (openProp === undefined) setOpenInternal(v)
      onOpenChange?.(v)
    },
    [openProp, onOpenChange]
  )

  // Campanella che oscilla quando arrivano nuove notifiche
  React.useEffect(() => {
    if (unread > prevUnread.current) {
      setRinging(true)
      const t = window.setTimeout(() => setRinging(false), 900)
      prevUnread.current = unread
      return () => window.clearTimeout(t)
    }
    prevUnread.current = unread
  }, [unread])

  // Aggiorna i tempi relativi mentre il pannello è aperto
  React.useEffect(() => {
    if (!open) return
    setNow(Date.now())
    const t = window.setInterval(() => setNow(Date.now()), 30000)
    return () => window.clearInterval(t)
  }, [open])

  // Posizionamento
  const place = React.useCallback(() => {
    const trigger = triggerRef.current
    const panel = panelRef.current
    if (!trigger || !panel) return
    const r = trigger.getBoundingClientRect()
    const w = panel.offsetWidth
    const h = panel.offsetHeight
    const vw = window.innerWidth
    const vh = window.innerHeight
    let left = align === "end" ? r.right - w : r.left
    left = Math.min(Math.max(8, left), vw - w - 8)
    let top = r.bottom + 8
    if (top + h > vh - 8 && r.top - h - 8 > 8) top = r.top - h - 8
    setPos({ top, left })
  }, [align])

  React.useLayoutEffect(() => {
    if (!open) {
      setPos(null)
      return
    }
    place()
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    return () => {
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
    }
  }, [open, place, tab, notifications.length])

  // Focus iniziale, Escape, clic fuori
  React.useEffect(() => {
    if (!open) return
    const raf = requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>("[role=tab][aria-selected=true]")?.focus())
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (panelRef.current?.contains(t) || triggerRef.current?.contains(t)) return
      setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open, setOpen])

  const tabs = [
    { value: "all" as const, label: "Tutte", count: notifications.length },
    { value: "unread" as const, label: "Non lette", count: unread },
  ]

  return (
    <>
      <style href="prompto-notification-center" precedence="prompto">
        {keyframes}
      </style>
      <button
        ref={triggerRef}
        type="button"
        data-slot="notification-trigger"
        aria-label={unread ? `${title}, ${unread} non lette` : String(title)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        onClick={() => setOpen(!open)}
        className={cn(
          "relative inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-card text-foreground outline-none",
          "shadow-[inset_0_0_0_1px_var(--border),inset_0_-1px_0_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-input/20 dark:shadow-[inset_0_0_0_1px_var(--input),inset_0_1px_0_rgb(255_255_255/0.04)]",
          "transition-[background-color,box-shadow,transform] duration-150 ease-out hover:bg-accent motion-safe:active:scale-[0.97] dark:hover:bg-input/40",
          "focus-visible:ring-4 focus-visible:ring-brand/25",
          open && "bg-accent dark:bg-input/40",
          className
        )}
      >
        <Bell
          className={cn("size-4 origin-top", ringing && "motion-safe:animate-[prompto-bell-ring_900ms_ease-in-out]")}
          aria-hidden
        />
        {unread > 0 && (
          <span
            aria-hidden
            className={cn(
              "absolute -top-1.5 -right-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand bg-[linear-gradient(to_bottom,rgb(255_255_255/0.2),transparent)] px-1 text-[10px] font-bold text-brand-foreground tabular-nums ring-2 ring-background shadow-[0_2px_6px_-1px_var(--brand)] motion-safe:animate-in",
              ringing && "motion-safe:animate-[prompto-bell-ping_900ms_ease-out_2]"
            )}
          >
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {unread > 0 ? `${unread} notifiche non lette` : ""}
      </span>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            id={`${id}-panel`}
            role="dialog"
            aria-label={String(title)}
            data-slot="notification-panel"
            style={{ top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
            className={cn(
              "fixed z-50 flex max-h-[min(560px,calc(100vh-32px))] w-[380px] max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-2xl bg-popover text-popover-foreground",
              "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_48px_-12px_rgb(0_0_0/0.2)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05),0_16px_48px_-12px_rgb(0_0_0/0.6)]",
              pos ? "motion-safe:animate-in" : "invisible",
              align === "end" ? "origin-top-right" : "origin-top-left"
            )}
          >
            <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-3">
              <h2 className="font-display text-[17px] leading-tight font-semibold tracking-[-0.02em]">{title}</h2>
              {onMarkAllRead && (
                <button
                  type="button"
                  disabled={unread === 0}
                  onClick={onMarkAllRead}
                  className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-foreground motion-safe:active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-brand/25 disabled:pointer-events-none disabled:opacity-50"
                >
                  <CheckCheck className="size-3.5" /> Segna tutte come lette
                </button>
              )}
            </div>

            <div role="tablist" aria-label="Filtra notifiche" className="flex gap-4 border-b border-border/70 px-4">
              {tabs.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${t.value}`}
                  aria-selected={tab === t.value}
                  aria-controls={`${id}-list`}
                  tabIndex={tab === t.value ? 0 : -1}
                  onClick={() => setTab(t.value)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                      e.preventDefault()
                      const next = tab === "all" ? "unread" : "all"
                      setTab(next)
                      ;(e.currentTarget.parentElement?.querySelector(`#${CSS.escape(`${id}-tab-${next}`)}`) as HTMLElement | null)?.focus()
                    }
                  }}
                  className={cn(
                    "relative -mb-px flex items-center gap-1.5 rounded-t-md pb-2.5 text-sm font-semibold text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-4 focus-visible:ring-brand/25",
                    "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:scale-x-50 after:rounded-full after:bg-brand after:opacity-0 after:transition-[opacity,transform] after:duration-200 after:ease-out",
                    "aria-selected:text-foreground aria-selected:after:scale-x-100 aria-selected:after:opacity-100 aria-selected:after:shadow-[0_0_10px_var(--brand)]"
                  )}
                >
                  {t.label}
                  <span
                    className={cn(
                      "rounded-full bg-muted px-1.5 text-[11px] leading-[18px] font-semibold tabular-nums text-muted-foreground ring-1 ring-border ring-inset",
                      t.value === "unread" && t.count > 0 && "bg-brand/10 text-brand ring-brand/20 dark:bg-brand/15"
                    )}
                  >
                    {t.count}
                  </span>
                </button>
              ))}
            </div>

            <div
              id={`${id}-list`}
              role="tabpanel"
              aria-labelledby={`${id}-tab-${tab}`}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
            >
              {list.length === 0 ? (
                <div className="flex flex-col items-center gap-3 px-6 py-12 text-center motion-safe:animate-fade">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/20 ring-inset shadow-[0_0_0_6px_color-mix(in_oklch,var(--brand)_6%,transparent),0_10px_24px_-10px_var(--brand)] dark:bg-brand/15">
                    <BellOff className="size-5" />
                  </div>
                  <div className="grid gap-1">
                    <p className="font-display text-sm font-semibold tracking-[-0.02em]">Sei in pari!</p>
                    <p className="text-xs text-muted-foreground">
                      {tab === "unread" ? "Non hai notifiche da leggere." : "Non ci sono ancora notifiche."}
                    </p>
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-border/60">
                  {list.map((n) => (
                    <li key={n.id} className="group/item relative motion-safe:animate-[prompto-notification-in_240ms_cubic-bezier(0.2,0.8,0.2,1)]">
                      <div
                        role={onItemClick ? "button" : undefined}
                        tabIndex={onItemClick ? 0 : undefined}
                        onClick={() => {
                          if (!n.read) onMarkRead?.(n.id)
                          onItemClick?.(n)
                        }}
                        onKeyDown={(e) => {
                          if (onItemClick && (e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
                            e.preventDefault()
                            if (!n.read) onMarkRead?.(n.id)
                            onItemClick(n)
                          }
                        }}
                        className={cn(
                          "flex gap-3 px-4 py-3.5 pr-12 outline-none transition-colors duration-150 focus-visible:bg-accent/70 focus-visible:shadow-[inset_0_0_0_2px_color-mix(in_oklch,var(--brand)_35%,transparent)]",
                          onItemClick && "cursor-pointer hover:bg-accent/50",
                          !n.read && "bg-brand/[0.035] dark:bg-brand/[0.07]"
                        )}
                      >
                        <span className="relative shrink-0" aria-hidden>
                          <span
                            className={cn(
                              "flex size-9 items-center justify-center overflow-hidden text-xs font-semibold [&_svg]:size-4",
                              n.icon && !n.avatar
                                ? "rounded-[10px] bg-card text-foreground/75 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-input/40"
                                : "rounded-full bg-[linear-gradient(to_bottom,var(--muted),color-mix(in_oklch,var(--muted)_60%,var(--background)))] text-foreground/70 ring-1 ring-border ring-inset",
                              !n.read && n.icon && !n.avatar && "text-brand"
                            )}
                          >
                            {n.avatar ? (
                              <img src={n.avatar} alt="" className="size-full object-cover" />
                            ) : n.icon ? (
                              n.icon
                            ) : (
                              n.initials?.slice(0, 2).toUpperCase()
                            )}
                          </span>
                        </span>
                        <span className="grid min-w-0 flex-1 gap-0.5">
                          <span className={cn("text-sm leading-snug", n.read ? "text-muted-foreground" : "font-medium text-foreground")}>
                            {!n.read && <span className="sr-only">Non letta: </span>}
                            {n.title}
                          </span>
                          {n.description && <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{n.description}</span>}
                          <time dateTime={new Date(n.time).toISOString()} className={cn("mt-0.5 text-xs font-medium", n.read ? "text-muted-foreground/70" : "text-brand")}>
                            {formatRelativeTime(n.time, now)}
                          </time>
                          {n.action && (
                            <span className="mt-2 flex gap-2" onClick={(e) => e.stopPropagation()}>
                              {n.action}
                            </span>
                          )}
                        </span>
                      </div>
                      {!n.read && (
                        <span
                          aria-hidden
                          className={cn(
                            "pointer-events-none absolute top-[22px] right-[22px] size-2 rounded-full bg-brand shadow-[0_0_0_3px] shadow-brand/15 transition-opacity",
                            onMarkRead && "group-focus-within/item:opacity-0 group-hover/item:opacity-0"
                          )}
                        />
                      )}
                      {!n.read && onMarkRead && (
                        <button
                          type="button"
                          aria-label="Segna come letta"
                          title="Segna come letta"
                          onClick={() => onMarkRead(n.id)}
                          className="absolute top-3 right-3 flex size-7 items-center justify-center rounded-lg text-muted-foreground opacity-0 outline-none transition-[opacity,background-color,color,transform] duration-150 group-focus-within/item:opacity-100 group-hover/item:opacity-100 hover:bg-background hover:text-foreground hover:shadow-[0_0_0_1px_var(--border)] motion-safe:active:scale-[0.97] focus-visible:opacity-100 focus-visible:ring-4 focus-visible:ring-brand/25 dark:hover:bg-input/50"
                        >
                          <Check className="size-4" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {footer && <div className="border-t border-border/70 p-2">{footer}</div>}
          </div>,
          document.body
        )}
    </>
  )
}
