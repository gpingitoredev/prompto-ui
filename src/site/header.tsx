import { useEffect, useState } from "react"
import { Heart, Moon, Search, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SITE } from "./config"
import { GithubIcon, Logo } from "./shared"
import { href } from "./router"
import { CommandMenu } from "./command-menu"

const NAV = [
  { label: "Home", to: "" },
  { label: "Documentazione", to: "docs" },
  { label: "Componenti", to: "componenti" },
  { label: "Blocchi", to: "blocchi" },
  { label: "Dashboard", to: "blocchi/dashboard" },
]

export function Header({ route, dark, setDark }: { route: string[]; dark: boolean; setDark: (v: boolean) => void }) {
  const [open, setOpen] = useState(false)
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
        <a href={href()} className="mr-4 flex items-center gap-2 font-semibold tracking-tight">
          <Logo />
          <span className="hidden sm:inline">{SITE.name}</span>
        </a>
        <nav className="hidden items-center gap-0.5 lg:flex">
          {NAV.map((n) => (
            <a
              key={n.label}
              href={href(n.to)}
              className={cn(
                "rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors hover:text-foreground",
                isActive(n.to) ? "text-foreground" : "text-foreground/70"
              )}
            >
              {n.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setOpen(true)}
            className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-md bg-muted/60 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted sm:w-56 lg:w-64 dark:bg-muted/40"
          >
            <Search className="size-4" />
            <span className="hidden truncate sm:inline lg:hidden">Cerca…</span><span className="hidden truncate lg:inline">Cerca nella documentazione…</span>
            <kbd className="ml-auto hidden rounded border bg-background px-1.5 font-mono text-[10px] font-medium sm:inline">⌘K</kbd>
          </button>
          <div className="mx-1 hidden h-4 w-px bg-border sm:block" />
          <a href={SITE.repo} target="_blank" rel="noreferrer" className="hidden sm:block">
            <Button variant="ghost" size="sm" className="gap-1.5 px-2"><GithubIcon className="size-4" /><span className="text-xs text-muted-foreground">GitHub</span></Button>
          </a>
          <Button variant="ghost" size="icon-sm" aria-label="Cambia tema" onClick={() => setDark(!dark)}>
            {dark ? <Sun /> : <Moon />}
          </Button>
          <a href={SITE.sponsor} target="_blank" rel="noreferrer">
            <Button size="sm" className="rounded-full"><Heart className="fill-current" /> <span className="hidden sm:inline">Sostieni</span></Button>
          </a>
        </div>
      </div>
      <CommandMenu open={open} onOpenChange={setOpen} />
    </header>
  )
}
