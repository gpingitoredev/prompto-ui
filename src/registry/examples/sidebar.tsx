import { BarChart3, CalendarDays, ChevronsUpDown, FileText, FolderKanban, Inbox, LayoutDashboard, LifeBuoy, LogOut, Plus, Settings, Sparkles, User, Users, Zap } from "lucide-react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuChevron,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  SidebarUserCard,
} from "@/components/ui/sidebar"

const progetti = [
  { titolo: "Sito Ferri & Co.", attivo: false },
  { titolo: "App Bottega Verde", attivo: false },
  { titolo: "Rebranding Rossi", attivo: false },
]

const documenti = [
  { titolo: "Contratti", badge: undefined },
  { titolo: "Preventivi", badge: undefined },
  { titolo: "Fatture", badge: "3" },
]

export default function SidebarDemo() {
  return (
    <SidebarProvider className="h-[620px] min-h-0 w-full overflow-hidden rounded-2xl shadow-[0_0_0_1px_var(--border),0_12px_32px_-16px_rgb(0_0_0/0.15)]">
      <Sidebar variant="inset" collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton size="lg" tooltip="Studio Aurora">
                    <span data-slot="logo" className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-brand text-brand-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_4px_12px_-4px_var(--brand)]">
                      <Sparkles className="size-4" aria-hidden="true" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col leading-tight">
                      <span className="truncate font-display font-semibold tracking-[-0.02em] text-sidebar-foreground">Studio Aurora</span>
                      <span className="truncate text-xs font-normal text-muted-foreground">Piano Business</span>
                    </span>
                    <ChevronsUpDown className="ml-auto" aria-hidden="true" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-60">
                  <DropdownMenuLabel>Spazi di lavoro</DropdownMenuLabel>
                  <DropdownMenuItem>
                    Studio Aurora <DropdownMenuShortcut>⌘1</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    Aurora Labs <DropdownMenuShortcut>⌘2</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Plus /> Nuovo spazio di lavoro
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Piattaforma</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive tooltip="Panoramica">
                    <LayoutDashboard /> <span>Panoramica</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Posta in arrivo · 12">
                    <Inbox /> <span>Posta in arrivo</span>
                    <SidebarMenuBadge variant="brand">12</SidebarMenuBadge>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <Collapsible defaultOpen>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton tooltip="Progetti">
                        <FolderKanban /> <span>Progetti</span>
                        <SidebarMenuChevron />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {progetti.map((p) => (
                          <SidebarMenuSubItem key={p.titolo}>
                            <SidebarMenuSubButton href="#" isActive={p.attivo} onClick={(e) => e.preventDefault()}>
                              <span>{p.titolo}</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </Collapsible>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Calendario">
                    <CalendarDays /> <span>Calendario</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <Collapsible>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton tooltip="Documenti">
                        <FileText /> <span>Documenti</span>
                        <SidebarMenuChevron />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {documenti.map((d) => (
                          <SidebarMenuSubItem key={d.titolo}>
                            <SidebarMenuSubButton href="#" onClick={(e) => e.preventDefault()}>
                              <span>{d.titolo}</span>
                              {d.badge && <SidebarMenuBadge>{d.badge}</SidebarMenuBadge>}
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </Collapsible>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarSeparator />

          <SidebarGroup>
            <SidebarGroupLabel>Team</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Persone">
                    <Users /> <span>Persone</span>
                    <SidebarMenuBadge>8</SidebarMenuBadge>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Report">
                    <BarChart3 /> <span>Report</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Automazioni">
                    <Zap /> <span>Automazioni</span>
                    <SidebarMenuBadge>Beta</SidebarMenuBadge>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="sm" tooltip="Assistenza">
                <LifeBuoy /> <span>Assistenza</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton size="sm" tooltip="Impostazioni">
                <Settings /> <span>Impostazioni</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarUserCard name="Giulia Rossi" email="giulia@studioaurora.it" />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" className="w-60">
              <DropdownMenuItem>
                <User /> Profilo
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings /> Preferenze <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <LogOut /> Esci
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset className="overflow-hidden">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger />
          <span aria-hidden="true" className="h-4 w-px bg-border" />
          <nav aria-label="Percorso" className="flex items-center gap-1.5 text-sm">
            <span className="text-muted-foreground">Studio Aurora</span>
            <span className="text-muted-foreground/50">/</span>
            <span className="font-semibold">Panoramica</span>
          </nav>
          <span className="ml-auto hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
            Comprimi con
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>B</Kbd>
            </KbdGroup>
          </span>
        </header>
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
          <div>
            <h2 className="font-display text-xl font-semibold tracking-[-0.02em]">Buongiorno, Giulia</h2>
            <p className="text-sm text-muted-foreground">Ecco cosa è successo mentre eri via.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { etichetta: "Fatturato del mese", valore: "€ 24.380", delta: "+12%" },
              { etichetta: "Progetti attivi", valore: "7", delta: "+2" },
              { etichetta: "Ore registrate", valore: "182 h", delta: "−4%" },
            ].map((s) => (
              <div key={s.etichetta} className="rounded-xl bg-muted/40 p-4 shadow-[inset_0_0_0_1px_var(--border)]">
                <p className="text-xs text-muted-foreground">{s.etichetta}</p>
                <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.03em]">{s.valore}</p>
                <p className="mt-0.5 text-xs font-medium text-brand">{s.delta} rispetto a novembre</p>
              </div>
            ))}
          </div>
          <div className="min-h-40 flex-1 rounded-xl bg-[repeating-linear-gradient(135deg,var(--muted)_0_1px,transparent_1px_10px)] shadow-[inset_0_0_0_1px_var(--border)]" />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
