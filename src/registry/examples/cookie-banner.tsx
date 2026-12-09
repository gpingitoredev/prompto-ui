import { useState } from "react"
import { RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CookieBanner, type CookieConsent } from "@/components/ui/cookie-banner"

export default function CookieBannerDemo() {
  const [open, setOpen] = useState(true)
  const [position, setPosition] = useState<"bottom" | "bottom-left">("bottom")
  const [consent, setConsent] = useState<CookieConsent | null>(null)

  return (
    <div className="grid w-full max-w-3xl gap-3">
      <div className="relative h-[32rem] overflow-hidden rounded-2xl bg-muted/30 sm:h-[26rem] shadow-[inset_0_0_0_1px_var(--border)]">
        {/* Finta pagina */}
        <div className="flex items-center gap-1.5 border-b border-border/70 bg-background/60 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="ml-3 h-5 flex-1 rounded-full bg-muted" />
        </div>
        <div className="grid gap-3 p-6">
          <div className="mb-2 flex items-center gap-2">
            <span className="size-6 rounded-lg bg-brand/25" />
            <span className="h-3 w-20 rounded-full bg-foreground/10" />
            <span className="ml-auto h-3 w-12 rounded-full bg-foreground/5" />
            <span className="h-3 w-12 rounded-full bg-foreground/5" />
          </div>
          <div className="h-7 w-1/2 rounded-lg bg-foreground/10" />
          <div className="h-3 w-3/4 rounded-full bg-foreground/5" />
          <div className="h-3 w-2/3 rounded-full bg-foreground/5" />
          <div className="mt-2 grid grid-cols-3 gap-3">
            <div className="h-20 rounded-xl bg-background/70 shadow-[inset_0_0_0_1px_var(--border)]" />
            <div className="h-20 rounded-xl bg-background/70 shadow-[inset_0_0_0_1px_var(--border)]" />
            <div className="h-20 rounded-xl bg-background/70 shadow-[inset_0_0_0_1px_var(--border)]" />
          </div>
          {consent && !open && (
            <div className="mt-4 grid w-fit gap-1 rounded-xl bg-background p-3 text-xs shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
              <p className="flex items-center gap-1.5 font-semibold">
                <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
                Scelta salvata · {consent.azione.replace(/-/g, " ")}
              </p>
              <p className="text-muted-foreground">
                Statistiche: {consent.statistiche ? "sì" : "no"} · Marketing: {consent.marketing ? "sì" : "no"}
              </p>
            </div>
          )}
        </div>

        <CookieBanner
          contained
          storageKey={null}
          position={position}
          open={open}
          onOpenChange={setOpen}
          onConsent={setConsent}
          privacyHref="#informativa"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setOpen(true)} disabled={open}>
          <RotateCcw /> Mostra di nuovo
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setPosition((p) => (p === "bottom" ? "bottom-left" : "bottom"))}>
          Posizione: {position === "bottom" ? "in basso" : "in basso a sinistra"}
        </Button>
      </div>
    </div>
  )
}
