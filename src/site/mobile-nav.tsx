import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { SITE } from "./config"
import { useI18n } from "./i18n"
import { UI_CATEGORIES, byCategory, components } from "./registry"
import { href } from "./router"
import { GithubIcon } from "./shared"

type NavItem = { key: "home" | "docs" | "components" | "explore" | "ai" | "blocks"; to: string }

/** Menu di navigazione per schermi piccoli: pagine principali + elenco componenti per categoria. */
export function MobileNav({ nav, path }: { nav: readonly NavItem[]; path: string }) {
  const [open, setOpen] = useState(false)
  const { t, cat, meta, lang } = useI18n()

  // si chiude quando cambia pagina
  useEffect(() => setOpen(false), [path])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prev
      removeEventListener("keydown", onKey)
    }
  }, [open])

  const label = open ? (lang === "it" ? "Chiudi menu" : "Close menu") : lang === "it" ? "Apri menu" : "Open menu"

  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((o) => !o)}
        className="-ml-1 mr-1 grid size-9 cursor-pointer place-items-center rounded-[10px] text-foreground/80 transition-colors hover:bg-accent motion-safe:active:scale-95 lg:hidden"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      {open &&
        createPortal(
          <div
            id="mobile-nav"
            className="fixed inset-x-0 top-14 bottom-0 z-[60] overflow-y-auto overscroll-contain bg-background animate-fade lg:hidden"
          >
            <nav className="mx-auto flex max-w-lg flex-col px-5 pt-4 pb-16">
              <ul className="flex flex-col">
                {nav.map((n) => {
                  const active = n.to === "" ? path === "" : path === n.to || path.startsWith(n.to + "/")
                  return (
                    <li key={n.key}>
                      <a
                        href={href(n.to)}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center gap-2 border-b py-3.5 font-display text-2xl font-medium tracking-[-0.02em] transition-colors",
                          active ? "text-foreground" : "text-foreground/60 hover:text-foreground"
                        )}
                      >
                        {t.nav[n.key]}
                        {n.key === "ai" && <span className="size-2 rounded-full bg-brand" aria-hidden="true" />}
                      </a>
                    </li>
                  )
                })}
              </ul>

              <a
                href={SITE.repo}
                target="_blank"
                rel="noreferrer"
                className="mt-6 flex h-11 items-center justify-center gap-2 rounded-xl bg-card text-sm font-semibold shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.05)]"
              >
                <GithubIcon className="size-4" /> GitHub
              </a>

              <div className="mt-10 flex flex-col gap-8">
                {byCategory(components, UI_CATEGORIES).map(([c, list]) => (
                  <div key={c}>
                    <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{cat(c)}</p>
                    <ul className="grid grid-cols-2 gap-x-4">
                      {list.map((m) => (
                        <li key={m.name}>
                          <a
                            href={href("componenti", m.name)}
                            onClick={() => setOpen(false)}
                            className={cn(
                              "block truncate py-1.5 text-[15px] transition-colors",
                              path === `componenti/${m.name}` ? "font-semibold text-brand" : "text-foreground/80 hover:text-foreground"
                            )}
                          >
                            {meta(m).title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </nav>
          </div>,
          document.body
        )}
    </>
  )
}
