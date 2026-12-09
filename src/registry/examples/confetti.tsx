import { useRef, useState } from "react"
import { PartyPopper, Sparkles, Trophy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ConfettiButton, useConfetti } from "@/components/ui/confetti"

export default function ConfettiDemo() {
  const { fire, cannons, reducedMotion } = useConfetti()
  const trophyRef = useRef<HTMLDivElement>(null)
  const [level, setLevel] = useState(4)

  return (
    <div className="grid w-full max-w-md gap-4">
      <div className="relative grid justify-items-center gap-4 overflow-hidden rounded-2xl bg-card px-6 pt-8 pb-6 text-center shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(60%_100%_at_50%_0%,color-mix(in_oklch,var(--brand)_16%,transparent),transparent)]" />
        <div
          ref={trophyRef}
          className="relative grid size-16 place-items-center rounded-2xl bg-brand text-brand-foreground bg-[linear-gradient(to_bottom,rgb(255_255_255/0.2),transparent)] shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_10px_30px_-8px_var(--brand)]"
        >
          <Trophy className="size-7" />
        </div>
        <div className="relative grid gap-1">
          <p className="font-display text-xl font-semibold tracking-[-0.02em]">Livello {level} raggiunto!</p>
          <p className="text-sm text-muted-foreground">Hai completato 30 lezioni di fila. Continua così, Giulia.</p>
        </div>
        <div className="relative flex flex-wrap justify-center gap-2">
          <ConfettiButton options={{ particleCount: 110 }}>
            <PartyPopper /> Festeggia
          </ConfettiButton>
          <Button
            variant="outline"
            onClick={() => {
              setLevel((l) => l + 1)
              void fire({ element: trophyRef.current, spread: 360, startVelocity: 26, particleCount: 70, gravity: 0.7, shapes: ["circle", "square"] })
            }}
          >
            <Sparkles /> Sali di livello
          </Button>
          <Button variant="ghost" onClick={() => void cannons()}>
            Cannoni laterali
          </Button>
        </div>
      </div>
      {reducedMotion && (
        <p role="status" className="rounded-xl bg-muted/50 px-3.5 py-2.5 text-[13px] text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)]">
          Hai attivato “riduci movimento”: i coriandoli sono disattivati.
        </p>
      )}
    </div>
  )
}
