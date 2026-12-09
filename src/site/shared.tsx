import { useEffect, useMemo, useState } from "react"
import { highlight } from "sugar-high"
import { Check, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function useTheme() {
  const [dark, setDark] = useState(
    () => localStorage.theme === "dark" || (!localStorage.theme && matchMedia("(prefers-color-scheme: dark)").matches)
  )
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
    localStorage.theme = dark ? "dark" : "light"
  }, [dark])
  useEffect(() => {
    const on = (e: StorageEvent) => e.key === "theme" && setDark(e.newValue === "dark")
    addEventListener("storage", on)
    return () => removeEventListener("storage", on)
  }, [])
  return [dark, setDark] as const
}

export function useCopy() {
  const [copied, setCopied] = useState(false)
  return {
    copied,
    copy: async (text: string) => {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    },
  }
}

export function CopyIconButton({ text, className, label = "Copy" }: { text: string; className?: string; label?: string }) {
  const { copied, copy } = useCopy()
  return (
    <Button size="icon-sm" variant="ghost" aria-label={label} className={cn("size-7", className)} onClick={() => copy(text)}>
      {copied ? <Check /> : <Copy />}
    </Button>
  )
}

export function CodeBlock({ code, lang = "tsx", className, title }: { code: string; lang?: string; className?: string; title?: string }) {
  const html = useMemo(() => (lang === "text" || lang === "bash" ? null : highlight(code.trim())), [code, lang])
  return (
    <div className={cn("code-block group relative overflow-hidden rounded-xl border bg-muted/40 dark:bg-muted/20", className)}>
      {title && (
        <div className="flex h-10 items-center border-b px-4 font-mono text-xs text-muted-foreground">{title}</div>
      )}
      <CopyIconButton text={code.trim()} className={cn("absolute right-2", title ? "top-1.5" : "top-2")} />
      <pre className="max-h-[560px] overflow-auto p-4 pr-12 font-mono text-[13px] leading-6">
        {html ? <code dangerouslySetInnerHTML={{ __html: html }} /> : <code>{code.trim()}</code>}
      </pre>
    </div>
  )
}

/** Simbolo Prompto: "›_" costruito come nastro piegato + cursore viola. Eredita il colore dal testo. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="12 12 80 76" className={cn("size-6", className)} aria-hidden="true">
      <path d="M14 14H34L64 50H44Z" fill="currentColor" />
      <path d="M44 50H64L34 86H14Z" fill="currentColor" fillOpacity="0.45" />
      <rect x="68" y="70.6" width="22" height="15.4" rx="2.5" className="fill-brand" />
    </svg>
  )
}

/** Logo orizzontale: simbolo + "Prompto UI" in Montserrat. */
export function Logo({ className, showText = false }: { className?: string; showText?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Mark className="h-5 w-[21px]" />
      {showText && (
        <span className="font-display text-[17px] font-medium tracking-[-0.01em]">
          Prompto <span className="text-brand">UI</span>
        </span>
      )}
    </span>
  )
}

export function GithubIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3" />
    </svg>
  )
}
