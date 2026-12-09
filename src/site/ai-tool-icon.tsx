import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { AI_TOOL_LOGOS } from "./brand-logos"

/* ─────────────────────────────────────────────────────────────
   Icona dei pulsanti "Copia prompt AI": i loghi degli assistenti
   (Claude → ChatGPT → Cursor → Gemini → Codex → v0 → Lovable)
   che cambiano ogni secondo. Un solo orologio condiviso: tutti i
   pulsanti della pagina mostrano lo stesso logo nello stesso istante.
───────────────────────────────────────────────────────────── */

const INTERVAL = 1000
let index = 0
let timer: number | undefined
const listeners = new Set<(i: number) => void>()

function subscribe(fn: (i: number) => void) {
  listeners.add(fn)
  if (timer === undefined) {
    timer = window.setInterval(() => {
      index = (index + 1) % AI_TOOL_LOGOS.length
      listeners.forEach((l) => l(index))
    }, INTERVAL)
  }
  return () => {
    listeners.delete(fn)
    if (!listeners.size && timer !== undefined) {
      window.clearInterval(timer)
      timer = undefined
    }
  }
}

export function AiToolIcon({ className }: { className?: string }) {
  const [i, setI] = useState(index)
  useEffect(() => subscribe(setI), [])
  const logo = AI_TOOL_LOGOS[i]
  return (
    <span aria-hidden="true" title={logo.name} className={cn("relative inline-flex size-4 shrink-0 overflow-hidden", className)}>
      <style href="prompto-ai-tool-icon" precedence="prompto">{`
        @keyframes prompto-tool-in { from { opacity: 0; transform: translateY(70%) scale(.7); filter: blur(2px) } to { opacity: 1; transform: none; filter: none } }
        @media (prefers-reduced-motion: reduce) { .prompto-tool-icon { animation: none !important } }
      `}</style>
      <svg
        key={logo.id}
        viewBox="0 0 24 24"
        fill="currentColor"
        className="prompto-tool-icon size-full"
        style={{ animation: "prompto-tool-in 360ms cubic-bezier(.16,1,.3,1) both" }}
      >
        {logo.d.map((d, k) => (
          <path key={k} d={d} fillRule="evenodd" clipRule="evenodd" />
        ))}
      </svg>
    </span>
  )
}
