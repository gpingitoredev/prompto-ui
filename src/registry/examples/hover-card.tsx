import { CalendarDays, ExternalLink, Globe, MapPin, Star, Users } from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardDescription,
  HoverCardFooter,
  HoverCardHeader,
  HoverCardTitle,
  HoverCardTrigger,
} from "@/components/ui/hover-card"

export default function HoverCardDemo() {
  return (
    <div className="flex max-w-lg flex-col gap-6 text-sm leading-relaxed text-muted-foreground">
      <p>
        La revisione del design system è stata curata da{" "}
        <HoverCard>
          <HoverCardTrigger href="#">@chiara.ferri</HoverCardTrigger>
          <HoverCardContent>
            <HoverCardHeader>
              <Avatar fallback="CF" className="size-11 text-sm" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-center gap-2">
                  <HoverCardTitle>Chiara Ferri</HoverCardTitle>
                  <Badge dot variant="success" className="h-5 px-2 text-[11px]">
                    Online
                  </Badge>
                </div>
                <HoverCardDescription>Product designer a Bologna. Tipografia, sistemi e dettagli che nessuno nota.</HoverCardDescription>
              </div>
            </HoverCardHeader>
            <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-3.5" aria-hidden="true" /> Bologna
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="size-3.5" aria-hidden="true" /> <strong className="font-semibold text-foreground">1.284</strong> follower
              </span>
            </div>
            <div className="mt-4 flex gap-2">
              <Button size="sm" variant="brand" className="flex-1">
                Segui
              </Button>
              <Button size="sm" variant="outline" className="flex-1">
                Messaggio
              </Button>
            </div>
            <HoverCardFooter>
              <CalendarDays aria-hidden="true" /> Nel team da marzo 2022
            </HoverCardFooter>
          </HoverCardContent>
        </HoverCard>{" "}
        insieme al gruppo frontend.
      </p>

      <p>
        Per i componenti usiamo{" "}
        <HoverCard openDelay={300}>
          <HoverCardTrigger href="#">prompto-ui</HoverCardTrigger>
          <HoverCardContent side="top" className="w-[22rem] p-0">
            <div className="relative h-24 overflow-hidden rounded-t-2xl bg-[radial-gradient(120%_120%_at_0%_0%,color-mix(in_oklch,var(--brand)_35%,transparent),transparent_60%),linear-gradient(135deg,var(--muted),var(--background))]">
              <span className="absolute bottom-3 left-4 font-display text-2xl font-semibold tracking-[-0.03em] text-foreground">Prompto UI</span>
            </div>
            <div className="flex flex-col gap-2 p-4">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Globe className="size-3.5" aria-hidden="true" /> prompto.dev
              </div>
              <HoverCardTitle>Componenti React pronti da copiare</HoverCardTitle>
              <HoverCardDescription>Oltre 100 componenti accessibili, in italiano, con dark mode e stile riconoscibile.</HoverCardDescription>
              <a
                href="#"
                className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-md text-xs font-semibold text-brand outline-none hover:underline focus-visible:ring-4 focus-visible:ring-brand/25"
              >
                Apri il sito <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </div>
            <HoverCardFooter className="m-0">
              <Star aria-hidden="true" /> 4.812 stelle
              <span className="ml-auto">Aggiornato 2 giorni fa</span>
            </HoverCardFooter>
          </HoverCardContent>
        </HoverCard>
        , una libreria pensata per team italiani.
      </p>
    </div>
  )
}
