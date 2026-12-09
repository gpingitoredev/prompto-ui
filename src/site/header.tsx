import { useEffect, useState } from "react"
import { Heart, Languages, Moon, Search, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SITE } from "./config"
import { GithubIcon, Logo } from "./shared"
import { href } from "./router"
import { CommandMenu } from "./command-menu"
import { MobileNav } from "./mobile-nav"
import { LANGS, useI18n } from "./i18n"

const NAV = [
  { key: "home", to: "" },
  { key: "docs", to: "docs" },
  { key: "components", to: "componenti" },
  { key: "explore", to: "docs/esplora" },
  { key: "ai", to: "ai" },
  { key: "blocks", to: "blocchi" },
] as const

export function Header({ route, dark, setDark }: { route: string[]; dark: boolean; setDark: (v: boolean) => void }) {
  const [open, setOpen] = useState(false)
  const { t } = useI18n()
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !(e.target as HTMLElement).closest("input,textarea"))) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    addEventListener("keydown", on)
    return () => removeEventListener("keydown", on)
  }, [])

  const path = route.join("/")
  const isActive = (to: string) => (to === "" ? path === "" : path === to || (path.startsWith(to + "/") && !NAV.some((n) => n.to !== to && n.to.startsWith(to) && path.startsWith(n.to))))

  return (
    <header className="sticky top-0 z-40 w-full bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-2 px-4 md:px-6">
        <MobileNav nav={NAV} path={path} />
        <a href={href()} aria-label={SITE.name} className="mr-4 flex items-center">
          <Logo showText className="whitespace-nowrap [&>span:last-child]:hidden sm:[&>span:last-child]:inline" />
        </a>
        <nav className="hidden items-center gap-0.5 lg:flex">
          {NAV.map((n) => (
            <a
              key={n.key}
              href={href(n.to)}
              className={cn(
                "rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors hover:text-foreground",
                isActive(n.to) ? "text-foreground" : "text-foreground/70"
              )}
            >
              {t.nav[n.key]}
              {n.key === "ai" && <span className="ml-1 inline-block size-1.5 -translate-y-1.5 rounded-full bg-brand" aria-hidden="true" />}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setOpen(true)}
            className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-md bg-muted/60 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted sm:w-56 lg:w-64 dark:bg-muted/40"
          >
            <Search className="size-4" />
            <span className="hidden truncate sm:inline lg:hidden">{t.header.searchShort}</span><span className="hidden truncate lg:inline">{t.header.search}</span>
            <kbd className="ml-auto hidden rounded border bg-background px-1.5 font-mono text-[10px] font-medium sm:inline">⌘K</kbd>
          </button>
          <div className="mx-1 hidden h-4 w-px bg-border sm:block" />
          <a href={SITE.repo} target="_blank" rel="noreferrer" className="hidden sm:block">
            <Button variant="ghost" size="sm" className="gap-1.5 px-2"><GithubIcon className="size-4" /><span className="text-xs text-muted-foreground">GitHub</span></Button>
          </a>
          <LangSwitch />
          <Button variant="ghost" size="icon-sm" aria-label={t.header.theme} onClick={() => setDark(!dark)}>
            {dark ? <Sun /> : <Moon />}
          </Button>
          <a href={SITE.sponsor} target="_blank" rel="noreferrer">
            <Button size="sm" className="rounded-full bg-brand text-brand-foreground hover:bg-brand/90"><Heart className="fill-current" /> <span className="hidden sm:inline">{t.header.sponsor}</span></Button>
          </a>
        </div>
      </div>
      <CommandMenu open={open} onOpenChange={setOpen} />
    </header>
  )
}

/** Selettore lingua EN / IT: segmentato, piccolo, accessibile. */
function LangSwitch() {
  const { lang, setLang, t } = useI18n()
  return (
    <div role="radiogroup" aria-label={t.header.language} className="flex h-8 items-center rounded-full border p-0.5 text-[11px] font-semibold">
      <Languages className="mx-1.5 hidden size-3.5 text-muted-foreground md:block" aria-hidden="true" />
      {LANGS.map((l) => (
        <button
          key={l}
          role="radio"
          aria-checked={lang === l}
          onClick={() => setLang(l)}
          className={cn(
            "h-full cursor-pointer rounded-full px-2 uppercase transition-colors",
            lang === l ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {l}
        </button>
      ))}
    </div>
  )
}
