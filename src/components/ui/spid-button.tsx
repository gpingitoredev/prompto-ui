import * as React from "react"
import { ChevronDown, ExternalLink, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

/* ───────────────────────── Tipi e dati ───────────────────────── */

export type SpidButtonSize = "s" | "m" | "l" | "xl"
export type SpidButtonVariant = "solid" | "outline"

export type SpidProvider = {
  /** Identificativo (entityID o chiave interna) */
  id: string
  /** Nome commerciale del gestore */
  name: string
  /** URL di avvio dell'autenticazione per questo gestore */
  href?: string
}

/** Gestori di identità SPID accreditati (solo nomi, senza loghi). Aggiorna l'elenco secondo il registro AgID. */
export const SPID_PROVIDERS: SpidProvider[] = [
  { id: "arubaid", name: "Aruba ID" },
  { id: "etnaid", name: "Etna ID" },
  { id: "infocamereid", name: "InfoCamere ID" },
  { id: "infocertid", name: "InfoCert ID" },
  { id: "intesiid", name: "Intesi Group ID" },
  { id: "lepidaid", name: "Lepida ID" },
  { id: "namirialid", name: "Namirial ID" },
  { id: "posteid", name: "Poste ID" },
  { id: "sielteid", name: "Sielte ID" },
  { id: "spiditalia", name: "SpidItalia" },
  { id: "teamsystemid", name: "TeamSystem ID" },
  { id: "timid", name: "TIM ID" },
]

export interface SpidButtonLabels {
  spid: string
  cie: string
  menu: string
  moreInfo: string
  noSpid: string
  help: string
  /** Annuncio quando si sceglie un gestore */
  redirecting: (provider: string) => string
}

export const spidButtonLabelsIt: SpidButtonLabels = {
  spid: "Entra con SPID",
  cie: "Entra con CIE",
  menu: "Scegli il tuo gestore di identità digitale",
  moreInfo: "Maggiori informazioni",
  noSpid: "Non hai SPID?",
  help: "Serve aiuto?",
  redirecting: (provider) => `Reindirizzamento a ${provider}…`,
}

/* ───────────────────────── Stili condivisi ───────────────────────── */

const SIZES: Record<SpidButtonSize, { button: string; icon: string; text: string; menu: string }> = {
  s: { button: "h-9 w-[172px] gap-2 rounded-[9px] pl-2 pr-2.5", icon: "size-5", text: "text-[12.5px]", menu: "w-[240px]" },
  m: { button: "h-11 w-[220px] gap-2.5 rounded-[10px] pl-2.5 pr-3", icon: "size-6", text: "text-[14.5px]", menu: "w-[260px]" },
  l: { button: "h-12 w-[280px] gap-3 rounded-xl pl-3 pr-3.5", icon: "size-7", text: "text-[16px]", menu: "w-[280px]" },
  xl: { button: "h-14 w-[340px] gap-3.5 rounded-xl pl-3.5 pr-4", icon: "size-8", text: "text-[18px]", menu: "w-[340px]" },
}

const VARIANTS: Record<SpidButtonVariant, string> = {
  solid: cn(
    "bg-[#0066CC] text-white hover:bg-[#004D99] active:bg-[#083966] aria-expanded:bg-[#004D99]",
    "bg-[linear-gradient(to_bottom,rgb(255_255_255/0.14),transparent_60%)]",
    "shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.18),0_8px_22px_-10px_#0066CC]",
    "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_1px_2px_rgb(0_0_0/0.4)]",
    "focus-visible:ring-[#0066CC]/35 dark:focus-visible:ring-[#4D9FFF]/40"
  ),
  outline: cn(
    "bg-card text-[#0066CC] hover:bg-[#0066CC]/[0.06] aria-expanded:bg-[#0066CC]/[0.06]",
    "shadow-[inset_0_0_0_1.5px_#0066CC,0_1px_2px_rgb(0_0_0/0.05)]",
    "dark:bg-transparent dark:text-[#6AB0FF] dark:shadow-[inset_0_0_0_1.5px_#4D9FFF] dark:hover:bg-[#4D9FFF]/10",
    "focus-visible:ring-[#0066CC]/30 dark:focus-visible:ring-[#4D9FFF]/40"
  ),
}

const base = cn(
  "relative inline-flex max-w-full shrink-0 cursor-pointer select-none items-center font-sans font-bold tracking-[-0.005em] outline-none",
  "transition-[background-color,box-shadow,transform,color] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:active:scale-[0.98]",
  "focus-visible:ring-4 disabled:pointer-events-none disabled:opacity-50"
)

/* ───────────────────────── Icone generiche ───────────────────────── */

/** Icona generica di persona in un cerchio (non è il logo ufficiale SPID). */
export function SpidIcon({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={cn("shrink-0", className)} {...props}>
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <circle cx="12" cy="9.2" r="3.6" fill="var(--spid-icon-fg, #0066CC)" />
      <path d="M5.6 18.4c1.2-2.9 3.7-4.4 6.4-4.4s5.2 1.5 6.4 4.4" stroke="var(--spid-icon-fg, #0066CC)" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  )
}

/** Icona generica di carta d'identità con persona (non è il logo ufficiale CIE). */
export function CieIcon({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={cn("shrink-0", className)} {...props}>
      <rect x="1" y="4" width="22" height="16" rx="3.2" fill="currentColor" />
      <circle cx="8" cy="10.6" r="2.4" fill="var(--spid-icon-fg, #0066CC)" />
      <path d="M4.4 16.4c.7-1.7 2-2.6 3.6-2.6s2.9.9 3.6 2.6" stroke="var(--spid-icon-fg, #0066CC)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14 9.5h5M14 12.5h5M14 15.5h3" stroke="var(--spid-icon-fg, #0066CC)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function iconFg(variant: SpidButtonVariant) {
  return variant === "solid" ? ({ "--spid-icon-fg": "#0066CC" } as React.CSSProperties) : ({ "--spid-icon-fg": "var(--card)" } as React.CSSProperties)
}

function ButtonFace({ icon, label, size, variant, trailing }: { icon: React.ReactNode; label: string; size: SpidButtonSize; variant: SpidButtonVariant; trailing?: React.ReactNode }) {
  return (
    <>
      <span className={cn("grid place-items-center", SIZES[size].icon, variant === "solid" ? "text-white" : "text-current")} style={iconFg(variant)}>
        {icon}
      </span>
      <span aria-hidden="true" className={cn("h-[55%] w-px", variant === "solid" ? "bg-white/30" : "bg-current/30")} />
      <span className={cn("flex-1 truncate text-left", SIZES[size].text)}>{label}</span>
      {trailing}
    </>
  )
}

/* ───────────────────────── SPID ───────────────────────── */

export interface SpidButtonProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  size?: SpidButtonSize
  variant?: SpidButtonVariant
  /** Gestori mostrati nel menu (default SPID_PROVIDERS) */
  providers?: SpidProvider[]
  /** Mescola l'ordine dei gestori a ogni apertura, come richiesto dalle linee guida AgID (default true) */
  shuffle?: boolean
  /** Chiamata alla scelta di un gestore. Se il gestore ha href si naviga dopo la callback (salvo preventDefault). */
  onProviderSelect?: (provider: SpidProvider, event: React.MouseEvent<HTMLElement>) => void
  /** Gestore in caricamento: mostra uno spinner sulla voce e sul pulsante */
  loadingProvider?: string | null
  /** Link del piè di menu (null per nasconderli) */
  moreInfoHref?: string | null
  noSpidHref?: string | null
  helpHref?: string | null
  disabled?: boolean
  labels?: Partial<SpidButtonLabels>
}

function shuffled<T>(items: T[]) {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function SpidButton({
  size = "m",
  variant = "solid",
  providers = SPID_PROVIDERS,
  shuffle = true,
  onProviderSelect,
  loadingProvider = null,
  moreInfoHref = "https://www.spid.gov.it",
  noSpidHref = "https://www.spid.gov.it/cos-e-spid/come-attivare-spid/",
  helpHref = "https://www.spid.gov.it/serve-aiuto",
  disabled,
  labels: labelsProp,
  className,
  ...props
}: SpidButtonProps) {
  const labels = { ...spidButtonLabelsIt, ...labelsProp }
  const [open, setOpen] = React.useState(false)
  const [order, setOrder] = React.useState(providers)
  const [announce, setAnnounce] = React.useState("")
  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const menuRef = React.useRef<HTMLDivElement>(null)
  const focusOnOpen = React.useRef<"first" | "last" | null>(null)
  const typeahead = React.useRef({ text: "", t: 0 })
  const id = React.useId()
  const menuId = `${id}-menu`
  const loadingName = providers.find((p) => p.id === loadingProvider)?.name

  React.useEffect(() => {
    if (!open) setOrder(providers)
  }, [providers, open])

  const items = () => Array.from(menuRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])

  const openMenu = (focus: "first" | "last" | null) => {
    setOrder(shuffle ? shuffled(providers) : providers)
    focusOnOpen.current = focus
    setOpen(true)
  }

  const close = (restore = true) => {
    setOpen(false)
    if (restore) triggerRef.current?.focus({ preventScroll: true })
  }

  // Focus sulla voce richiesta solo dopo un'azione dell'utente
  React.useLayoutEffect(() => {
    if (!open || !focusOnOpen.current) return
    const list = items()
    const target = focusOnOpen.current === "last" ? list[list.length - 1] : list[0]
    target?.focus({ preventScroll: true })
    focusOnOpen.current = null
  }, [open])

  React.useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onDown, true)
    return () => document.removeEventListener("pointerdown", onDown, true)
  }, [open])

  const onMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const list = items()
    const index = list.indexOf(document.activeElement as HTMLElement)
    const move = (i: number) => {
      e.preventDefault()
      list[(i + list.length) % list.length]?.focus({ preventScroll: true })
    }
    switch (e.key) {
      case "ArrowDown":
        return move(index + 1)
      case "ArrowUp":
        return move(index - 1)
      case "Home":
        return move(0)
      case "End":
        return move(list.length - 1)
      case "Escape":
        e.preventDefault()
        e.stopPropagation()
        return close()
      case "Tab":
        return setOpen(false)
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const now = Date.now()
          const ta = typeahead.current
          ta.text = now - ta.t > 600 ? e.key.toLowerCase() : ta.text + e.key.toLowerCase()
          ta.t = now
          const start = Math.max(index, 0)
          const ordered = [...list.slice(start + 1), ...list.slice(0, start + 1)]
          const hit = ordered.find((el) => el.textContent?.trim().toLowerCase().startsWith(ta.text))
          hit?.focus({ preventScroll: true })
        }
    }
  }

  const select = (provider: SpidProvider, e: React.MouseEvent<HTMLElement>) => {
    onProviderSelect?.(provider, e)
    setAnnounce(labels.redirecting(provider.name))
    if (e.defaultPrevented || !provider.href) {
      e.preventDefault()
      setOpen(false)
    }
  }

  const footerLinks = [
    moreInfoHref && { href: moreInfoHref, label: labels.moreInfo },
    noSpidHref && { href: noSpidHref, label: labels.noSpid },
    helpHref && { href: helpHref, label: labels.help },
  ].filter(Boolean) as { href: string; label: string }[]

  return (
    <div ref={rootRef} data-slot="spid-button" className={cn("relative inline-block max-w-full", className)} {...props}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-busy={loadingProvider ? true : undefined}
        onClick={() => (open ? setOpen(false) : openMenu(null))}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.preventDefault()
            setOpen(false)
            return
          }
          const first = e.key === "ArrowDown" || e.key === "Enter" || e.key === " "
          if (!first && e.key !== "ArrowUp") return
          e.preventDefault()
          if (open) {
            const list = items()
            ;(first ? list[0] : list[list.length - 1])?.focus({ preventScroll: true })
          } else openMenu(first ? "first" : "last")
        }}
        className={cn(base, VARIANTS[variant], SIZES[size].button)}
      >
        <ButtonFace
          icon={loadingProvider ? <Loader2 className="size-[80%] motion-safe:animate-spin" /> : <SpidIcon className="size-full" />}
          label={labels.spid}
          size={size}
          variant={variant}
          trailing={
            <ChevronDown
              aria-hidden="true"
              className={cn("size-4 shrink-0 opacity-80 transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")}
            />
          }
        />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={labels.menu}
          onKeyDown={onMenuKeyDown}
          className={cn(
            "absolute top-[calc(100%+6px)] left-0 z-50 max-w-[calc(100vw-1rem)] origin-top rounded-xl bg-popover p-1.5 text-popover-foreground",
            "shadow-[0_0_0_1px_var(--border),0_2px_4px_rgb(0_0_0/0.04),0_16px_40px_-12px_rgb(0_0_0/0.22)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.06),0_16px_40px_-12px_rgb(0_0_0/0.6)]",
            "motion-safe:animate-in",
            SIZES[size].menu
          )}
        >
          <p className="px-2.5 pt-1.5 pb-2 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase" aria-hidden="true">
            {labels.menu}
          </p>
          <div className="grid max-h-[min(19rem,60vh)] overflow-y-auto overscroll-contain">
            {order.map((p) => {
              const loading = loadingProvider === p.id
              const itemClass = cn(
                "group/item flex h-10 cursor-pointer items-center gap-3 rounded-lg px-2.5 text-left text-sm font-semibold text-foreground outline-none",
                "transition-colors duration-100 hover:bg-accent focus-visible:bg-[#0066CC]/[0.08] focus-visible:text-[#0066CC] dark:focus-visible:bg-[#4D9FFF]/15 dark:focus-visible:text-[#8BC0FF]"
              )
              const inner = (
                <>
                  <span
                    aria-hidden="true"
                    className="grid size-6 shrink-0 place-items-center rounded-md bg-[#0066CC]/10 font-display text-[11px] font-bold text-[#0066CC] dark:bg-[#4D9FFF]/15 dark:text-[#8BC0FF]"
                  >
                    {p.name.slice(0, 1)}
                  </span>
                  <span className="flex-1 truncate">{p.name}</span>
                  {loading && <Loader2 aria-hidden="true" className="size-4 text-[#0066CC] motion-safe:animate-spin" />}
                </>
              )
              return p.href ? (
                <a key={p.id} role="menuitem" tabIndex={-1} href={p.href} onClick={(e) => select(p, e)} className={itemClass}>
                  {inner}
                </a>
              ) : (
                <button key={p.id} type="button" role="menuitem" tabIndex={-1} onClick={(e) => select(p, e)} className={itemClass}>
                  {inner}
                </button>
              )
            })}
          </div>
          {footerLinks.length > 0 && (
            <div role="group" className="mt-1.5 grid gap-0.5 border-t border-border/70 pt-1.5">
              {footerLinks.map((l) => (
                <a
                  key={l.href}
                  role="menuitem"
                  tabIndex={-1}
                  href={l.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex h-8 items-center justify-between gap-2 rounded-lg px-2.5 text-[13px] font-medium text-[#0066CC] outline-none hover:bg-accent focus-visible:bg-[#0066CC]/[0.08] dark:text-[#8BC0FF] dark:focus-visible:bg-[#4D9FFF]/15"
                >
                  {l.label}
                  <ExternalLink aria-hidden="true" className="size-3.5 opacity-70" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {loadingName ? labels.redirecting(loadingName) : announce}
      </span>
    </div>
  )
}

/* ───────────────────────── CIE ───────────────────────── */

export interface CieButtonProps extends Omit<React.ComponentProps<"button">, "children"> {
  size?: SpidButtonSize
  variant?: SpidButtonVariant
  /** Se presente, il pulsante è un link all'avvio dell'autenticazione CIE */
  href?: string
  loading?: boolean
  labels?: Partial<SpidButtonLabels>
}

export function CieButton({ size = "m", variant = "solid", href, loading, labels: labelsProp, className, disabled, ...props }: CieButtonProps) {
  const labels = { ...spidButtonLabelsIt, ...labelsProp }
  const face = (
    <ButtonFace
      icon={loading ? <Loader2 className="size-[80%] motion-safe:animate-spin" /> : <CieIcon className="size-full" />}
      label={labels.cie}
      size={size}
      variant={variant}
    />
  )
  const cls = cn(base, VARIANTS[variant], SIZES[size].button, className)
  if (href && !disabled && !loading) {
    return (
      <a data-slot="cie-button" href={href} className={cls}>
        {face}
      </a>
    )
  }
  return (
    <button data-slot="cie-button" type="button" disabled={disabled || loading} aria-busy={loading || undefined} className={cls} {...props}>
      {face}
    </button>
  )
}
