import { BarChart3, BookOpen, Bot, Building2, CalendarClock, FileText, GraduationCap, HeartPulse, LifeBuoy, Plug, Receipt, ShieldCheck, ShoppingBag, Sparkles, Users, Workflow } from "lucide-react"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuFeatured,
  NavigationMenuHeading,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuRichLink,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

export default function NavigationMenuDemo() {
  return (
    <div className="flex min-h-[460px] w-full justify-center pt-2">
      <div className="flex h-14 w-full max-w-3xl items-center gap-2 rounded-2xl sm:gap-4 bg-card/80 px-3 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-18px_rgb(0_0_0/0.15)] backdrop-blur dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <a href="#" className="flex shrink-0 items-center gap-2 rounded-lg pl-1 font-display text-[15px] font-semibold tracking-[-0.02em] outline-none focus-visible:ring-4 focus-visible:ring-brand/25">
          <span className="flex size-7 items-center justify-center rounded-[9px] bg-brand text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_4px_12px_-4px_var(--brand)]">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <span className="hidden sm:inline">Fattura+</span>
        </a>

        <NavigationMenu className="min-w-0 *:min-w-0">
          <NavigationMenuList className="overflow-x-auto [mask-image:linear-gradient(to_right,#000_85%,transparent)] [scrollbar-width:none] sm:overflow-visible sm:[mask-image:none] max-sm:[&_[data-slot=navigation-menu-link]]:px-2.5 max-sm:[&_[data-slot=navigation-menu-trigger]]:px-2.5">
            <NavigationMenuItem value="prodotto">
              <NavigationMenuTrigger>Prodotto</NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="grid w-[640px] max-w-full gap-1 max-sm:max-h-[22rem] max-sm:overflow-y-auto sm:grid-cols-[1fr_1fr_210px]">
                  <div className="flex flex-col">
                    <NavigationMenuHeading>Gestione</NavigationMenuHeading>
                    <NavigationMenuRichLink href="#" icon={<Receipt />} title="Fatturazione" description="Fatture elettroniche verso SdI in pochi clic, con invio automatico." />
                    <NavigationMenuRichLink href="#" icon={<BarChart3 />} title="Analisi" description="Incassi, scadenze e marginalità in tempo reale." />
                    <NavigationMenuRichLink href="#" icon={<CalendarClock />} title="Scadenzario" description="Promemoria per pagamenti, F24 e rinnovi." />
                  </div>
                  <div className="flex flex-col">
                    <NavigationMenuHeading>Automazione</NavigationMenuHeading>
                    <NavigationMenuRichLink href="#" icon={<Bot />} title="Assistente AI" badge="Nuovo" description="Registra le spese da foto e risponde sui tuoi numeri." />
                    <NavigationMenuRichLink href="#" icon={<Workflow />} title="Flussi" description="Regole che archiviano, notificano e sollecitano da sole." />
                    <NavigationMenuRichLink href="#" icon={<Plug />} title="Integrazioni" description="Banche, e-commerce e gestionali già collegati." />
                  </div>
                  <NavigationMenuFeatured
                    href="#"
                    eyebrow="Novità"
                    title="Fattura+ 4.0"
                    description="Riconciliazione bancaria automatica e AI su ogni documento."
                    cta="Scopri le novità"
                    visual={
                      <div className="flex flex-col gap-1.5 rounded-lg bg-background/80 p-2.5 shadow-[0_0_0_1px_var(--border)] backdrop-blur">
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                          Incassato <span className="font-mono text-foreground">€ 48.210</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                          <div className="h-full w-3/4 rounded-full bg-brand" />
                        </div>
                      </div>
                    }
                  />
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>

            <NavigationMenuItem value="soluzioni">
              <NavigationMenuTrigger>Soluzioni</NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="grid w-[480px] max-w-full gap-1 max-sm:max-h-[22rem] max-sm:overflow-y-auto sm:grid-cols-2">
                  <NavigationMenuRichLink href="#" icon={<Users />} title="Freelance" description="Regime forfettario, ritenute e note di credito." />
                  <NavigationMenuRichLink href="#" icon={<Building2 />} title="PMI" description="Più utenti, ruoli e centri di costo." />
                  <NavigationMenuRichLink href="#" icon={<ShoppingBag />} title="E-commerce" description="Corrispettivi e fatture dagli ordini online." />
                  <NavigationMenuRichLink href="#" icon={<HeartPulse />} title="Studi medici" description="Sistema Tessera Sanitaria integrato." />
                  <NavigationMenuRichLink href="#" icon={<GraduationCap />} title="Formazione" description="Iscrizioni, acconti e saldi per i corsi." />
                  <NavigationMenuRichLink href="#" icon={<ShieldCheck />} title="Commercialisti" description="Accesso a più clienti da un unico pannello." />
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>

            <NavigationMenuItem value="risorse">
              <NavigationMenuTrigger>Risorse</NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="grid w-[460px] max-w-full gap-1 max-sm:max-h-[22rem] max-sm:overflow-y-auto sm:grid-cols-[1fr_190px]">
                  <div className="flex flex-col">
                    <NavigationMenuRichLink href="#" icon={<BookOpen />} title="Guide" description="Dalla prima fattura alla dichiarazione." />
                    <NavigationMenuRichLink href="#" icon={<FileText />} title="Modelli" description="Preventivi e contratti pronti da usare." />
                    <NavigationMenuRichLink href="#" icon={<LifeBuoy />} title="Assistenza" description="Chat con persone vere, 7 giorni su 7." />
                  </div>
                  <NavigationMenuFeatured href="#" eyebrow="Webinar · 18 dic" title="Fine anno senza stress" description="Chiusure, inventario e acconti in 45 minuti." cta="Iscriviti" />
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <NavigationMenuLink href="#" active>
                Prezzi
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </div>
  )
}
