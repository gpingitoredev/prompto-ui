import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { BrandIcon, STACK_LOGOS } from "./brand-logos"

/**
 * "Si connette con: [logo]" — un logo a colori alla volta che scorre verso l'alto.
 * Si ferma al passaggio del mouse; con "riduci movimento" cambia senza animazione.
 */
export function LogoTicker({ label, className, interval = 1900 }: { label: string; className?: string; interval?: number }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => setI((v) => (v + 1) % STACK_LOGOS.length), interval)
    return () => window.clearInterval(id)
  }, [paused, interval])

  const logo = STACK_LOGOS[i]
  const prev = STACK_LOGOS[(i - 1 + STACK_LOGOS.length) % STACK_LOGOS.length]

  return (
    <p
      className={cn("flex items-center justify-center gap-3 text-[15px] text-muted-foreground md:text-base", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span>{label}</span>
      <span className="sr-only">{STACK_LOGOS.map((l) => l.name).join(", ")}</span>
      {/* finestra fissa: il logo nuovo sale, il vecchio esce in alto */}
      <span aria-hidden="true" className="relative inline-flex h-9 w-[170px] overflow-hidden">
        <style>{`
          @keyframes prompto-tick-in { from { opacity: 0; transform: translateY(100%); filter: blur(4px) } to { opacity: 1; transform: none; filter: none } }
          @keyframes prompto-tick-out { from { opacity: 1; transform: none } to { opacity: 0; transform: translateY(-100%); filter: blur(4px) } }
          @media (prefers-reduced-motion: reduce) { .prompto-tick { animation: none !important } .prompto-tick-old { display: none } }
        `}</style>
        <span key={`out-${prev.id}-${i}`} className="prompto-tick prompto-tick-old absolute inset-0 flex items-center gap-2" style={{ animation: "prompto-tick-out 520ms cubic-bezier(.65,0,.35,1) forwards" }}>
          <Item logo={prev} />
        </span>
        <span key={`in-${logo.id}-${i}`} className="prompto-tick absolute inset-0 flex items-center gap-2" style={{ animation: "prompto-tick-in 520ms cubic-bezier(.16,1,.3,1) both" }}>
          <Item logo={logo} />
        </span>
      </span>
    </p>
  )
}

function Item({ logo }: { logo: (typeof STACK_LOGOS)[number] }) {
  return (
    <>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background shadow-[0_0_0_1px_var(--border),0_2px_6px_-2px_rgb(0_0_0/0.12)] dark:bg-white/[0.06]">
        <BrandIcon logo={logo} colored className="size-[18px]" />
      </span>
      <span className="truncate font-display font-medium tracking-[-0.01em] text-foreground">{logo.name}</span>
    </>
  )
}
